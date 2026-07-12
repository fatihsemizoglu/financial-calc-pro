import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Mock database module
vi.mock('../../database', () => ({
  getSupabase: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        count: vi.fn(() => ({
          head: vi.fn(() => ({
            then: vi.fn((cb) => cb({ data: [{ id: 1 }], error: null })),
          })),
        })),
      })),
    })),
  })),
}));

vi.mock('../../lib/logger', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { registerHealthRoutes } from '../../routes/health';
import { getSupabase } from '../../database';

const mockedGetSupabase = vi.mocked(getSupabase);

function createTestApp() {
  const app = express();
  registerHealthRoutes(app);
  return app;
}

function buildSupabaseChain(result: { data: unknown; error: unknown; count?: number }) {
  const chain: any = {};
  const methods = ['from', 'select', 'eq', 'is', 'limit', 'count', 'head'];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.head = vi.fn().mockReturnValue(chain);
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve({ data: result.data, error: result.error, count: result.count }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
}

describe('Health Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health').expect(200);

      expect(res.body.status).toBe('healthy');
      expect(res.body.timestamp).toBeTruthy();
      expect(res.body.uptime).toBeTypeOf('number');
      expect(res.body.database).toEqual({ connected: true });
      expect(res.body.version).toBeTruthy();
    });

    it('should include ISO timestamp', async () => {
      const res = await request(app).get('/health').expect(200);

      const parsed = new Date(res.body.timestamp);
      expect(parsed.getTime()).not.toBeNaN();
    });

    it('should include process uptime as number', async () => {
      const res = await request(app).get('/health').expect(200);
      expect(typeof res.body.uptime).toBe('number');
      expect(res.body.uptime).toBeGreaterThanOrEqual(0);
    });
  });

  describe('GET /ready', () => {
    it('should return 200 when database is connected', async () => {
      const chain = buildSupabaseChain({ data: [{ id: 1 }], error: null, count: 1 });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/ready').expect(200);
      expect(res.body.ready).toBe(true);
      expect(res.body.checks.database).toBe(true);
    });

    it('should return 503 when database has error', async () => {
      const chain = buildSupabaseChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/ready').expect(503);
      expect(res.body.ready).toBe(false);
      expect(res.body.checks.database).toBe(false);
    });

    it('should report environment check as false when env vars missing', async () => {
      const chain = buildSupabaseChain({ data: [{ id: 1 }], error: null, count: 1 });
      mockedGetSupabase.mockReturnValue(chain as any);

      const originalUrl = process.env.SUPABASE_URL;
      const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const originalAnonKey = process.env.SUPABASE_ANON_KEY;
      delete process.env.SUPABASE_URL;
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      delete process.env.SUPABASE_ANON_KEY;

      // /ready uses DB for HTTP status, env vars only affect checks.environment
      const res = await request(app).get('/ready').expect(200);
      expect(res.body.checks.environment).toBe(false);

      process.env.SUPABASE_URL = originalUrl;
      process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceRoleKey;
      process.env.SUPABASE_ANON_KEY = originalAnonKey;
    });
  });
});
