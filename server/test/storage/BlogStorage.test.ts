import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BlogStorage } from '../../storage/BlogStorage';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-blog'),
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
    'gte',
    'lte',
    'ilike',
  ];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.single = vi.fn().mockResolvedValue({ data: result.data, error: result.error });
  chain.range = vi
    .fn()
    .mockResolvedValue({ data: result.data, error: result.error, count: result.count });
  chain.limit = vi.fn().mockResolvedValue({ data: result.data, error: result.error });
  chain.order = vi.fn().mockReturnValue(chain);
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve({ data: result.data, error: result.error, count: result.count }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
}

describe('BlogStorage', () => {
  let storage: BlogStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new BlogStorage();
  });

  describe('parseBlogPostRow', () => {
    it('should parse a standard blog post row', () => {
      const row = {
        id: 'post-1',
        title: 'KDV Rehberi',
        slug: 'kdv-rehberi',
        excerpt: 'KDV hakkında her şey',
        content: '<p>İçerik</p>',
        featured_image: 'https://example.com/img.jpg',
        author: 'Ahmet Yılmaz',
        tags: '["vergi","kdv"]',
        seo_title: 'KDV Rehberi - SEO',
        seo_description: 'KDV rehberi açıklaması',
        seo_keywords: 'kdv,vergi',
        meta_title: 'KDV Meta',
        meta_description: 'KDV meta açıklama',
        published: true,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-06-01T00:00:00Z',
        keywords: 'kdv,vergi,vergi-dairesi',
        category: 'Vergi',
        category_slug: 'vergi',
        category_id: 'cat-1',
        badge: 'popular',
        featured: true,
        scheduled_at: null,
        view_count: 1500,
      };

      const result = storage.parseBlogPostRow(row);

      expect(result.id).toBe('post-1');
      expect(result.title).toBe('KDV Rehberi');
      expect(result.slug).toBe('kdv-rehberi');
      expect(result.featuredImage).toBe('https://example.com/img.jpg');
      expect(result.author).toBe('Ahmet Yılmaz');
      expect(result.published).toBe(true);
      expect(result.featured).toBe(true);
      expect(result.badge).toBe('popular');
      expect(result.viewCount).toBe(1500);
      expect(result.category).toBe('Vergi');
      expect(result.categorySlug).toBe('vergi');
      expect(result.categoryId).toBe('cat-1');
      expect(result.scheduledAt).toBeNull();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should parse tags JSON array', () => {
      const row = {
        id: 'p2',
        title: 'Test',
        slug: 'test',
        content: 'x',
        author: 'a',
        tags: '["a","b","c"]',
        published: false,
      };
      const result = storage.parseBlogPostRow(row);
      expect(Array.isArray(result.tags)).toBe(true);
      expect(result.tags).toEqual(['a', 'b', 'c']);
    });

    it('should keep raw tags string when JSON parse fails', () => {
      const row = {
        id: 'p3',
        title: 'Test',
        slug: 'test',
        content: 'x',
        author: 'a',
        tags: 'not-valid-json',
        published: false,
      };
      const result = storage.parseBlogPostRow(row);
      expect(result.tags).toBe('not-valid-json');
    });

    it('should handle null tags gracefully', () => {
      const row = {
        id: 'p4',
        title: 'Test',
        slug: 'test',
        content: 'x',
        author: 'a',
        tags: null,
        published: false,
      };
      const result = storage.parseBlogPostRow(row);
      expect(result.tags).toBeNull();
    });

    it('should coerce view_count to Number', () => {
      const row = {
        id: 'p5',
        title: 't',
        slug: 's',
        content: 'c',
        author: 'a',
        tags: null,
        published: true,
        view_count: '2500',
      };
      const result = storage.parseBlogPostRow(row);
      expect(result.viewCount).toBe(2500);
      expect(typeof result.viewCount).toBe('number');
    });

    it('should default viewCount to 0 when missing', () => {
      const row = {
        id: 'p6',
        title: 't',
        slug: 's',
        content: 'c',
        author: 'a',
        tags: null,
        published: true,
      };
      const result = storage.parseBlogPostRow(row);
      expect(result.viewCount).toBe(0);
    });

    it('should coerce published and featured to booleans', () => {
      const row = {
        id: 'p7',
        title: 't',
        slug: 's',
        content: 'c',
        author: 'a',
        tags: null,
        published: 1,
        featured: 'true',
      };
      const result = storage.parseBlogPostRow(row);
      expect(result.published).toBe(true);
      expect(result.featured).toBe(true);
    });
  });

  describe('getAllBlogPosts', () => {
    it('should return parsed blog posts on success', async () => {
      const mockRow = {
        id: 'p1',
        title: 'Test',
        slug: 'test',
        content: 'c',
        author: 'a',
        tags: null,
        published: true,
        created_at: '2025-01-01T00:00:00Z',
      };
      const chain = buildQueryChain({ data: [mockRow], error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllBlogPosts();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('p1');
      expect(chain.from).toHaveBeenCalledWith('blog_posts');
    });

    it('should return empty array on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllBlogPosts();
      expect(result).toEqual([]);
    });

    it('should return empty array when data is null', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllBlogPosts();
      expect(result).toEqual([]);
    });
  });

  describe('getBlogPostById', () => {
    it('should return blog post when found', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'p1',
          title: 't',
          slug: 's',
          content: 'c',
          author: 'a',
          tags: null,
          published: true,
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getBlogPostById('p1');
      expect(result?.id).toBe('p1');
      expect(chain.eq).toHaveBeenCalledWith('id', 'p1');
    });

    it('should return undefined when not found', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'not found' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getBlogPostById('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('getBlogPostBySlug', () => {
    it('should query by slug and return post when found', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'p1',
          title: 't',
          slug: 'kdv-rehberi',
          content: 'c',
          author: 'a',
          tags: null,
          published: true,
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getBlogPostBySlug('kdv-rehberi');
      expect(result?.slug).toBe('kdv-rehberi');
      expect(chain.eq).toHaveBeenCalledWith('slug', 'kdv-rehberi');
    });
  });

  describe('getRecentBlogPosts', () => {
    it('should filter by published and limit results', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'p1',
            title: 't',
            slug: 's',
            content: 'c',
            author: 'a',
            tags: null,
            published: true,
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getRecentBlogPosts(5);
      expect(result).toHaveLength(1);
      expect(chain.eq).toHaveBeenCalledWith('published', true);
      expect(chain.limit).toHaveBeenCalledWith(5);
    });

    it('should return empty array on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getRecentBlogPosts(5);
      expect(result).toEqual([]);
    });
  });

  describe('getRelatedBlogPosts', () => {
    it('should exclude given slug and filter by published', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'p2',
            title: 't',
            slug: 'other',
            content: 'c',
            author: 'a',
            tags: null,
            published: true,
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getRelatedBlogPosts('current-slug', 3);
      expect(result).toHaveLength(1);
      expect(chain.neq).toHaveBeenCalledWith('slug', 'current-slug');
      expect(chain.eq).toHaveBeenCalledWith('published', true);
      expect(chain.limit).toHaveBeenCalledWith(3);
    });
  });
});
