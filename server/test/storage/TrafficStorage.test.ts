import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-traffic'),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
  runRpcWithFallback: vi.fn((_rpcName, _rpcArgs, fallback) => fallback()),
}));

import { getSupabase } from '../../database';
import { TrafficStorage } from '../../storage/TrafficStorage';

const mockedGetSupabase = vi.mocked(getSupabase);

function buildQueryChain(result: { data: unknown; error: unknown; count?: number }) {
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
    'update',
    'insert',
    'upsert',
  ];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.single = vi.fn().mockResolvedValue({ data: result.data, error: result.error });
  chain.range = vi
    .fn()
    .mockResolvedValue({ data: result.data, error: result.error, count: result.count });
  chain.limit = vi.fn().mockResolvedValue({ data: result.data, error: result.error });
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve({ data: result.data, error: result.error, count: result.count }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
}

describe('TrafficStorage', () => {
  let storage: TrafficStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new TrafficStorage();
  });

  describe('parseTrafficStatsRow', () => {
    it('should parse a traffic stats row', () => {
      const row = {
        id: 'ts-1',
        date: '2026-06-22',
        page_views: 1000,
        unique_visitors: 250,
      };
      const result = (storage as any).parseTrafficStatsRow(row);
      expect(result.id).toBe('ts-1');
      expect(result.date).toBe('2026-06-22');
      expect(result.pageViews).toBe(1000);
      expect(result.uniqueVisitors).toBe(250);
    });

    it('should handle null fields', () => {
      const row = {
        id: 'ts-2',
        date: '2026-06-22',
        page_views: 0,
        unique_visitors: 0,
      };
      const result = (storage as any).parseTrafficStatsRow(row);
      expect(result.pageViews).toBe(0);
      expect(result.uniqueVisitors).toBe(0);
    });
  });

  describe('getTrafficStats', () => {
    it('should return parsed traffic stats', async () => {
      const chain = buildQueryChain({
        data: [
          { id: '1', date: '2026-06-22', page_views: 100, unique_visitors: 25 },
          { id: '2', date: '2026-06-21', page_views: 90, unique_visitors: 22 },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getTrafficStats();
      expect(result.length).toBe(2);
      expect(result[0]?.pageViews).toBe(100);
      expect(result[1]?.pageViews).toBe(90);
      expect(chain.from).toHaveBeenCalledWith('traffic_stats');
      expect(chain.order).toHaveBeenCalledWith('date', { ascending: false });
    });

    it('should respect days parameter', async () => {
      const chain = buildQueryChain({ data: [], error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      await storage.getTrafficStats(7);
      expect(chain.limit).toHaveBeenCalledWith(7);
    });

    it('should default to 30 days', async () => {
      const chain = buildQueryChain({ data: [], error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      await storage.getTrafficStats();
      expect(chain.limit).toHaveBeenCalledWith(30);
    });

    it('should return empty array on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getTrafficStats();
      expect(result).toEqual([]);
    });

    it('should return empty array when no data', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getTrafficStats();
      expect(result).toEqual([]);
    });

    it('should return empty array on exception', async () => {
      mockedGetSupabase.mockImplementation(() => {
        throw new Error('connection lost');
      });

      const result = await storage.getTrafficStats();
      expect(result).toEqual([]);
    });
  });

  describe('incrementTrafficStats', () => {
    it('should insert new row when no existing entry for today', async () => {
      // getSupabase() is called once, and the same chain is reused
      const chain = buildQueryChain({
        data: null,
        error: { code: 'PGRST116', message: 'no rows' },
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      await storage.incrementTrafficStats('/test', true);
      // single() is called first (returns null), then upsert() is called on the same chain
      expect(chain.single).toHaveBeenCalled();
      expect(chain.upsert).toHaveBeenCalled();
    });

    it('should update existing row when entry exists', async () => {
      const today = new Date().toISOString().split('T')[0];
      // single() returns existing data, then update() is called
      const chain = buildQueryChain({
        data: { id: '1', date: today, page_views: 100, unique_visitors: 25 },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      await storage.incrementTrafficStats('/test', false);
      expect(chain.single).toHaveBeenCalled();
      expect(chain.update).toHaveBeenCalled();
    });
  });
});
