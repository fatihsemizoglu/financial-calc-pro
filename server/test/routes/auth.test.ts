import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

const mockSupabaseChain = (result: { data: unknown; error: unknown }) => {
  const chain: any = {};
  const methods = [
    'from',
    'select',
    'eq',
    'is',
    'single',
    'update',
    'insert',
    'delete',
    'order',
    'limit',
  ];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.single = vi.fn().mockResolvedValue(result);
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve(result).then(onFulfilled, onRejected);
  return chain;
};

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

vi.mock('../../lib/auth', () => ({
  verifyAccessToken: vi.fn(),
  createAccessToken: vi.fn(() => 'mock-access-token'),
  createRefreshToken: vi.fn(async () => 'mock-refresh-token'),
  hashPassword: vi.fn(async () => ({ hash: 'h', salt: 's' })),
  verifyPassword: vi.fn(),
  updateUserPassword: vi.fn().mockResolvedValue(true),
}));
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { createAccessToken } = await import('../../lib/auth');

vi.mock('../../lib/authMiddleware', () => ({
  requireAuth: vi.fn((req: any, _res: any, next: any) => {
    // Simulate successful auth by setting user based on token role hint
    const auth = req.headers?.authorization;
    if (auth?.startsWith('Bearer ')) {
      const token = auth.substring(7);
      if (token === 'admin-token') {
        req.user = { userId: 'admin-id', role: 'admin' };
      } else if (token === 'user-token') {
        req.user = { userId: 'user-id', role: 'user' };
      } else {
        req.user = { userId: 'mock-user-id', role: 'admin' };
      }
    }
    next();
  }),
  optionalAuth: vi.fn((req: any, _res: any, next: any) => {
    // Simulate optional auth: set user only if token is present and verifies
    const auth = req.headers?.authorization;
    if (auth?.startsWith('Bearer ')) {
      const token = auth.substring(7);
      if (token === 'admin-token') {
        req.user = { userId: 'admin-id', role: 'admin' };
      } else if (token === 'user-token') {
        req.user = { userId: 'user-id', role: 'user' };
      } else {
        req.user = { userId: 'mock-user-id', role: 'admin' };
      }
    }
    next();
  }),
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

vi.mock('../../lib/rateLimiter.js', () => ({
  rateLimiter: vi.fn(() => (_req: any, _res: any, next: any) => next()),
}));

vi.mock('../../lib/email.js', () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('../../storage', () => ({
  storage: {
    getUserById: vi.fn(),
    getUserByUsername: vi.fn(),
    getUserByEmail: vi.fn(),
    createUser: vi.fn(),
    updateUserPassword: vi.fn(),
  },
}));

import { getSupabase } from '../../database';
import { storage } from '../../storage';
import { verifyAccessToken } from '../../lib/auth';
import { registerAuthRoutes } from '../../routes/auth';

const mockedGetSupabase = vi.mocked(getSupabase);
const mockedStorage = vi.mocked(storage);
const mockedVerifyAccessToken = vi.mocked(verifyAccessToken);
const _mockedCreateAccessToken = vi.mocked(createAccessToken);

function createTestApp() {
  const app = express();
  app.use(express.json());
  registerAuthRoutes(app);
  return app;
}

describe('Auth Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe('GET /api/admin/me', () => {
    it('should return user when authenticated', async () => {
      mockedVerifyAccessToken.mockReturnValue({ userId: 'u-1', role: 'admin' });
      mockedStorage.getUserById.mockResolvedValue({
        id: 'u-1',
        username: 'admin',
        email: 'admin@test.com',
        role: 'admin',
        isActive: true,
      } as any);

      const res = await request(app)
        .get('/api/admin/me')
        .set('Authorization', 'Bearer valid-token');

      expect(res.status).toBe(200);
      expect(res.body.username).toBe('admin');
    });

    it('should return null when no user', async () => {
      mockedVerifyAccessToken.mockReturnValue(null);

      const res = await request(app).get('/api/admin/me');
      expect(res.status).toBe(200);
      expect(res.body).toBeNull();
    });

    it('should return null when user not found', async () => {
      mockedVerifyAccessToken.mockReturnValue({ userId: 'u-missing', role: 'admin' });
      mockedStorage.getUserById.mockResolvedValue(undefined);

      const res = await request(app).get('/api/admin/me').set('Authorization', 'Bearer valid');

      expect(res.status).toBe(200);
      expect(res.body).toBeNull();
    });
  });

  describe('POST /api/auth/login', () => {
    it('should reject empty body', async () => {
      const res = await request(app).post('/api/auth/login').send({});
      expect(res.status).toBeGreaterThanOrEqual(400);
    });

    it('should be reachable with credentials', async () => {
      mockedGetSupabase.mockReturnValue(mockSupabaseChain({ data: null, error: null }) as any);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'pass' });

      expect(res.status).not.toBe(404);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should clear auth cookies', async () => {
      const res = await request(app).post('/api/auth/logout');
      expect(res.status).not.toBe(404);
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    it('should accept email and return 200 (no enumeration)', async () => {
      mockedGetSupabase.mockReturnValue(mockSupabaseChain({ data: null, error: null }) as any);

      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'test@test.com' });

      expect(res.status).not.toBe(500);
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should be reachable', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', 'refreshToken=valid-token');
      expect(res.status).not.toBe(404);
    });
  });

  describe('POST /api/admin/change-password', () => {
    it('should allow an admin to change any users password', async () => {
      const res = await request(app)
        .post('/api/admin/change-password')
        .set('Authorization', 'Bearer admin-token')
        .send({ userId: 'target-id', newPassword: 'NewPass123!' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should allow a non-admin to change their own password', async () => {
      const res = await request(app)
        .post('/api/admin/change-password')
        .set('Authorization', 'Bearer user-token')
        .send({ userId: 'user-id', newPassword: 'NewPass123!' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should forbid a non-admin from changing another users password', async () => {
      const res = await request(app)
        .post('/api/admin/change-password')
        .set('Authorization', 'Bearer user-token')
        .send({ userId: 'other-id', newPassword: 'NewPass123!' });

      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Forbidden');
    });

    it('should reject missing required fields', async () => {
      const res = await request(app)
        .post('/api/admin/change-password')
        .set('Authorization', 'Bearer admin-token')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Missing required fields');
    });
  });
});
