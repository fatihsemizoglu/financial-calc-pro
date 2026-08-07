import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import cors from 'cors';

// Mirror of the PRODUCTION corsOptions from server/app.ts (same convention as
// helmet.test.ts — app.ts is not imported directly because it binds DB
// clients at module load). Regression guard: a request WITHOUT an Origin
// header (curl, /health + /ready probes, same-origin top-level navigation,
// server-to-server calls) must be ALLOWED — previously it was rejected with
// 500, which broke Docker healthchecks in production.
function createProdApp() {
  const app = express();
  app.use(
    cors({
      origin: function (
        origin: string | undefined,
        callback: (err: Error | null, allow?: boolean) => void,
      ) {
        const allowedOrigins = [
          'https://financialcalcpro.com',
          'https://financialcalcpro.vercel.app',
        ];
        // Requests without an Origin header are NOT CORS-bound — allow them.
        if (!origin) {
          return callback(null, true);
        }
        if (!allowedOrigins.includes(origin)) {
          return callback(new Error('Not allowed by CORS'), false);
        }
        return callback(null, true);
      },
      credentials: true,
    }),
  );
  app.get('/health', (_req, res) => res.json({ ok: true }));
  return app;
}

describe('Production CORS — no-Origin regression', () => {
  it('allows requests WITHOUT an Origin header (curl, health probes, navigations)', async () => {
    const res = await request(createProdApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('allows requests from whitelisted production origins', async () => {
    for (const origin of ['https://financialcalcpro.com', 'https://financialcalcpro.vercel.app']) {
      const res = await request(createProdApp()).get('/health').set('Origin', origin);
      expect(res.status).toBe(200);
    }
  });

  it('rejects cross-origin requests from non-whitelisted origins', async () => {
    const res = await request(createProdApp())
      .get('/health')
      .set('Origin', 'https://evil.example.com');
    expect(res.status).toBe(500);
  });
});
