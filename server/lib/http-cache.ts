import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';

/**
 * HTTP Cache middleware for GET API endpoints.
 *
 * Sets Cache-Control and ETag headers to reduce redundant server requests.
 * Supports conditional requests via If-None-Match (304 responses).
 *
 * Cache profiles:
 *  - "static": 5 min s-maxage, public (categories, settings)
 *  - "dynamic": 1 min s-maxage, public (calculations, blog)
 *  - "private": no-store (user-specific / admin data)
 */

export type CacheProfile = 'static' | 'dynamic' | 'private';

const PROFILE_HEADERS: Record<CacheProfile, string> = {
  static: 'public, s-maxage=300, stale-while-revalidate=600',
  dynamic: 'public, s-maxage=60, stale-while-revalidate=120',
  private: 'private, no-store',
};

/**
 * Apply cache headers to GET responses.
 * Call as route-level middleware: `app.get('/api/categories', httpCache('static'), handler)`
 * Or as a global middleware that inspects the path.
 */
export function httpCache(profile: CacheProfile = 'dynamic') {
  return (_req: Request, res: Response, next: NextFunction) => {
    // Only cache GET/HEAD responses
    if (_req.method !== 'GET' && _req.method !== 'HEAD') {
      return next();
    }

    // Private profile: no caching
    if (profile === 'private') {
      res.setHeader('Cache-Control', PROFILE_HEADERS.private);
      return next();
    }

    // Capture original json/send to generate ETag
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);

    res.json = function (body: any) {
      // Set Cache-Control
      res.setHeader('Cache-Control', PROFILE_HEADERS[profile]);

      // Generate ETag from response body
      const bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
      const etag = `"${crypto.createHash('md5').update(bodyStr).digest('hex').slice(0, 16)}"`;
      res.setHeader('ETag', etag);

      // Check If-None-Match for conditional request
      const ifNoneMatch = _req.headers['if-none-match'];
      if (ifNoneMatch === etag) {
        return res.status(304).end();
      }

      return originalJson(body);
    };

    res.send = function (body: any) {
      res.setHeader('Cache-Control', PROFILE_HEADERS[profile]);

      const bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
      const etag = `"${crypto.createHash('md5').update(bodyStr).digest('hex').slice(0, 16)}"`;
      res.setHeader('ETag', etag);

      const ifNoneMatch = _req.headers['if-none-match'];
      if (ifNoneMatch === etag) {
        return res.status(304).end();
      }

      return originalSend(body);
    };

    next();
  };
}

/**
 * Global middleware that auto-applies cache profiles based on URL path patterns.
 * Apply after route registration to catch all API GET requests.
 */
export function autoCache(_req: Request, res: Response, next: NextFunction) {
  if (_req.method !== 'GET' && _req.method !== 'HEAD') {
    return next();
  }

  const path = _req.path;

  // Never cache admin, auth, or user-specific endpoints
  if (
    path.startsWith('/api/admin') ||
    path.startsWith('/api/auth') ||
    path.startsWith('/api/analytics') ||
    path.startsWith('/api/notifications') ||
    path.startsWith('/api/updates') ||
    path.startsWith('/api/newsletter') ||
    path === '/api/health' ||
    path === '/api/health/ready'
  ) {
    res.setHeader('Cache-Control', PROFILE_HEADERS.private);
    return next();
  }

  // Longer cache for relatively static data
  if (
    path.startsWith('/api/categories') ||
    path.startsWith('/api/settings') ||
    path.startsWith('/api/seo')
  ) {
    return httpCache('static')(_req, res, next);
  }

  // Default: dynamic cache for blog, calculations, search, etc.
  return httpCache('dynamic')(_req, res, next);
}
