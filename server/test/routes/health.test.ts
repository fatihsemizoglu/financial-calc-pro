import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Mock database module
vi.mock('../../database', () => ({
  getSupabase: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        count: vi.fn(() => ({
          head: vi.fn(() => ({
            then: vi.fn((cb) => cb({ data: [{ id: 1 }], error: null })),
          })),
        })),
      })),
    })),
  })),
}));

vi.mock('../../lib/logger', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { registerHealthRoutes } from '../../routes/health';

function createTestApp() {
  const app = express();
  registerHealthRoutes(app);
  return app;
}

describe('Health Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health').expect(200);

      expect(res.body.status).toBe('healthy');
      expect(res.body.timestamp).toBeTruthy();
      expect(res.body.uptime).toBeTypeOf('number');
      expect(res.body.database).toEqual({ connected: true });
      expect(res.body.version).toBeTruthy();
    });

    it('should include ISO timestamp', async () => {
      const res = await request(app).get('/health').expect(200);

      const parsed = new Date(res.body.timestamp);
      expect(parsed.getTime()).not.toBeNaN();
    });
  });
});
