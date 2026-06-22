import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CategoryStorage } from '../../storage/CategoryStorage';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-cat'),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { getSupabase } from '../../database';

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

describe('CategoryStorage', () => {
  let storage: CategoryStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new CategoryStorage();
  });

  describe('parseCategoryRow', () => {
    it('should parse a standard category row', () => {
      const row = {
        id: 'cat-1',
        name: 'Kredi',
        slug: 'kredi',
        description: 'Kredi hesaplama araçları',
        icon: 'CreditCard',
        sort_order: 1,
        created_at: '2025-01-01T00:00:00Z',
        meta_title: 'Kredi Hesaplama',
        meta_description: 'Kredi kategorisi açıklaması',
        keywords: 'kredi,faiz',
      };

      const result = (storage as any).parseCategoryRow(row);

      expect(result.id).toBe('cat-1');
      expect(result.name).toBe('Kredi');
      expect(result.slug).toBe('kredi');
      expect(result.icon).toBe('CreditCard');
      expect(result.order).toBe(1);
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.metaTitle).toBe('Kredi Hesaplama');
      expect(result.keywords).toBe('kredi,faiz');
    });

    it('should handle null fields gracefully', () => {
      const row = {
        id: 'cat-2',
        name: 'Vergi',
        slug: 'vergi',
        description: null,
        icon: null,
        sort_order: 0,
        created_at: null,
        meta_title: null,
        meta_description: null,
        keywords: null,
      };
      const result = (storage as any).parseCategoryRow(row);
      expect(result.description).toBeNull();
      expect(result.icon).toBeNull();
      expect(result.createdAt).toBeNull();
      expect(result.metaTitle).toBeNull();
      expect(result.metaDescription).toBeNull();
      expect(result.keywords).toBeNull();
    });
  });

  describe('getAllCategories', () => {
    it('should return parsed categories on success', async () => {
      const mockRow = {
        id: 'cat-1',
        name: 'Kredi',
        slug: 'kredi',
        description: 'desc',
        icon: 'icon',
        sort_order: 1,
        created_at: '2025-01-01T00:00:00Z',
      };
      const chain = buildQueryChain({ data: [mockRow], error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllCategories();
      expect(result).toHaveLength(1);
      expect(result[0]?.name).toBe('Kredi');
      expect(chain.from).toHaveBeenCalledWith('categories');
      expect(chain.order).toHaveBeenCalledWith('sort_order', { ascending: true });
    });

    it('should return empty array on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllCategories();
      expect(result).toEqual([]);
    });

    it('should return empty array when data is null', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllCategories();
      expect(result).toEqual([]);
    });
  });

  describe('getCategoryById', () => {
    it('should return category when found', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'cat-1',
          name: 'Kredi',
          slug: 'kredi',
          description: null,
          icon: null,
          sort_order: 0,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getCategoryById('cat-1');
      expect(result?.id).toBe('cat-1');
      expect(chain.eq).toHaveBeenCalledWith('id', 'cat-1');
    });

    it('should return undefined on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'not found' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getCategoryById('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('getCategoryBySlug', () => {
    it('should return category when found by slug', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'cat-1',
          name: 'Kredi',
          slug: 'kredi',
          description: null,
          icon: null,
          sort_order: 0,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getCategoryBySlug('kredi');
      expect(result?.slug).toBe('kredi');
      expect(chain.eq).toHaveBeenCalledWith('slug', 'kredi');
    });
  });

  describe('createCategory', () => {
    it('should insert and return category with generated id', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createCategory({
        name: 'Yeni',
        slug: 'yeni',
        description: 'Yeni kategori',
        icon: 'Star',
        order: 5,
        metaTitle: null,
        metaDescription: null,
        keywords: null,
      });

      expect(result.id).toBe('mock-uuid-cat');
      expect(result.name).toBe('Yeni');
      expect(result.slug).toBe('yeni');
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(chain.from).toHaveBeenCalledWith('categories');
      expect(chain.insert).toHaveBeenCalled();
    });

    it('should throw when Supabase returns error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'Insert failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(
        storage.createCategory({
          name: 'X',
          slug: 'x',
          description: null,
          icon: null,
          order: 0,
          metaTitle: null,
          metaDescription: null,
          keywords: null,
        }),
      ).rejects.toThrow();
    });
  });

  describe('updateCategory', () => {
    it('should update only provided fields and return updated category', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      // After update, getCategoryById is called via .single() with the updated data
      chain.single = vi.fn().mockResolvedValue({
        data: {
          id: 'cat-1',
          name: 'Updated',
          slug: 'updated',
          description: null,
          icon: null,
          sort_order: 0,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.updateCategory('cat-1', { name: 'Updated' });
      expect(result?.name).toBe('Updated');
      expect(chain.update).toHaveBeenCalled();
    });

    it('should return current category if update payload is empty', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'cat-1',
          name: 'A',
          slug: 'a',
          description: null,
          icon: null,
          sort_order: 0,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.updateCategory('cat-1', {});
      expect(result?.id).toBe('cat-1');
      // No update call when payload is empty
      expect(chain.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteCategory', () => {
    it('should perform soft delete (set deleted_at)', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.deleteCategory('cat-1');
      expect(result).toBe(true);
      expect(chain.update).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith('id', 'cat-1');
    });

    it('should throw when Supabase returns error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'Delete failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(storage.deleteCategory('cat-1')).rejects.toThrow();
    });
  });
});
