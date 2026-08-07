/**
 * Shared analytics enrichment — single implementation used by BOTH the
 * Express handler (server/routes/admin.ts) and the Vercel serverless
 * handler (api/index.ts) for /api/analytics/track.
 *
 * Keeping one copy prevents the two deployment targets from drifting apart
 * (the same consolidation rationale as the sitemap generators).
 */

import { parseUserAgent, extractSearchTerm } from './useragent-parser';

export interface AnalyticsEnrichment {
  ip: string;
  userAgent: string;
  referrer: string;
  device: string;
  browser: string;
  os: string;
  searchTerm: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
}

/**
 * Minimal request shape — both Express `Request` and Vercel's `VercelRequest`
 * satisfy it, so this module stays free of any framework import (safe for the
 * Vercel serverless bundle).
 */
interface AnalyticsRequestLike {
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

/**
 * Resolve the client info for a page-view record:
 *  - client IP: first X-Forwarded-For hop (both Express behind a proxy and
 *    Vercel set this; falls back to the socket address)
 *  - user-agent → device / browser / OS
 *  - referrer → search term (Google, Bing, Yandex, …)
 *  - MaxMind GeoIP lookup (best-effort; any failure returns null fields)
 */
export async function enrichAnalytics(req: AnalyticsRequestLike): Promise<AnalyticsEnrichment> {
  const xffHeader = req.headers['x-forwarded-for'];
  const xff = Array.isArray(xffHeader) ? xffHeader[0] : xffHeader;
  const ip = xff?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
  const userAgent = (req.headers['user-agent'] as string) || '';
  const referrer = (req.headers['referer'] as string) || (req.headers['referrer'] as string) || '';

  const { device, browser, os } = parseUserAgent(userAgent);
  const searchTerm = extractSearchTerm(referrer);

  let country: string | null = null;
  let city: string | null = null;
  let region: string | null = null;
  let latitude: number | null = null;
  let longitude: number | null = null;

  if (ip && ip !== 'unknown' && !ip.startsWith('192.168.') && !ip.startsWith('10.')) {
    try {
      const { lookupIP } = await import('./geoip');
      const geoData = await lookupIP(ip);
      if (geoData) {
        country = geoData.country;
        city = geoData.city;
        region = geoData.region;
        latitude = geoData.latitude;
        longitude = geoData.longitude;
      }
    } catch {
      // GeoIP lookup failed - continue without geo data (non-critical)
    }
  }

  return {
    ip,
    userAgent,
    referrer,
    device,
    browser,
    os,
    searchTerm,
    country,
    city,
    region,
    latitude,
    longitude,
  };
}
