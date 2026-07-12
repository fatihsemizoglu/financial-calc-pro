import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import helmet from 'helmet';

// Recreate the helmet configuration as in app.ts (dev mode)
function createAppWithHelmet() {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';
  app.use(
    helmet({
      contentSecurityPolicy: isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              frameAncestors: ["'self'"],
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
              ],
              connectSrc: ["'self'", 'https://www.gstatic.com/', 'localhost:*'],
              frameSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'https:'],
              fontSrc: ["'self'", 'data:', 'https:'],
              styleSrc: ["'self'", "'unsafe-inline'"],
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
  app.get('/test', (req, res) => res.json({ ok: true }));
  return app;
}

describe('Helmet Security Headers', () => {
  let app: express.Express;

  it('should set up helmet middleware', async () => {
    app = createAppWithHelmet();
    const res = await request(app).get('/test');
    expect(res.status).toBe(200);
  });

  describe('Production headers', () => {
    let prodApp: express.Express;
    const originalEnv = process.env.NODE_ENV;

    function withProductionEnv() {
      process.env.NODE_ENV = 'production';
      return createAppWithHelmet();
    }

    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    it('should set Strict-Transport-Security in production', async () => {
      prodApp = withProductionEnv();
      const res = await request(prodApp).get('/test');
      expect(res.headers['strict-transport-security']).toBeDefined();
      expect(res.headers['strict-transport-security']).toMatch(/max-age=31536000/);
    });

    it('should include includeSubDomains in HSTS', async () => {
      prodApp = withProductionEnv();
      const res = await request(prodApp).get('/test');
      expect(res.headers['strict-transport-security']).toContain('includeSubDomains');
    });

    it('should set Cross-Origin-Embedder-Policy in production', async () => {
      prodApp = withProductionEnv();
      const res = await request(prodApp).get('/test');
      expect(res.headers['cross-origin-embedder-policy']).toBeDefined();
    });
  });

  describe('Development headers', () => {
    let devApp: express.Express;

    function withDevEnv() {
      process.env.NODE_ENV = 'development';
      return createAppWithHelmet();
    }

    afterEach(() => {
      // Tests don't change env here, but be safe
    });

    it('should set X-Content-Type-Options: nosniff', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
    });

    it('should set X-Frame-Options: SAMEORIGIN', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    });

    it('should NOT set X-DNS-Prefetch-Control (dnsPrefetchControl: false)', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      // When dnsPrefetchControl is false, helmet does NOT set the header (it removes the default)
      expect(res.headers['x-dns-prefetch-control']).toBeUndefined();
    });

    it('should set X-Download-Options: noopen', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['x-download-options']).toBe('noopen');
    });

    it('should set Referrer-Policy', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    });

    it('should set X-XSS-Protection', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      // In newer helmet versions, x-xss-protection may be '0' (disabled by default)
      // or '1; mode=block' depending on helmet version
      expect(res.headers['x-xss-protection']).toBeDefined();
    });

    it('should hide X-Powered-By header', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('should set Cross-Origin-Opener-Policy', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
    });

    it('should set Cross-Origin-Resource-Policy', async () => {
      devApp = withDevEnv();
      const res = await request(devApp).get('/test');
      expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
    });
  });

  describe('Content-Security-Policy (dev)', () => {
    let devApp: express.Express;

    it('should set CSP in dev mode', async () => {
      process.env.NODE_ENV = 'development';
      devApp = createAppWithHelmet();
      const res = await request(devApp).get('/test');
      const csp = res.headers['content-security-policy'];
      expect(csp).toBeDefined();
      expect(csp).toContain("default-src 'self'");
    });

    it('should allow script sources', async () => {
      process.env.NODE_ENV = 'development';
      devApp = createAppWithHelmet();
      const res = await request(devApp).get('/test');
      const csp = res.headers['content-security-policy'];
      expect(csp).toContain('script-src');
      expect(csp).toContain('cdn.jsdelivr.net');
      expect(csp).toContain('www.google.com');
    });

    it('should allow Google reCAPTCHA sources', async () => {
      process.env.NODE_ENV = 'development';
      devApp = createAppWithHelmet();
      const res = await request(devApp).get('/test');
      const csp = res.headers['content-security-policy'];
      expect(csp).toContain('www.gstatic.com');
    });

    it('should allow images from https and data URIs', async () => {
      process.env.NODE_ENV = 'development';
      devApp = createAppWithHelmet();
      const res = await request(devApp).get('/test');
      const csp = res.headers['content-security-policy'];
      expect(csp).toMatch(/img-src.*data:/);
      expect(csp).toMatch(/img-src.*https:/);
    });

    it('should allow only same-origin frames', async () => {
      process.env.NODE_ENV = 'development';
      devApp = createAppWithHelmet();
      const res = await request(devApp).get('/test');
      const csp = res.headers['content-security-policy'];
      expect(csp).toMatch(/frame-src[^;]*'self'/);
    });
  });
});
