import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

// Security Headers Middleware
export const securityHeaders = (req: Request, res: Response, next: NextFunction): void => {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // XSS Protection (legacy but still useful for older browsers)
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // HSTS - Force HTTPS
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');

  // Content Security Policy
  const csp =
    process.env.NODE_ENV === 'production'
      ? "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.example.com; frame-ancestors 'none';"
      : "default-src 'self' 'unsafe-inline' 'unsafe-eval';";
  res.setHeader('Content-Security-Policy', csp);

  // Referrer Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy
  res.setHeader(
    'Permissions-Policy',
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  );

  // Cache control for sensitive data
  if (req.path.includes('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }

  next();
};

// CORS Configuration
export const corsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || [
      'https://financialcalcpro.vercel.app',
    ];

    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      logger.warn({
        message: 'CORS blocked origin',
        origin,
        path: '/api',
      });
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  maxAge: 86400, // 24 hours
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

// Helmet-style security headers object
export const securityHeadersConfig = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
};

// Remove fingerprinting headers
export const removeFingerprintingHeaders = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // Remove server information
  res.removeHeader('X-Powered-By');
  res.removeHeader('Server');
  res.removeHeader('X-AspNet-Version');
  res.removeHeader('X-AspNetMvc-Version');

  next();
};

// Request size limiter
export const limitRequestSize = (maxSize: string = '10mb') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = req.get('content-length');

    if (contentLength) {
      const sizeInBytes = parseInt(contentLength, 10);
      const maxSizeInBytes = parseSize(maxSize);

      if (sizeInBytes > maxSizeInBytes) {
        res.status(413).json({
          success: false,
          error: {
            message: `Request too large. Maximum size is ${maxSize}`,
            code: 'REQUEST_TOO_LARGE',
          },
        });
        return;
      }
    }

    next();
  };
};

// Helper function to parse size string
const parseSize = (size: string): number => {
  const units: Record<string, number> = {
    b: 1,
    kb: 1024,
    mb: 1024 * 1024,
    gb: 1024 * 1024 * 1024,
  };

  const match = size.toLowerCase().match(/^(\d+)(b|kb|mb|gb)?$/);
  if (!match) return 10 * 1024 * 1024; // default 10MB

  const valueStr = match[1];
  if (!valueStr) return 10 * 1024 * 1024; // default 10MB

  const value = parseInt(valueStr, 10);
  const unit = match[2] || 'b';

  return value * (units[unit] || 1);
};

// Hide error details in production
export const hideErrorDetails = (err: Error, req: Request): Error => {
  if (process.env.NODE_ENV === 'production') {
    // Don't expose internal error details
    if (err.message.includes('database') || err.message.includes('connection')) {
      return new Error('An unexpected error occurred');
    }
  }
  return err;
};

// Security logging
export const securityLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      contentLength: res.get('content-length'),
    };

    // Log suspicious activity
    if (res.statusCode === 401 || res.statusCode === 403 || res.statusCode === 404) {
      logger.warn({
        ...logData,
        type: 'security_event',
      });
    }

    // Log all requests in development
    if (process.env.NODE_ENV === 'development') {
      logger.info(logData);
    }
  });

  next();
};

export default {
  securityHeaders,
  corsOptions,
  securityHeadersConfig,
  removeFingerprintingHeaders,
  limitRequestSize,
  hideErrorDetails,
  securityLogger,
};
