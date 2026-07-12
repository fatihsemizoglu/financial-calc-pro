import { describe, it, expect, vi } from 'vitest';

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { getSupabase } from '../../database';
import {
  generateSalt,
  hashPassword,
  verifyPassword,
  createSessionToken,
  createAccessToken,
  createRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../lib/auth';

const mockedGetSupabase = vi.mocked(getSupabase);

describe('auth.ts - core security functions', () => {
  describe('generateSalt', () => {
    it('should return hex string of given length', () => {
      const salt = generateSalt(16);
      expect(salt).toMatch(/^[a-f0-9]{32}$/);
    });

    it('should respect custom length', () => {
      const salt = generateSalt(8);
      expect(salt).toMatch(/^[a-f0-9]{16}$/);
    });

    it('should generate unique salts', () => {
      const s1 = generateSalt();
      const s2 = generateSalt();
      expect(s1).not.toBe(s2);
    });
  });

  describe('hashPassword', () => {
    it('should hash password with bcrypt', async () => {
      const result = await hashPassword('mypassword');
      expect(result.hash).toMatch(/^\$2[aby]\$/);
      expect(result.salt).toBeTruthy();
    });

    it('should produce different hashes for same password (unique salt)', async () => {
      const r1 = await hashPassword('samepass');
      const r2 = await hashPassword('samepass');
      expect(r1.hash).not.toBe(r2.hash);
    });

    it('should include PEPPER when env var is set', async () => {
      const originalPepper = process.env.PASSWORD_PEPPER;
      process.env.PASSWORD_PEPPER = 'test-pepper-12345';
      vi.resetModules();
      const fresh = await import('../../lib/auth?fresh=' + Date.now());
      const result = await fresh.hashPassword('mypassword');
      // Verify with the pepper returns true
      const verify = await fresh.verifyPassword('mypassword', result.hash);
      expect(verify.valid).toBe(true);
      process.env.PASSWORD_PEPPER = originalPepper;
    });
  });

  describe('verifyPassword', () => {
    it('should return valid: true for correct password', async () => {
      const { hash } = await hashPassword('correctpass');
      const result = await verifyPassword('correctpass', hash);
      expect(result.valid).toBe(true);
      expect(result.needsRehash).toBe(false);
    });

    it('should return valid: false for wrong password', async () => {
      const { hash } = await hashPassword('correctpass');
      const result = await verifyPassword('wrongpass', hash);
      expect(result.valid).toBe(false);
    });

    it('should mark non-bcrypt hash as needsRehash', async () => {
      const result = await verifyPassword('any', 'not-a-bcrypt-hash');
      expect(result.needsRehash).toBe(true);
      expect(result.valid).toBe(false);
    });

    it('should mark old bcrypt cost factor as needsRehash', async () => {
      // Create a hash with low cost factor
      const lowCostHash = '$2a$08$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ0123/4';
      const result = await verifyPassword('anypass', lowCostHash);
      expect(result.needsRehash).toBe(true);
    });

    it('should return safe defaults on error', async () => {
      const result = await verifyPassword('any', '$2a$invalid_hash');
      expect(result.valid).toBe(false);
      expect(result.needsRehash).toBe(false);
    });
  });

  describe('createSessionToken', () => {
    it('should return 128-char hex string', () => {
      const token = createSessionToken();
      expect(token).toMatch(/^[a-f0-9]{128}$/);
    });

    it('should generate unique tokens', () => {
      const t1 = createSessionToken();
      const t2 = createSessionToken();
      expect(t1).not.toBe(t2);
    });
  });

  describe('createAccessToken / verifyAccessToken', () => {
    it('should create and verify a valid token', () => {
      const token = createAccessToken('user-1', 'admin');
      const result = verifyAccessToken(token);
      expect(result).not.toBeNull();
      expect(result?.userId).toBe('user-1');
      expect(result?.role).toBe('admin');
    });

    it('should return null for invalid token', () => {
      const result = verifyAccessToken('invalid.token.here');
      expect(result).toBeNull();
    });

    it('should return null for empty token', () => {
      expect(verifyAccessToken('')).toBeNull();
    });

    it('should return null for non-string token', () => {
      expect(verifyAccessToken(null as any)).toBeNull();
      expect(verifyAccessToken(undefined as any)).toBeNull();
    });

    it('should return null for token signed with different secret', () => {
      const token = createAccessToken('user-1', 'admin');
      // Manipulate JWT to change signature
      const parts = token.split('.');
      const fakeToken = `${parts[0]}.${parts[1]}.fake-signature`;
      expect(verifyAccessToken(fakeToken)).toBeNull();
    });

    it('should reject refresh tokens (wrong type)', () => {
      const refreshToken = createRefreshToken('user-1', 'admin');
      expect(verifyAccessToken(refreshToken)).toBeNull();
    });

    it('should include userId and role in token', () => {
      const token = createAccessToken('user-42', 'editor');
      const result = verifyAccessToken(token);
      expect(result?.userId).toBe('user-42');
      expect(result?.role).toBe('editor');
    });
  });

  describe('createRefreshToken / verifyRefreshToken', () => {
    it('should create and verify a valid refresh token', async () => {
      // Mock supabase to skip DB write
      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          insert: vi.fn().mockResolvedValue({ data: null, error: null }),
        })),
      } as any);

      const token = await createRefreshToken('user-1');
      const result = await verifyRefreshToken(token);
      expect(result).not.toBeNull();
      expect(result).toBe('user-1');
    });

    it('should reject access tokens (wrong type)', async () => {
      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          insert: vi.fn().mockResolvedValue({ data: null, error: null }),
        })),
      } as any);

      const accessToken = createAccessToken('user-1', 'admin');
      const result = await verifyRefreshToken(accessToken);
      expect(result).toBeNull();
    });

    it('should return null for invalid token', async () => {
      expect(await verifyRefreshToken('invalid')).toBeNull();
    });

    it('should return null for empty token', async () => {
      expect(await verifyRefreshToken('')).toBeNull();
    });
  });
});
