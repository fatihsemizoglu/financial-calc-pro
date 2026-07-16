import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Mock the storage module
vi.mock('../../storage', () => ({
  storage: {
    getCalculationsPaginated: vi.fn(),
    getRecentCalculations: vi.fn(),
    getCalculationsByCategory: vi.fn(),
    getCategoryBySlug: vi.fn(),
    getCalculationBySlug: vi.fn(),
    getCalculationsByIds: vi.fn(),
    getEditorPicks: vi.fn(),
  },
}));

// Mock middleware and utilities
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
  apiCache: {
    get: vi.fn(),
    set: vi.fn(),
    clear: vi.fn(),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { storage } from '../../storage';
import { registerCalculationRoutes } from '../../routes/calculations';

const mockedStorage = vi.mocked(storage);

function createTestApp() {
  const app = express();
  app.use(express.json());
  registerCalculationRoutes(app);
  return app;
}

describe('Calculation Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /api/calculations', () => {
    it('should return paginated calculations', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [{ id: '1', title: 'Test', slug: 'test' }],
        pagination: { page: 1, limit: 20, total: 1 },
      });

      const res = await request(app).get('/api/calculations');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(0, 20, {
        editorPicks: false,
        popular: false,
        category: undefined,
        search: undefined,
      });
    });

    it('should respect page parameter', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [],
        pagination: { page: 3, limit: 20, total: 0 },
      });

      const res = await request(app).get('/api/calculations?page=3');
      expect(res.status).toBe(200);
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        40,
        20,
        expect.any(Object),
      );
    });

    it('should respect limit parameter (max 100)', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [],
        pagination: { page: 1, limit: 200, total: 0 },
      });

      await request(app).get('/api/calculations?limit=200');
      // Should be capped at 100
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        100,
        expect.any(Object),
      );
    });

    it('should respect editor_picks filter', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({ data: [], pagination: {} });

      await request(app).get('/api/calculations?editor_picks=true');
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        20,
        expect.objectContaining({ editorPicks: true }),
      );
    });

    it('should respect popular filter', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({ data: [], pagination: {} });

      await request(app).get('/api/calculations?popular=true');
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        20,
        expect.objectContaining({ popular: true }),
      );
    });

    it('should pass category filter', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({ data: [], pagination: {} });

      await request(app).get('/api/calculations?category=kredi');
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        20,
        expect.objectContaining({ category: 'kredi' }),
      );
    });

    it('should pass search filter', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({ data: [], pagination: {} });

      await request(app).get('/api/calculations?search=maaş');
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        20,
        expect.objectContaining({ search: 'maaş' }),
      );
    });

    it('should return 500 on storage error', async () => {
      mockedStorage.getCalculationsPaginated.mockRejectedValue(new Error('DB error'));

      const res = await request(app).get('/api/calculations');
      expect(res.status).toBeGreaterThanOrEqual(500);
    });
  });

  describe('GET /api/calculations/recent', () => {
    it('should return recent calculations', async () => {
      mockedStorage.getRecentCalculations.mockResolvedValue([
        { id: '1', title: 'Recent', slug: 'recent' },
      ]);

      const res = await request(app).get('/api/calculations/recent');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(mockedStorage.getRecentCalculations).toHaveBeenCalledWith(6);
    });
  });

  describe('GET /api/calculations/category/:slug', () => {
    it('should return calculations by category slug', async () => {
      mockedStorage.getCategoryBySlug.mockResolvedValue({ id: 'cat-1', name: 'Kredi' });
      mockedStorage.getCalculationsByCategory.mockResolvedValue([
        { id: 'c1', title: 'Calc 1', categoryId: 'cat-1' },
      ]);

      const res = await request(app).get('/api/calculations/category/kredi');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(mockedStorage.getCalculationsByCategory).toHaveBeenCalledWith('cat-1');
    });

    it('should return 404 when category not found', async () => {
      mockedStorage.getCategoryBySlug.mockResolvedValue(null);

      const res = await request(app).get('/api/calculations/category/nonexistent');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/calculations/:slug', () => {
    it('should return calculation by slug', async () => {
      mockedStorage.getCalculationBySlug.mockResolvedValue({
        id: 'c1',
        title: 'Kredi',
        slug: 'kredi',
      });

      const res = await request(app).get('/api/calculations/kredi');
      expect(res.status).toBe(200);
      expect(res.body.slug).toBe('kredi');
    });

    it('should return 404 for unknown slug', async () => {
      mockedStorage.getCalculationBySlug.mockResolvedValue(null);

      const res = await request(app).get('/api/calculations/unknown');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/calculations (editor picks filter)', () => {
    it('should support editor_picks filter via query param', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [{ id: '1', title: 'Editor Pick', editorPick: true }],
        pagination: { page: 1, limit: 20, total: 1 },
      });

      const res = await request(app).get('/api/calculations?editor_picks=true');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        20,
        expect.objectContaining({ editorPicks: true }),
      );
    });
  });
});
