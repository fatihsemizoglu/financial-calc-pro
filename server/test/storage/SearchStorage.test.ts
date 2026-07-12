import { describe, it, expect, vi, beforeEach } from 'vitest';

// Hoisted mocks (vi.mock is hoisted, so we need vi.hoisted for shared state)
const mocks = vi.hoisted(() => ({
  parseCalculationRow: vi.fn((row: any) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    categoryId: row.category_id,
  })),
  parseBlogPostRow: vi.fn((row: any) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
  })),
}));

vi.mock('../../storage/CalculationStorage', () => ({
  CalculationStorage: class {
    parseCalculationRow = mocks.parseCalculationRow;
  },
}));

vi.mock('../../storage/BlogStorage', () => ({
  BlogStorage: class {
    parseBlogPostRow = mocks.parseBlogPostRow;
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { getSupabase } from '../../database';
import { SearchStorage } from '../../storage/SearchStorage';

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

describe('SearchStorage', () => {
  let storage: SearchStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new SearchStorage();
  });

  it('should return empty results for empty query', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    const result = await storage.search('');
    expect(result.calculations).toEqual([]);
    expect(result.blogs).toEqual([]);
  });

  it('should return calculations and blogs matching query', async () => {
    let callCount = 0;
    const calcChain = buildQueryChain({
      data: [{ id: 'c1', title: 'Kredi', slug: 'kredi', category_id: 'cat-1' }],
      error: null,
    });
    const blogChain = buildQueryChain({
      data: [{ id: 'b1', title: 'Kredi Rehberi', slug: 'kredi-rehberi', excerpt: 'Kredi' }],
      error: null,
    });

    mockedGetSupabase.mockImplementation((() => {
      callCount++;
      return callCount === 1 ? calcChain : blogChain;
    }) as any);

    const result = await storage.search('kredi');
    expect(result.calculations.length).toBe(1);
    expect(result.blogs.length).toBe(1);
  });

  it('should use ilike for case-insensitive matching', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    await storage.search('KREDI');
    expect(chain.or).toHaveBeenCalledWith(expect.stringContaining('ilike'));
    expect(chain.or).toHaveBeenCalledWith(expect.stringContaining('%KREDI%'));
  });

  it('should limit results to 20', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    await storage.search('test');
    expect(chain.limit).toHaveBeenCalledWith(20);
  });

  it('should filter blog posts by published', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    await storage.search('test');
    expect(chain.eq).toHaveBeenCalled();
  });

  it('should order results by created_at DESC', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    await storage.search('test');
    expect(chain.order).toHaveBeenCalledWith('created_at', { ascending: false });
  });

  it('should return empty array when data is null', async () => {
    const chain = buildQueryChain({ data: null, error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    const result = await storage.search('test');
    expect(result.calculations).toEqual([]);
    expect(result.blogs).toEqual([]);
  });

  it('should wrap query in % for partial matching', async () => {
    const chain = buildQueryChain({ data: [], error: null });
    mockedGetSupabase.mockReturnValue(chain as any);

    await storage.search('kredi');
    expect(chain.or).toHaveBeenCalledWith(expect.stringContaining('%kredi%'));
  });
});
