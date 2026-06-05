import { describe, it, expect, beforeAll, vi } from 'vitest';
import * as assert from 'node:assert';

// Mock database to prevent Supabase connection error during import
vi.mock('../database', () => ({
  getSupabase: vi.fn(),
}));

import { hashPassword, verifyPassword } from '../lib/auth';

beforeAll(() => {
  process.env.PASSWORD_PEPPER = 'test-pepper';
  process.env.JWT_SECRET = 'test-jwt-secret-for-testing';
});

describe('auth (legacy)', () => {
  it('hashPassword should generate a salt and hash', async () => {
    const password = 'mySecurePassword123';
    const { salt, hash } = await hashPassword(password);

    assert.ok(salt, 'Salt should be generated');
    assert.ok(hash, 'Hash should be generated');
    assert.strictEqual(typeof salt, 'string', 'Salt should be a string');
    assert.strictEqual(typeof hash, 'string', 'Hash should be a string');
    assert.ok(salt.length > 10, 'Salt should have sufficient length');
    assert.ok(hash.length > 50, 'Hash should have sufficient length');
  });

  it('hashPassword should generate bcrypt hashes', async () => {
    const { hash } = await hashPassword('testPassword');
    assert.ok(hash.startsWith('$2'), 'Should generate bcrypt hash');
  });

  it('verifyPassword should return true for a correct password', async () => {
    const password = 'mySecurePassword123';
    const { hash } = await hashPassword(password);
    const result = await verifyPassword(password, hash);

    assert.strictEqual(result.valid, true, 'Password should be valid');
  });

  it('verifyPassword should return false for an incorrect password', async () => {
    const { hash } = await hashPassword('mySecurePassword123');
    const result = await verifyPassword('wrongPassword', hash);

    assert.strictEqual(result.valid, false, 'Password should be invalid for wrong password');
  });

  it('verifyPassword should return false for non-bcrypt hash', async () => {
    const result = await verifyPassword('password', 'invalid-hash');
    assert.strictEqual(result.valid, false, 'Should return false for invalid hash format');
    assert.strictEqual(result.needsRehash, true, 'Should need rehash for non-bcrypt hash');
  });

  it('verifyPassword should return needsRehash boolean', async () => {
    const { hash } = await hashPassword('testPassword');
    const result = await verifyPassword('testPassword', hash);

    assert.strictEqual(typeof result.needsRehash, 'boolean', 'needsRehash should be boolean');
  });

  it('hashPassword should generate unique hashes each time', async () => {
    const result1 = await hashPassword('samePassword');
    const result2 = await hashPassword('samePassword');

    assert.notStrictEqual(result1.hash, result2.hash, 'Hashes should be different');
    assert.notStrictEqual(result1.salt, result2.salt, 'Salts should be different');
  });
});
