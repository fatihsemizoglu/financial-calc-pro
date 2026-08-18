import { describe, it, expect, vi, beforeEach } from 'vitest';

// Shared mock state (hoisted)
const mockState = vi.hoisted(() => {
  const mockGetUser = vi.fn();
  const mockUsersSingle = vi.fn();
  const mockUsersClient: any = {
    from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: mockUsersSingle,
  };
  return { mockGetUser, mockUsersSingle, mockUsersClient };
});

// Mock auth module
vi.mock('../../lib/auth.js', () => ({
  verifyAccessToken: vi.fn(),
}));

// Mock database module to prevent SupabasePool initialization
vi.mock('../../database', () => ({
  createSupabaseClient: vi.fn(() => ({
    auth: {
      getUser: mockState.mockGetUser,
    },
  })),
  runWithSupabase: vi.fn((_client: any, callback: () => any) => callback()),
  runWithServiceRole: vi.fn((callback: () => any) => callback()),
  getSupabase: vi.fn(() => mockState.mockUsersClient),
}));

// Mock storage module to prevent MySQLStorage initialization chain
vi.mock('../../storage/index', () => ({}));

// Mock supabase - return a stable client with shared getUser mock
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: mockState.mockGetUser,
    },
  })),
}));

import { verifyAccessToken } from '../../lib/auth.js';
import {
  requireAuth,
  requireRole,
  requirePermission,
  optionalAuth,
  getUserPermissions,
  hasPermission,
  type AuthenticatedRequest,
} from '../../lib/authMiddleware';

const mockedVerifyAccessToken = vi.mocked(verifyAccessToken);
const mockGetUser = mockState.mockGetUser;
const mockUsersSingle = mockState.mockUsersSingle;

function createMockReq(overrides: any = {}): any {
  return {
    method: 'GET',
    path: '/api/test',
    headers: {},
    cookies: {},
    ...overrides,
  };
}

function createMockRes(): any {
  const res: any = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    setHeader: vi.fn(),
  };
  return res;
}

describe('authMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: no role found in users table → falls back to 'user'
    mockUsersSingle.mockResolvedValue({ data: null, error: null });
    // Reset env
    delete process.env.DEV_BYPASS_AUTH;
    delete process.env.NODE_ENV;
  });

  describe('requireAuth', () => {
    it('should reject when no token is provided', async () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      await requireAuth(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: { code: 'NO_TOKEN', message: 'Authentication required' },
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should accept Bearer token in Authorization header', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer valid-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue({
        userId: 'user-1',
        role: 'admin',
      } as any);

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalled();
      expect((req as AuthenticatedRequest).user?.userId).toBe('user-1');
    });

    it('should accept token from accessToken cookie', async () => {
      const req = createMockReq({
        cookies: { accessToken: 'cookie-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue({
        userId: 'user-2',
        role: 'admin',
      } as any);

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should accept token from access_token cookie', async () => {
      const req = createMockReq({
        cookies: { access_token: 'cookie-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue({
        userId: 'user-3',
        role: 'admin',
      } as any);

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should fall back to Supabase auth when JWT verify fails', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer supabase-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue(null);
      mockGetUser.mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            user_metadata: { role: 'editor' },
          },
        },
        error: null,
      });
      // Authoritative role comes from the users table, not user_metadata
      mockUsersSingle.mockResolvedValue({
        data: { role: 'editor' },
        error: null,
      });

      await requireAuth(req, res, next);
      expect(mockGetUser).toHaveBeenCalledWith('supabase-token');
      expect(next).toHaveBeenCalled();
      expect((req as AuthenticatedRequest).user?.userId).toBe('user-123');
      expect((req as AuthenticatedRequest).user?.role).toBe('editor');
    });

    it('should reject when Supabase auth fails', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer bad-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue(null);
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'invalid' },
      });

      await requireAuth(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' },
      });
    });

    it('should use admin role as default when metadata is missing', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue(null);
      mockGetUser.mockResolvedValue({
        data: {
          user: {
            id: 'u-1',
            email: 'a@b.com',
            user_metadata: {},
          },
        },
        error: null,
      });

      await requireAuth(req, res, next);
      expect((req as AuthenticatedRequest).user?.role).toBe('user');
    });

    it('should handle non-Bearer authorization header', async () => {
      const req = createMockReq({
        headers: { authorization: 'Basic dXNlcjpwYXNz' },
      });
      const res = createMockRes();
      const next = vi.fn();

      await requireAuth(req, res, next);
      // No Bearer token and no cookies, so NO_TOKEN
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should return 500 on unexpected error', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockImplementation(() => {
        throw new Error('Unexpected');
      });

      await requireAuth(req, res, next);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: { code: 'AUTH_ERROR', message: 'Authentication service error' },
      });
    });
  });

  describe('requireRole', () => {
    it('should reject when no user is set', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      requireRole('admin')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should allow when user role matches', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'admin', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requireRole('admin', 'editor')(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should reject when user role does not match', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'viewer', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requireRole('admin', 'editor')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: { code: 'INSUFFICIENT_ROLE', message: 'Insufficient permissions' },
      });
    });
  });

  describe('requirePermission', () => {
    it('should reject when no user is set', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      requirePermission('read:blog')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should allow admin (all permissions via *)', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'admin', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requirePermission('read:blog', 'write:admin')(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should allow editor with required permissions', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'editor', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requirePermission('read:blog', 'write:blog')(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should reject editor without required permissions', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'editor', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      // Editor doesn't have 'write:users' permission
      requirePermission('write:users')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSION',
          message: 'Insufficient permissions',
          details: { required: ['write:users'] },
        },
      });
    });

    it('should reject viewer with insufficient permissions', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'viewer', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requirePermission('write:blog')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should reject unknown role (no permissions)', () => {
      const req = createMockReq();
      (req as AuthenticatedRequest).user = { userId: 'u-1', role: 'unknown', email: '' };
      const res = createMockRes();
      const next = vi.fn();

      requirePermission('read:blog')(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('optionalAuth', () => {
    it('should call next without user when no token', async () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      await optionalAuth(req, res, next);
      expect(next).toHaveBeenCalled();
      expect((req as AuthenticatedRequest).user).toBeUndefined();
    });

    it('should set user when valid token provided', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer valid-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue({
        userId: 'u-1',
        role: 'admin',
      } as any);

      await optionalAuth(req, res, next);
      expect((req as AuthenticatedRequest).user?.userId).toBe('u-1');
    });

    it('should silently fail on invalid token', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer invalid-token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockReturnValue(null);
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'invalid' },
      });

      await optionalAuth(req, res, next);
      expect(next).toHaveBeenCalled();
      expect((req as AuthenticatedRequest).user).toBeUndefined();
    });

    it('should silently fail on auth error', async () => {
      const req = createMockReq({
        headers: { authorization: 'Bearer token' },
      });
      const res = createMockRes();
      const next = vi.fn();

      mockedVerifyAccessToken.mockImplementation(() => {
        throw new Error('Boom');
      });

      await optionalAuth(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('getUserPermissions', () => {
    it('should return permissions for admin', () => {
      const perms = getUserPermissions('admin');
      expect(perms).toContain('*');
    });

    it('should return permissions for editor', () => {
      const perms = getUserPermissions('editor');
      expect(perms).toContain('write:blog');
    });

    it('should return permissions for viewer', () => {
      const perms = getUserPermissions('viewer');
      expect(perms).toContain('read:blog');
      expect(perms).not.toContain('write:blog');
    });

    it('should return empty array for unknown role', () => {
      expect(getUserPermissions('unknown')).toEqual([]);
    });
  });

  describe('hasPermission', () => {
    it('should return true for admin any permission', () => {
      expect(hasPermission('admin', 'any:thing')).toBe(true);
    });

    it('should return true when user has permission', () => {
      expect(hasPermission('editor', 'write:blog')).toBe(true);
    });

    it('should return false when user lacks permission', () => {
      expect(hasPermission('viewer', 'write:blog')).toBe(false);
    });

    it('should return false for unknown role', () => {
      expect(hasPermission('unknown', 'read:blog')).toBe(false);
    });
  });
});
