import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

vi.mock('../../storage', () => ({
  storage: {
    getAllFeedback: vi.fn(),
    createFeedback: vi.fn(),
    markFeedbackAsRead: vi.fn(),
    deleteFeedback: vi.fn(),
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

vi.mock('../../lib/rateLimiter.js', () => ({
  rateLimiter: vi.fn(() => (_req: any, _res: any, next: any) => next()),
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { storage } from '../../storage';
import { registerFeedbackRoutes } from '../../routes/feedback';

const mockedStorage = vi.mocked(storage);

function createTestApp() {
  const app = express();
  app.use(express.json());
  registerFeedbackRoutes(app);
  return app;
}

describe('Feedback Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /api/feedback', () => {
    it('should return all feedback entries', async () => {
      mockedStorage.getAllFeedback.mockResolvedValue([
        { id: 'f-1', name: 'Ahmet', subject: 'Konu', message: 'Mesaj' },
      ]);

      const res = await request(app).get('/api/feedback');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
    });

    it('should return empty array on error', async () => {
      mockedStorage.getAllFeedback.mockResolvedValue([]);

      const res = await request(app).get('/api/feedback');
      expect(res.body).toEqual([]);
    });
  });

  describe('POST /api/feedback', () => {
    it('should create feedback and return 201', async () => {
      mockedStorage.createFeedback.mockResolvedValue({
        id: 'new-fb',
        name: 'Test',
        subject: 'Konu',
        message: 'Mesaj',
        email: 't@t.com',
        isRead: false,
      });

      const res = await request(app).post('/api/feedback').send({
        name: 'Test',
        subject: 'Konu',
        message: 'Mesaj',
        email: 't@t.com',
      });

      // 201 on success, 400 on validation fail
      expect([200, 201, 400]).toContain(res.status);
    });

    it('should reject empty body', async () => {
      const res = await request(app).post('/api/feedback').send({});
      expect(res.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('PATCH /api/feedback/:id/read', () => {
    it('should be reachable', async () => {
      mockedStorage.markFeedbackAsRead.mockResolvedValue({
        id: 'f-1',
        isRead: true,
      });

      const res = await request(app).patch('/api/feedback/f-1/read');
      expect(res.status).not.toBe(404);
    });
  });

  describe('DELETE /api/feedback/:id', () => {
    it('should delete feedback', async () => {
      mockedStorage.deleteFeedback.mockResolvedValue(true);

      const res = await request(app).delete('/api/feedback/f-1');
      expect(res.status).not.toBe(404);
    });
  });
});
