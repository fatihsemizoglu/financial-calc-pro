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
let readerLoading = false;

// In-memory cache for IP lookups (TTL: 5 minutes)
const ipCache = new Map<string, { result: GeoIPResult; timestamp: number }>();
const IP_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Load the MaxMind GeoLite2 database
 */
async function loadDatabase(): Promise<any> {
  if (reader) return reader;
  if (readerLoading) {
    // Wait for loading to complete
    await new Promise((resolve) => setTimeout(resolve, 100));
    return reader;
  }

  readerLoading = true;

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
      readerLoading = false;
      return null;
    }

    const buffer = readFileSync(dbPath);
    reader = Reader.openBuffer(buffer);

    logger.info(`✅ GeoIP database loaded: ${dbPath}`);
    readerLoading = false;
    return reader;
  } catch (error) {
    logger.error('❌ Failed to load GeoIP database:', error);
    readerLoading = false;
    return null;
  }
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
    // Skip private/local IPs
    if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost' || ip === 'unknown') {
      return null;
    }

    // Skip private IP ranges
    if (ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      return null;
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
