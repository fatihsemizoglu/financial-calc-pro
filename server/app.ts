import { type Server } from 'node:http';

import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { nanoid } from 'nanoid';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimiter, createCustomRateLimiter } from './lib/rateLimiter.js';
import { csrfProtection } from './lib/csrf.js';
import { autoCache } from './lib/http-cache.js';
import { bindSupabaseClient } from './lib/authMiddleware.js';
import { logger } from './lib/logger.js';
import * as Sentry from '@sentry/node';
import { initSentry } from './lib/sentry.js';

import { registerRoutes } from './routes';

export function log(message: string, source = 'express') {
  const formattedTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  // Use winston logger instead of console.log
  logger.info(`${formattedTime} [${source}] ${message}`);
}

export const app = express();

// Initialize Sentry (only if SENTRY_DSN is set)
initSentry();

// Sentry Express error handler setup (must be before other middleware)
Sentry.setupExpressErrorHandler(app);

// Trust proxy hops so req.ip reflects the real client IP behind reverse proxies
// (e.g. Vercel, Cloudflare). Configure TRUST_PROXY_HOPS for your infra.
const trustProxyHops = process.env.TRUST_PROXY_HOPS
  ? parseInt(process.env.TRUST_PROXY_HOPS, 10)
  : true;
app.set('trust proxy', trustProxyHops);

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Enhanced CORS configuration for httpOnly cookies
const corsOptions: cors.CorsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) {
    // In production, require valid origin
    if (process.env.NODE_ENV === 'production') {
      const allowedOrigins = [
        process.env.FRONTEND_URL,
        // Canonical production domain (see canonical + JSON-LD in client/index.html).
        // The vercel.app alias stays so legacy bookmarks/embeds keep working.
        'https://financialcalcpro.com',
        'https://financialcalcpro.vercel.app',
      ].filter(Boolean);

      // Requests without an Origin header (curl, /health + /ready probes,
      // same-origin top-level navigations, server-to-server calls) are NOT
      // CORS-bound — CORS only restricts cross-origin browser requests.
      // Rejecting them here 500'd every non-browser request in production
      // (and broke Docker healthchecks). Mirrors api/index.ts behavior.
      if (!origin) {
        return callback(null, true);
      }
      if (!allowedOrigins.includes(origin)) {
        return callback(new Error('Not allowed by CORS'), false);
      }
      return callback(null, true);
    }

    // Development: allow localhost with specific ports only
    const devOrigins = [
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5555',
      'http://127.0.0.1:5556',
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:5555',
      'http://localhost:5556',
    ];

    if (!origin || devOrigins.includes(origin)) {
      return callback(null, true);
    }

    callback(new Error('Not allowed by CORS'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  maxAge: 86400, // 24 hours
};

// ✅ Security: Apply Helmet middleware first
// Sets various HTTP headers for security (CSP, X-Frame-Options, X-Content-Type-Options, etc.)
const isProduction = process.env.NODE_ENV === 'production';
app.use(
  helmet({
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              // Custom HTML calculators are rendered in sandboxed srcDoc iframes and
              // rely on admin-provided inline scripts / inline onclick handlers for
              // their "Hesapla" buttons. CSP is inherited by about:srcdoc, so without
              // unsafe-inline those calculators render but their buttons do nothing.
              "'unsafe-inline'",
              'https://www.google.com',
              'https://www.gstatic.com',
              'https://cdn.jsdelivr.net',
              // GA4 (gtag.js) — loaded only when VITE_GA_MEASUREMENT_ID is set
              'https://www.googletagmanager.com',
            ],
            scriptSrcElem: [
              "'self'",
              "'unsafe-inline'",
              'https://www.google.com',
              'https://www.gstatic.com',
              'https://cdn.jsdelivr.net',
              'https://www.googletagmanager.com',
            ],
            scriptSrcAttr: ["'unsafe-inline'"],
            connectSrc: [
              "'self'",
              'https://*.supabase.co',
              'https://www.gstatic.com',
              // GA4 measurement beacons
              'https://www.google-analytics.com',
              'https://*.analytics.google.com',
              'https://*.googletagmanager.com',
              // Spline 3D scene loader
              'https://prod.spline.design',
              'https://*.spline.design',
            ],
            frameAncestors: ["'self'"],
            frameSrc: ["'self'", 'https://www.google.com'],
            imgSrc: ["'self'", 'data:', 'https:'],
            fontSrc: ["'self'", 'data:', 'https:'],
            // Google Fonts stylesheet origin must be allowed or the async-loaded
            // font CSS is blocked and the site silently falls back to system fonts.
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            upgradeInsecureRequests: [],
          },
        }
      : {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              "'unsafe-inline'",
              'cdn.jsdelivr.net',
              'www.google.com',
              'www.gstatic.com',
              'https://www.googletagmanager.com',
            ],
            connectSrc: [
              "'self'",
              'https://www.gstatic.com/',
              'localhost:*',
              'https://www.google-analytics.com',
              'https://*.analytics.google.com',
              'https://*.googletagmanager.com',
              'https://prod.spline.design',
              'https://*.spline.design',
            ],
            frameSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            fontSrc: ["'self'", 'data:', 'https:'],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
          },
        },
    crossOriginEmbedderPolicy: isProduction,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    dnsPrefetchControl: false,
    frameguard: { action: 'sameorigin' },
    hidePoweredBy: true,
    hsts: isProduction
      ? {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        }
      : false,
    ieNoOpen: true,
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true,
  }),
);

// ✅ CORS: Use cors package with configured options
app.use(cors(corsOptions));

// ✅ Rate Limiting - Apply API rate limiter to all /api routes
app.use('/api', rateLimiter('api'));

// Stricter rate limiting for auth endpoints
app.use('/api/admin/login', rateLimiter('login'));
// 2FA verification gets its own bucket (stricter than the general API limit but
// separate from the login limiter so a mistyped 6-digit code doesn't lock out login).
app.use('/api/admin/2fa/verify-login', createCustomRateLimiter({ points: 10, duration: 15 * 60 }));
app.use('/api/auth/login', rateLimiter('login'));
app.use('/api/auth/forgot-password', rateLimiter('login'));
app.use('/api/auth/reset-password', rateLimiter('login'));

// SSE rate limiting
app.use('/sse', rateLimiter('api'));

// ✅ Cookie Parser
app.use(cookieParser());

// ✅ CSRF Protection (double-submit cookie pattern)
// Applied after cookieParser, before route handlers
app.use(csrfProtection);

// ✅ Request-scoped Supabase client (RLS)
// Binds the current user's token to the AsyncLocalStorage context so storage
// calls use RLS-aware client instead of global service-role client.
app.use(bindSupabaseClient);

// ✅ Request ID Tracking - Add unique ID to each request for tracing
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = nanoid();
  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);

  // Add request info to logger
  logger.debug(`[${requestId}] ${req.method} ${req.url} started`);

  next();
});

app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// ✅ HTTP Cache: Auto-apply Cache-Control + ETag for GET /api requests
app.use('/api', autoCache);

const MAX_B64_DECODED_SIZE = 1024 * 1024;
const MAX_B64_RECURSION_DEPTH = 10;

function decodeWafPayload(data: unknown, depth = 0): unknown {
  if (data === null || data === undefined) return data;
  if (depth > MAX_B64_RECURSION_DEPTH) return data;
  if (typeof data === 'string') {
    if (data.startsWith('B64:')) {
      const encoded = data.substring(4);
      if (encoded.length > MAX_B64_DECODED_SIZE * 1.5) return data;
      try {
        const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
        if (decoded.length > MAX_B64_DECODED_SIZE) return data;
        return decoded;
      } catch {
        return data;
      }
    }
    return data;
  }
  if (Array.isArray(data)) {
    return data.map((item) => decodeWafPayload(item, depth + 1));
  }
  if (typeof data === 'object') {
    const decoded: Record<string, unknown> = {};
    for (const key in data) {
      decoded[key] = decodeWafPayload((data as Record<string, unknown>)[key], depth + 1);
    }
    return decoded;
  }
  return data;
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  // HTML İçerikleri Çöz
  if (req.body && typeof req.body === 'object') {
    req.body = decodeWafPayload(req.body);
  }

  res.on('finish', () => {
    const duration = Date.now() - start;
    if (path.startsWith('/api')) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + '…';
      }

      log(logLine);
    }
  });

  next();
});

// ============================================================================
// Serverless bridge support (Vercel, see api/bridge.ts)
// Idempotently registers all API routes on the shared Express app WITHOUT
// binding a listener. Safe to call on every warm lambda invocation — the
// registration runs exactly once per process.
// ============================================================================
let routesRegistered = false;
export async function getAppWithRoutes(): Promise<Express> {
  if (!routesRegistered) {
    routesRegistered = true;
    await registerRoutes(app);
  }
  return app;
}

export default async function runApp(setup: (app: Express, server: Server) => Promise<void>) {
  const server = await registerRoutes(app);
  // Enhanced global error handler
  app.use((err: any, req: any, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const isProduction = process.env.NODE_ENV === 'production';
    const requestId = req.id || 'unknown';

    // Log error with request ID
    if (status >= 500) {
      logger.error(`[${requestId}] Error:`, {
        message: err.message,
        stack: err.stack,
        status,
        method: req.method,
        url: req.url,
      });
    }

    // Sanitize error messages for production
    let message = err.message || 'Internal Server Error';
    if (!isProduction && err.stack) {
      logger.debug(`[${requestId}] Error details:`, {
        message: err.message,
        stack: err.stack,
        status,
      });
    }

    // Don't expose internal errors in production
    if (isProduction && status >= 500) {
      message = 'Internal Server Error';
    }

    const errorResponse: any = {
      error: true,
      message,
      status,
      requestId,
      timestamp: new Date().toISOString(),
    };

    // Include error details in development
    if (!isProduction) {
      errorResponse.details = {
        stack: err.stack,
        name: err.name,
        code: err.code,
      };
    }

    res.status(status).json(errorResponse);
  });

  // importantly run the final setup after setting up all the other routes so
  // the catch-all route doesn't interfere with the other routes
  await setup(app, server);

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5555 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5555', 10);
  const host = process.env.HOST || '0.0.0.0';

  server
    .listen(port, host, () => {
      log(`serving on ${host}:${port}`);
    })
    .on('error', (err: any) => {
      logger.error('❌ Server listen error:', {
        error: err.message,
        code: err.code,
        port,
        host,
      });
      if (err.code === 'EADDRINUSE') {
        logger.error(
          `Port ${port} is already in use. Please close other applications using this port.`,
        );
      }
      process.exit(1);
    });

  return server;
}
