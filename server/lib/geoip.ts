/**
 * MaxMind GeoIP2 Service
 *
 * Provides geolocation data from IP addresses using MaxMind GeoLite2 database.
 * Free tier requires a MaxMind account: https://www.maxmind.com/en/geolite2/signup
 *
 * Database download command:
 *   npm run db:geoip-download
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { logger } from './logger';

// ESM __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface GeoIPResult {
  country: string | null;
  countryCode: string | null;
  city: string | null;
  region: string | null;
  timezone: string | null;
  latitude: number | null;
  longitude: number | null;
}

// Cache for reader instance
let reader: any = null;

// Single-flight loading promise: concurrent callers during the first load all
// await the same load instead of racing each other (the previous busy-wait
// returned null to any caller that arrived before the reader was ready).
let readerPromise: Promise<any> | null = null;

// In-memory cache for IP lookups (TTL: 5 minutes)
const ipCache = new Map<string, { result: GeoIPResult; timestamp: number }>();
const IP_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Load the MaxMind GeoLite2 database (single-flight, retryable).
 */
async function loadDatabase(): Promise<any> {
  if (reader) return reader;
  if (readerPromise) return readerPromise;

  readerPromise = (async () => {
    try {
      const { Reader } = await import('@maxmind/geoip2-node');

      // Try multiple paths for the database file
      const possiblePaths = [
        process.env.GEOIP_DB_PATH,
        './data/GeoLite2-City.mmdb',
        './GeoLite2-City.mmdb',
        join(process.cwd(), 'data', 'GeoLite2-City.mmdb'),
        join(__dirname, '..', '..', 'data', 'GeoLite2-City.mmdb'),
      ].filter(Boolean);

      let dbPath: string | null = null;

      for (const path of possiblePaths) {
        if (path && existsSync(path)) {
          dbPath = path;
          break;
        }
      }

      if (!dbPath) {
        logger.warn('⚠️  GeoIP database not found. Set GEOIP_DB_PATH environment variable.');
        logger.warn('   Download: https://dev.maxmind.com/geoip/geolite2-free-geolocation-data');
        logger.warn('   Or run: npm run db:geoip-download');
        return null;
      }

      const buffer = readFileSync(dbPath);
      reader = Reader.openBuffer(buffer);

      logger.info(`✅ GeoIP database loaded: ${dbPath}`);
      return reader;
    } catch (error) {
      logger.error('❌ Failed to load GeoIP database:', error);
      return null;
    } finally {
      // Allow a retry on the next call if loading failed (reader stays null);
      // if it succeeded, the early `if (reader) return reader` short-circuits.
      readerPromise = null;
    }
  })();

  return readerPromise;
}

/**
 * Lookup geolocation data from an IP address
 */
export async function lookupIP(ip: string): Promise<GeoIPResult | null> {
  // Check cache first
  const cached = ipCache.get(ip);
  if (cached && Date.now() - cached.timestamp < IP_CACHE_TTL) {
    return cached.result;
  }

  // Load database if needed
  const dbReader = await loadDatabase();
  if (!dbReader) {
    return null;
  }

  try {
    // Skip local IPs
    if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost' || ip === 'unknown') {
      return null;
    }

    // Skip private/reserved IPv4 ranges (handles IPv4-mapped IPv6 like ::ffff:1.2.3.4).
    // Note: only 172.16.0.0/12 is private — the previous `startsWith('172.')`
    // over-blocked the whole 172.0.0.0/8 (mostly public IPs).
    const normalizedIp = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
    const octets = normalizedIp.split('.').map((n) => parseInt(n, 10));
    if (octets.length === 4 && octets.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
      const [a, b] = octets as [number, number, number, number];
      const isPrivate =
        a === 10 || // 10.0.0.0/8
        (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12
        (a === 192 && b === 168) || // 192.168.0.0/16
        (a === 169 && b === 254) || // 169.254.0.0/16 link-local
        (a === 100 && b >= 64 && b <= 127); // 100.64.0.0/10 CGNAT
      if (isPrivate) return null;
    }

    const result = dbReader.city(ip);

    const geoData: GeoIPResult = {
      country: result.country?.names?.en || null,
      countryCode: result.country?.isoCode || null,
      city: result.city?.names?.en || null,
      region: result.subdivisions?.[0]?.names?.en || null,
      timezone: result.location?.time_zone || null,
      latitude: result.location?.latitude || null,
      longitude: result.location?.longitude || null,
    };

    // Cache the result
    ipCache.set(ip, { result: geoData, timestamp: Date.now() });

    return geoData;
  } catch (error: any) {
    // Address not found in database - this is normal for some IPs
    if (error?.message?.includes('Address') || error?.message?.includes('not found')) {
      return null;
    }

    logger.error(`GeoIP lookup failed for ${ip}:`, error);
    return null;
  }
}

/**
 * Clear the IP lookup cache
 */
export function clearCache(): void {
  ipCache.clear();
  logger.info('🗑️  GeoIP cache cleared');
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { size: number; ttl: number } {
  return {
    size: ipCache.size,
    ttl: IP_CACHE_TTL,
  };
}
