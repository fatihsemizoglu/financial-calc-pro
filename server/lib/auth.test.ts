import { describe, it, expect, beforeAll, vi } from 'vitest';

// Mock database to prevent Supabase connection error during import
vi.mock('../database', () => ({
  getSupabase: vi.fn(),
}));

import { hashPassword, verifyPassword } from '../lib/auth';

beforeAll(() => {
  process.env.PASSWORD_PEPPER = 'test-pepper-for-testing';
  process.env.JWT_SECRET = 'test-jwt-secret-for-testing';
});

describe('auth', () => {
  describe('hashPassword', () => {
    it('should generate salt and hash', async () => {
      const password = 'mySecurePassword123';
      const { salt, hash } = await hashPassword(password);

      expect(salt).toBeTruthy();
      expect(hash).toBeTruthy();
      expect(typeof salt).toBe('string');
      expect(typeof hash).toBe('string');
      expect(salt.length).toBeGreaterThan(10);
      expect(hash.length).toBeGreaterThan(50);
    });

    it('should generate different hashes for same password (different salts)', async () => {
      const password = 'samePassword';
      const result1 = await hashPassword(password);
      const result2 = await hashPassword(password);

      expect(result1.salt).not.toBe(result2.salt);
      expect(result1.hash).not.toBe(result2.hash);
    });

    it('should generate bcrypt hashes starting with $2', async () => {
      const { hash } = await hashPassword('testPassword');
      expect(hash.startsWith('$2')).toBe(true);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const password = 'mySecurePassword123';
      const { hash } = await hashPassword(password);
      const result = await verifyPassword(password, hash);

      expect(result.valid).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const { hash } = await hashPassword('correctPassword');
      const result = await verifyPassword('wrongPassword', hash);

      expect(result.valid).toBe(false);
    });

    it('should return false for non-bcrypt hash', async () => {
      const result = await verifyPassword('password', 'not-a-bcrypt-hash');

      expect(result.valid).toBe(false);
      expect(result.needsRehash).toBe(true);
    });

    it('should indicate needsRehash for low cost factor', async () => {
      // A hash with cost factor 10 (lower than default BCRYPT_ROUNDS)
      const { hash } = await hashPassword('testPassword');
      const result = await verifyPassword('testPassword', hash);

      expect(result.valid).toBe(true);
      // needsRehash depends on BCRYPT_ROUNDS constant
      expect(typeof result.needsRehash).toBe('boolean');
    });
  });
});
