// ============================================================================
// Rate Limiting Middleware
// Request rate limiting using memory
// ============================================================================

import rateLimit from 'express-rate-limit';
import { config } from '../../config/index.js';
import { logger } from '../../shared/logger.js';

// General API rate limiter
export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    error: 'Çok fazla istek yaptınız. Lütfen daha sonra tekrar deneyin.',
    code: 'RATE_LIMIT_EXCEEDED',
    retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limiter for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: config.rateLimit.authMax,
  message: {
    success: false,
    error: 'Çok fazla giriş denemesi. Lütfen 15 dakika bekleyin.',
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
    retryAfter: 900,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for password reset
export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: {
    success: false,
    error: 'Çok fazla şifre sıfırlama talebi. Lütfen 1 saat bekleyin.',
    code: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED',
    retryAfter: 3600,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for newsletter subscription
export const newsletterRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: {
    success: false,
    error: 'Çok fazla abonelik talebi. Lütfen 1 saat bekleyin.',
    code: 'NEWSLETTER_RATE_LIMIT_EXCEEDED',
    retryAfter: 3600,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export default {
  apiRateLimiter,
  authRateLimiter,
  passwordResetRateLimiter,
  newsletterRateLimiter,
};
