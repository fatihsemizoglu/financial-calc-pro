import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid'),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { getSupabase } from '../../database';
import { FeedbackStorage, CommentStorage, MediaStorage } from '../../storage/TrafficStorage';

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
    'delete',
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

describe('FeedbackStorage', () => {
  let storage: FeedbackStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new FeedbackStorage();
  });

  describe('getAllFeedback', () => {
    it('should return parsed feedback list', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'f-1',
            name: 'Ahmet',
            phone: '+90 555 123 45 67',
            email: 'a@b.com',
            subject: 'Konu',
            message: 'Mesaj',
            category: 'genel',
            source: 'iletisim',
            is_read: false,
            created_at: '2025-06-15T10:00:00Z',
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllFeedback();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('f-1');
      expect(result[0]?.name).toBe('Ahmet');
      expect(chain.order).toHaveBeenCalledWith('created_at', { ascending: false });
    });

    it('should return empty array on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllFeedback();
      expect(result).toEqual([]);
    });

    it('should return empty array when no data', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllFeedback();
      expect(result).toEqual([]);
    });
  });

  describe('createFeedback', () => {
    it('should create feedback with defaults', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createFeedback({
        name: 'Test',
        subject: 'Konu',
        message: 'Mesaj',
        email: 'test@test.com',
      } as any);

      expect(result.id).toBe('mock-uuid');
      expect(result.name).toBe('Test');
      expect(result.category).toBe('genel');
      expect(result.source).toBe('iletisim');
      expect(result.isRead).toBe(false);
      expect(chain.insert).toHaveBeenCalled();
    });

    it('should use custom category and source when provided', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createFeedback({
        name: 'Test',
        subject: 'Konu',
        message: 'Mesaj',
        email: 'test@test.com',
        category: 'bug',
        source: 'mobile',
      } as any);

      expect(result.category).toBe('bug');
      expect(result.source).toBe('mobile');
    });

    it('should throw when Supabase returns error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'Insert failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(
        storage.createFeedback({
          name: 'Test',
          subject: 'Konu',
          message: 'Mesaj',
          email: 'test@test.com',
        } as any),
      ).rejects.toThrow();
    });
  });

  describe('markFeedbackAsRead', () => {
    it('should update and return updated feedback', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'f-1',
          name: 'A',
          email: 'a@b.com',
          subject: 's',
          message: 'm',
          category: 'g',
          source: 'i',
          is_read: true,
          created_at: '2025-06-15',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.markFeedbackAsRead('f-1');
      expect(result?.id).toBe('f-1');
      expect(chain.update).toHaveBeenCalledWith({ is_read: true });
    });

    it('should return undefined when not found', async () => {
      const chain = buildQueryChain({ data: null, error: { code: 'PGRST116' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.markFeedbackAsRead('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('deleteFeedback', () => {
    it('should return true on success', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.deleteFeedback('f-1');
      expect(result).toBe(true);
      expect(chain.delete).toHaveBeenCalled();
    });

    it('should throw on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(storage.deleteFeedback('f-1')).rejects.toThrow();
    });
  });
});

describe('CommentStorage', () => {
  let storage: CommentStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new CommentStorage();
  });

  describe('getAllComments', () => {
    it('should return parsed comments', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'c-1',
            blog_post_id: 'b-1',
            author_name: 'Ahmet',
            author_email: 'a@b.com',
            content: 'Yorum metni',
            approved: true,
            created_at: '2025-06-15T10:00:00Z',
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllComments();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('c-1');
      expect(result[0]?.approved).toBe(true);
    });

    it('should return empty array on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'err' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllComments();
      expect(result).toEqual([]);
    });
  });

  describe('getCommentsByBlogPost', () => {
    it('should return only approved comments for given post', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'c-1',
            blog_post_id: 'b-1',
            author_name: 'Ahmet',
            author_email: 'a@b.com',
            content: 'Yorum',
            approved: true,
            created_at: '2025-06-15',
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getCommentsByBlogPost('b-1');
      expect(result).toHaveLength(1);
      expect(chain.eq).toHaveBeenCalledWith('blog_post_id', 'b-1');
      expect(chain.eq).toHaveBeenCalledWith('approved', true);
    });
  });

  describe('createComment', () => {
    it('should create with approved=false by default', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createComment({
        blogPostId: 'b-1',
        authorName: 'Ahmet',
        authorEmail: 'a@b.com',
        content: 'Yorum',
      } as any);

      expect(result.id).toBe('mock-uuid');
      expect(result.approved).toBe(false);
      expect(chain.insert).toHaveBeenCalled();
    });
  });

  describe('approveComment', () => {
    it('should approve and return updated comment', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'c-1',
          blog_post_id: 'b-1',
          author_name: 'A',
          author_email: 'a@b.com',
          content: 'Yorum',
          approved: true,
          created_at: '2025-06-15',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.approveComment('c-1');
      expect(result?.approved).toBe(true);
      expect(chain.update).toHaveBeenCalledWith({ approved: true });
    });
  });

  describe('deleteComment', () => {
    it('should delete comment', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.deleteComment('c-1');
      expect(result).toBe(true);
      expect(chain.delete).toHaveBeenCalled();
    });
  });
});

describe('MediaStorage', () => {
  let storage: MediaStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new MediaStorage();
  });

  describe('getAllMedia', () => {
    it('should return parsed media list', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'm-1',
            filename: 'photo.jpg',
            path: 'uploads/photo.jpg',
            url: 'https://example.com/photo.jpg',
            size: 1024,
            mimetype: 'image/jpeg',
            created_at: '2025-06-15',
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllMedia();
      expect(result).toHaveLength(1);
      expect(result[0]?.filename).toBe('photo.jpg');
      expect(result[0]?.size).toBe(1024);
    });

    it('should return empty array on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'err' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllMedia();
      expect(result).toEqual([]);
    });
  });

  describe('createMedia', () => {
    it('should create media entry', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createMedia({
        filename: 'photo.jpg',
        path: 'uploads/photo.jpg',
        url: 'https://example.com/photo.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
      } as any);

      expect(result.id).toBe('mock-uuid');
      expect(result.filename).toBe('photo.jpg');
      expect(chain.insert).toHaveBeenCalled();
    });
  });

  describe('deleteMedia', () => {
    it('should delete media', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.deleteMedia('m-1');
      expect(result).toBe(true);
      expect(chain.delete).toHaveBeenCalled();
    });
  });
});
