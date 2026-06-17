import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import { registerCalculationRoutes } from '../../routes/calculations';

// Mock dependencies before imports
vi.mock('../../storage', () => ({
  storage: {
    getCalculationsPaginated: vi.fn(),
    getRecentCalculations: vi.fn(),
    getCalculationBySlug: vi.fn(),
    getCalculationsByCategory: vi.fn(),
    getCategoryBySlug: vi.fn(),
    createCalculation: vi.fn(),
    updateCalculation: vi.fn(),
    deleteCalculation: vi.fn(),
    getCalculationById: vi.fn(),
    getRelatedArticlesByCalculator: vi.fn(),
    setRelatedArticles: vi.fn(),
    removeRelatedArticle: vi.fn(),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(() => ({
    from: vi.fn(() => ({
      update: vi.fn(() => ({
        eq: vi.fn(() => Promise.resolve({ error: null })),
      })),
    })),
  })),
}));

vi.mock('../../lib/activityLogger.js', () => ({
  logActivity: vi.fn(() => Promise.resolve()),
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
    get: vi.fn(() => undefined),
    set: vi.fn(),
    clear: vi.fn(),
  },
}));

vi.mock('../../lib/authMiddleware', () => ({
  requireAuth: (req: any, _res: any, next: any) => {
    req.user = { userId: 'test-user-id', email: 'test@test.com' };
    next();
  },
}));

// Mock insertCalculationSchema
vi.mock('@shared/schema', () => ({
  insertCalculationSchema: {
    parse: vi.fn((data) => data),
  },
}));

import { storage } from '../../storage';

const mockedStorage = vi.mocked(storage);

function createTestApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Error handler middleware (simplified version)
  const errorHandler = (
    err: any,
    _req: express.Request,
    res: express.Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: express.NextFunction,
  ) => {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message, code: err.code });
    }
    res.status(500).json({ error: 'Internal Server Error' });
  };

  registerCalculationRoutes(app);
  app.use(errorHandler);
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
      const mockResult = {
        data: [{ id: '1', title: 'Kredi Hesaplama', slug: 'kredi-hesaplama' }],
        total: 1,
        page: 1,
        limit: 20,
      };
      mockedStorage.getCalculationsPaginated.mockResolvedValue(mockResult as any);

      const res = await request(app).get('/api/calculations').expect(200);

      expect(res.body).toEqual(mockResult);
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(0, 20, {
        editorPicks: false,
        popular: false,
        category: undefined,
        search: undefined,
      });
    });

    it('should respect pagination parameters', async () => {
      const mockResult = { data: [], total: 0, page: 2, limit: 10 };
      mockedStorage.getCalculationsPaginated.mockResolvedValue(mockResult as any);

      const res = await request(app).get('/api/calculations?page=2&limit=10').expect(200);

      expect(res.body).toEqual(mockResult);
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(10, 10, {
        editorPicks: false,
        popular: false,
        category: undefined,
        search: undefined,
      });
    });

    it('should pass category and search filters', async () => {
      const mockResult = { data: [], total: 0, page: 1, limit: 20 };
      mockedStorage.getCalculationsPaginated.mockResolvedValue(mockResult as any);

      await request(app).get('/api/calculations?category=kredi&search=kredi').expect(200);

      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(0, 20, {
        editorPicks: false,
        popular: false,
        category: 'kredi',
        search: 'kredi',
      });
    });

    it('should clamp page to minimum of 1', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
      } as any);

      await request(app).get('/api/calculations?page=-5').expect(200);

      // offset should be 0 (page=1, limit=20, offset=0)
      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(0, 20, expect.anything());
    });

    it('should clamp limit to max 100', async () => {
      mockedStorage.getCalculationsPaginated.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 100,
      } as any);

      await request(app).get('/api/calculations?limit=500').expect(200);

      expect(mockedStorage.getCalculationsPaginated).toHaveBeenCalledWith(
        0,
        100,
        expect.anything(),
      );
    });
  });

  describe('GET /api/calculations/recent', () => {
    it('should return recent calculations', async () => {
      const mockCalcs = [
        { id: '1', title: 'Test 1' },
        { id: '2', title: 'Test 2' },
      ];
      mockedStorage.getRecentCalculations.mockResolvedValue(mockCalcs as any);

      const res = await request(app).get('/api/calculations/recent').expect(200);

      expect(res.body).toEqual(mockCalcs);
      expect(mockedStorage.getRecentCalculations).toHaveBeenCalledWith(6);
    });
  });

  describe('GET /api/calculations/:slug', () => {
    it('should return a calculation by slug', async () => {
      const mockCalc = { id: '1', title: 'Kredi Hesaplama', slug: 'kredi-hesaplama' };
      mockedStorage.getCalculationBySlug.mockResolvedValue(mockCalc as any);

      const res = await request(app).get('/api/calculations/kredi-hesaplama').expect(200);

      expect(res.body).toEqual(mockCalc);
    });

    it('should return 404 for non-existent slug', async () => {
      mockedStorage.getCalculationBySlug.mockResolvedValue(null as any);

      const res = await request(app).get('/api/calculations/nonexistent').expect(404);

      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  describe('GET /api/calculations/category/:slug', () => {
    it('should return calculations by category', async () => {
      const mockCategory = { id: 'cat-1', name: 'Kredi' };
      const mockCalcs = [{ id: '1', title: 'Kredi Hesaplama' }];
      mockedStorage.getCategoryBySlug.mockResolvedValue(mockCategory as any);
      mockedStorage.getCalculationsByCategory.mockResolvedValue(mockCalcs as any);

      const res = await request(app).get('/api/calculations/category/kredi').expect(200);

      expect(res.body).toEqual(mockCalcs);
    });

    it('should return 404 for non-existent category', async () => {
      mockedStorage.getCategoryBySlug.mockResolvedValue(null as any);

      await request(app).get('/api/calculations/category/nonexistent').expect(404);
    });
  });

  describe('POST /api/calculations', () => {
    it('should create a new calculation when authenticated', async () => {
      const newCalc = { title: 'Test Calc', slug: 'test-calc' };
      const created = { id: 'new-id', ...newCalc };
      mockedStorage.createCalculation.mockResolvedValue(created as any);

      const res = await request(app).post('/api/calculations').send(newCalc).expect(201);

      expect(res.body).toEqual(created);
      expect(mockedStorage.createCalculation).toHaveBeenCalled();
    });
  });

  describe('PATCH /api/calculations/:id', () => {
    it('should update a calculation', async () => {
      const updated = { id: '1', title: 'Updated' };
      mockedStorage.updateCalculation.mockResolvedValue(updated as any);

      const res = await request(app)
        .patch('/api/calculations/1')
        .send({ title: 'Updated' })
        .expect(200);

      expect(res.body).toEqual(updated);
    });

    it('should return 404 when updating non-existent calculation', async () => {
      mockedStorage.updateCalculation.mockResolvedValue(null as any);

      await request(app)
        .patch('/api/calculations/nonexistent')
        .send({ title: 'Updated' })
        .expect(404);
    });
  });

  describe('DELETE /api/calculations/:id', () => {
    it('should delete a calculation', async () => {
      mockedStorage.getCalculationById.mockResolvedValue({ id: '1', title: 'Test' } as any);
      mockedStorage.deleteCalculation.mockResolvedValue(true);

      const res = await request(app).delete('/api/calculations/1').expect(200);

      expect(res.body).toEqual({ success: true });
    });

    it('should return 404 when deleting non-existent calculation', async () => {
      mockedStorage.getCalculationById.mockResolvedValue(null as any);
      mockedStorage.deleteCalculation.mockResolvedValue(false);

      await request(app).delete('/api/calculations/nonexistent').expect(404);
    });
  });

  describe('GET /api/calculations/:id/related-articles', () => {
    it('should return related articles for a calculator', async () => {
      const articles = [{ id: 'a1', title: 'Article 1' }];
      mockedStorage.getRelatedArticlesByCalculator.mockResolvedValue(articles as any);

      const res = await request(app).get('/api/calculations/1/related-articles').expect(200);

      expect(res.body).toEqual(articles);
    });
  });
});
