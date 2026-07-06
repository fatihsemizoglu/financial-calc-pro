import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UserStorage } from '../../storage/UserStorage';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-user'),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

// Mock the auth lib to avoid bcrypt cost
vi.mock('../../lib/auth', () => ({
  hashPassword: vi.fn(async (password: string) => ({
    hash: `$2b$mock-hash-${password}`,
    salt: `mock-salt-${password}`,
  })),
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

describe('UserStorage', () => {
  let storage: UserStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new UserStorage();
  });

  describe('parseInternalUserRow', () => {
    it('should parse a standard user row', () => {
      const row = {
        id: 'u-1',
        username: 'admin',
        password: '',
        email: 'admin@example.com',
        role: 'admin',
        is_active: true,
        salt: 'salt123',
        password_hash: 'hash123',
        last_login: '2025-06-01T00:00:00Z',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-06-01T00:00:00Z',
        reset_token: null,
        reset_token_expiry: null,
        email_verified: true,
        verification_token: null,
      };
      const result = (storage as any).parseInternalUserRow(row);
      expect(result.id).toBe('u-1');
      expect(result.username).toBe('admin');
      expect(result.email).toBe('admin@example.com');
      expect(result.role).toBe('admin');
      expect(result.isActive).toBe(true);
      expect(result.passwordHash).toBe('hash123');
      expect(result.lastLogin).toBeInstanceOf(Date);
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.emailVerified).toBe(true);
    });

    it('should default role to "user" when missing', () => {
      const row = {
        id: 'u-2',
        username: 'user',
        email: null,
        role: null,
        is_active: true,
        created_at: '2025-01-01T00:00:00Z',
      };
      const result = (storage as any).parseInternalUserRow(row);
      expect(result.role).toBe('user');
    });

    it('should default isActive to true when undefined', () => {
      const row = {
        id: 'u-3',
        username: 'user',
        role: 'admin',
        created_at: '2025-01-01T00:00:00Z',
      };
      const result = (storage as any).parseInternalUserRow(row);
      expect(result.isActive).toBe(true);
    });

    it('should default emailVerified to false when undefined', () => {
      const row = {
        id: 'u-4',
        username: 'user',
        role: 'admin',
        created_at: '2025-01-01T00:00:00Z',
      };
      const result = (storage as any).parseInternalUserRow(row);
      expect(result.emailVerified).toBe(false);
    });

    it('should handle null timestamps', () => {
      const row = {
        id: 'u-5',
        username: 'user',
        role: 'admin',
        last_login: null,
        created_at: null,
        updated_at: null,
        reset_token_expiry: null,
      };
      const result = (storage as any).parseInternalUserRow(row);
      expect(result.lastLogin).toBeNull();
      expect(result.createdAt).toBeNull();
      expect(result.updatedAt).toBeNull();
      expect(result.resetTokenExpiry).toBeNull();
    });
  });

  describe('getUser', () => {
    it('should return parsed user when found', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'u-1',
          username: 'admin',
          email: 'a@b.com',
          role: 'admin',
          is_active: true,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getUser('u-1');
      expect(result?.id).toBe('u-1');
      expect(chain.eq).toHaveBeenCalledWith('id', 'u-1');
    });

    it('should return undefined on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'not found' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getUser('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('getUserByUsername', () => {
    it('should query by username and return user with safe columns only', async () => {
      const chain = buildQueryChain({
        data: {
          id: 'u-1',
          username: 'admin',
          email: 'a@b.com',
          role: 'admin',
          is_active: true,
          created_at: '2025-01-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getUserByUsername('admin');
      expect(result?.username).toBe('admin');
      expect(result?.passwordHash).toBeNull();
      expect(result?.salt).toBeNull();
      expect(chain.eq).toHaveBeenCalledWith('username', 'admin');
    });
  });

  describe('getAllUsers', () => {
    it('should return parsed users list', async () => {
      const chain = buildQueryChain({
        data: [
          {
            id: 'u-1',
            username: 'admin',
            email: 'a@b.com',
            role: 'admin',
            is_active: true,
            created_at: '2025-01-01T00:00:00Z',
          },
          {
            id: 'u-2',
            username: 'editor',
            email: null,
            role: 'editor',
            is_active: true,
            created_at: '2025-02-01T00:00:00Z',
          },
        ],
        error: null,
      });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllUsers();
      expect(result).toHaveLength(2);
      expect(result[0]?.username).toBe('admin');
      expect(result[1]?.username).toBe('editor');
    });

    it('should return empty array on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'DB error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getAllUsers();
      expect(result).toEqual([]);
    });
  });

  describe('createUser', () => {
    it('should hash password and insert user', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createUser({
        username: 'newuser',
        password: 'plaintext123',
        email: 'new@example.com',
        role: 'admin',
        isActive: true,
        salt: null,
        passwordHash: null,
      });

      expect(result.id).toBe('mock-uuid-user');
      expect(result.username).toBe('newuser');
      expect(result.passwordHash).toBe('$2b$mock-hash-plaintext123');
      expect(result.salt).toBe('mock-salt-plaintext123');
      expect(chain.insert).toHaveBeenCalled();
    });

    it('should create user without password when not provided', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.createUser({
        username: 'nopass',
        password: '',
        email: null,
        role: 'admin',
        isActive: true,
        salt: null,
        passwordHash: null,
      });

      expect(result.passwordHash).toBeNull();
      expect(result.salt).toBeNull();
    });

    it('should throw when Supabase returns error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'Insert failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(
        storage.createUser({
          username: 'fail',
          password: 'p',
          email: null,
          role: 'admin',
          isActive: true,
          salt: null,
          passwordHash: null,
        }),
      ).rejects.toThrow();
    });
  });

  describe('updateUserPassword', () => {
    it('should return true on success', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.updateUserPassword('u-1', 'newpass');
      expect(result).toBe(true);
      expect(chain.update).toHaveBeenCalled();
    });

    it('should return false on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'update failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.updateUserPassword('u-1', 'newpass');
      expect(result).toBe(false);
    });
  });

  describe('deleteUser', () => {
    it('should return true on success', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.deleteUser('u-1');
      expect(result).toBe(true);
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith('id', 'u-1');
    });

    it('should throw on error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'delete failed' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      await expect(storage.deleteUser('u-1')).rejects.toThrow();
    });
  });
});
