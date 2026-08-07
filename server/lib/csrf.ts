/**
 * CSRF Protection Middleware - Double-Submit Cookie Pattern
 *
 * Generates a CSRF token stored in a readable cookie (non-httpOnly) and
 * validates it against the X-CSRF-Token header on state-changing requests.
 *
 * The auth cookies are already SameSite=Strict which provides strong CSRF
 * protection for modern browsers. This middleware adds defense-in-depth.
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

const CSRF_COOKIE_NAME = '_csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_LENGTH = 32;
const CSRF_MAX_AGE_MS = 60 * 60 * 1000; // 1 hour

// Methods that are considered "safe" and don't need CSRF validation
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Generate a CSRF token
 */
function generateCsrfToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * CSRF middleware that sets a token on GET requests and validates on mutations.
 * Apply this AFTER cookieParser.
 */
export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  // Always ensure a CSRF token cookie exists
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    const token = generateCsrfToken();
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // JS must read this to send back
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: CSRF_MAX_AGE_MS,
    });
  }

  // Skip validation for safe methods
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Skip for API endpoints that use Bearer token auth (not cookie-based)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  // Skip for public endpoints that don't use cookies
  const publicPaths = [
    '/api/feedback',
    '/api/newsletter',
    '/api/analytics/track',
    '/api/traffic/increment',
    '/api/public', // Kamuya açık API (X-API-Key ile)
    '/health',
    '/ready',
  ];

  if (publicPaths.some((p) => req.path.startsWith(p) || req.path === p)) {
    return next();
  }

  // Validate CSRF token for state-changing requests using cookies
  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;

  if (!cookieToken || !headerToken) {
    res.status(403).json({
      error: 'CSRF token missing',
      code: 'CSRF_MISSING',
    });
    return;
  }

  // Constant-time comparison to prevent timing attacks
  const cookieBuf = Buffer.from(cookieToken);
  const headerBuf = Buffer.from(headerToken);
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    res.status(403).json({
      error: 'CSRF token invalid',
      code: 'CSRF_INVALID',
    });
    return;
  }

  // Rotate CSRF token after successful validation
  const newToken = generateCsrfToken();
  res.cookie(CSRF_COOKIE_NAME, newToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: CSRF_MAX_AGE_MS,
  });

  next();
}
