import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

const mockSupabaseChain = (result: { data: unknown; error: unknown }) => {
  const chain: any = {};
  const methods = [
    'from',
    'select',
    'eq',
    'neq',
    'is',
    'order',
    'limit',
    'range',
    'single',
    'or',
    'in',
    'ilike',
    'textSearch',
    'update',
    'insert',
  ];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.single = vi.fn().mockResolvedValue(result);
  chain.range = vi.fn().mockResolvedValue(result);
  chain.limit = vi.fn().mockResolvedValue(result);
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve({ data: result.data, error: result.error, count: 0 }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
};

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

vi.mock('../../lib/activityLogger.js', () => ({
  logActivity: vi.fn(),
}));

vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../../lib/cache-manager.js', () => ({
  apiCache: { get: vi.fn(() => null), set: vi.fn(), clear: vi.fn() },
}));

import { getSupabase } from '../../database';
import { registerSearchRoutes } from '../../routes/search';

const mockedGetSupabase = vi.mocked(getSupabase);

function createTestApp() {
  const app = express();
  app.use(express.json());
  registerSearchRoutes(app);
  return app;
}

describe('Search Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /api/search', () => {
    it('should return search response with query echo', async () => {
      const chain = mockSupabaseChain({
        data: [{ id: 'c1', title: 'Kredi', slug: 'kredi' }],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/api/search?q=kredi');
      expect(res.status).toBe(200);
      expect(res.body.query).toBe('kredi');
      expect(res.body.type).toBeDefined();
      expect(res.body.limit).toBeDefined();
      expect(typeof res.body.timing).toBe('number');
    });

    it('should return 200 even with empty data', async () => {
      const chain = mockSupabaseChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/api/search?q=testtesttest');
      expect(res.status).toBe(200);
    });

    it('should respect type=calculations filter', async () => {
      const chain = mockSupabaseChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/api/search?q=kredi&type=calculations');
      expect(res.status).toBe(200);
      expect(res.body.type).toBe('calculations');
    });
  });

  describe('GET /api/search/suggestions', () => {
    it('should return empty object for empty query', async () => {
      const res = await request(app).get('/api/search/suggestions?q=');
      expect(res.status).toBe(200);
      expect(res.body.suggestions).toEqual([]);
    });

    it('should be reachable for valid query', async () => {
      const chain = mockSupabaseChain({
        data: [{ title: 'Kredi', slug: 'kredi' }],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const res = await request(app).get('/api/search/suggestions?q=kred');
      expect(res.status).not.toBe(500);
    });
  });
});
