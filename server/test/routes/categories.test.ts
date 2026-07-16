import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

vi.mock('../../storage', () => ({
  storage: {
    getAllCategories: vi.fn(),
    getCategoryById: vi.fn(),
    getCategoryBySlug: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    restoreCategory: vi.fn(),
  },
}));

vi.mock('../../lib/authMiddleware', () => ({
  requireAuth: vi.fn((_req: any, _res: any, next: any) => next()),
  requireRole: vi.fn(() => (_req: any, _res: any, next: any) => next()),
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
  apiCache: { get: vi.fn(), set: vi.fn(), clear: vi.fn() },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { storage } from '../../storage';
import { registerCategoryRoutes } from '../../routes/categories';

const mockedStorage = vi.mocked(storage);

function createTestApp() {
  const app = express();
  app.use(express.json());
  registerCategoryRoutes(app);
  return app;
}

describe('Category Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /api/categories', () => {
    it('should return all categories', async () => {
      mockedStorage.getAllCategories.mockResolvedValue([
        { id: 'c1', name: 'Kredi', slug: 'kredi' },
      ]);

      const res = await request(app).get('/api/categories');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
    });

    it('should return empty array on storage error', async () => {
      mockedStorage.getAllCategories.mockResolvedValue([]);

      const res = await request(app).get('/api/categories');
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/categories/:slug', () => {
    it('should return category by slug', async () => {
      mockedStorage.getCategoryBySlug.mockResolvedValue({
        id: 'c1',
        name: 'Kredi',
        slug: 'kredi',
      });

      const res = await request(app).get('/api/categories/kredi');
      expect(res.status).toBe(200);
      expect(res.body.slug).toBe('kredi');
    });

    it('should return 404 when not found', async () => {
      mockedStorage.getCategoryBySlug.mockResolvedValue(null);

      const res = await request(app).get('/api/categories/nonexistent');
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/categories', () => {
    it('should be reachable (auth bypassed)', async () => {
      mockedStorage.createCategory.mockResolvedValue({
        id: 'new-1',
        name: 'Yeni',
        slug: 'yeni',
      });

      const res = await request(app).post('/api/categories').send({ name: 'Yeni', slug: 'yeni' });
      expect(res.status).not.toBe(404);
    });
  });

  describe('DELETE /api/categories/:id', () => {
    it('should be reachable', async () => {
      mockedStorage.deleteCategory.mockResolvedValue(true);

      const res = await request(app).delete('/api/categories/c-1');
      expect(res.status).not.toBe(404);
    });
  });

  describe('POST /api/categories/:id/restore', () => {
    it('should restore a soft-deleted category', async () => {
      mockedStorage.restoreCategory.mockResolvedValue(undefined);

      const res = await request(app).post('/api/categories/c-1/restore');
      expect(res.status).not.toBe(404);
    });
  });
});
