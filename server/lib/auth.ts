import * as crypto from 'crypto';
import type { Request } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { getSupabase, runWithServiceRole } from '../database';
import type { User } from '@shared/schema';
import { logger } from './logger.js';
import { isTokenRevoked } from './tokenBlacklist.js';

const BCRYPT_ROUNDS = 12;
const PEPPER = process.env.PASSWORD_PEPPER || '';

if (process.env.NODE_ENV === 'production' && !process.env.PASSWORD_PEPPER) {
  throw new Error('PASSWORD_PEPPER is required in production');
}

// JWT_SECRET tip güvenliği: IIFE ile runtime kontrolü + tip daraltma
const JWT_SECRET: string = (() => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is required but was not provided');
  }
  return secret;
})();

if (JWT_SECRET.length < 32) {
  logger.warn('JWT_SECRET should be at least 32 characters long for better security');
}

if (JWT_SECRET === 'your-secret-key' || JWT_SECRET === 'secret') {
  logger.warn('CRITICAL: Using default JWT secret. Please change it immediately!');
}

export interface HashResult {
  hash: string;
  salt: string;
}

export interface VerifyResult {
  valid: boolean;
  needsRehash: boolean;
}

export function generateSalt(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

export async function hashPassword(password: string): Promise<HashResult> {
  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  const combined = password + PEPPER;
  const hash = await bcrypt.hash(combined, salt);

  return {
    hash,
    salt,
  };
}

export async function verifyPassword(password: string, hash: string): Promise<VerifyResult> {
  try {
    let valid = false;
    let needsRehash = false;

    if (hash.startsWith('$2')) {
      // Bcrypt hash - try with PEPPER first, then without
      const combined = password + PEPPER;
      valid = await bcrypt.compare(combined, hash);

      // If PEPPER is set but hash was created without it, try without PEPPER
      if (!valid && PEPPER) {
        valid = await bcrypt.compare(password, hash);
      }

      const parts = hash.split('$');
      const costFactor = parts.length >= 3 ? parseInt(parts[2] || '12') : 12;
      needsRehash = costFactor < BCRYPT_ROUNDS;
    } else {
      // Non-bcrypt hash - cannot verify, needs rehash
      needsRehash = true;
    }

    return { valid, needsRehash };
  } catch {
    return { valid: false, needsRehash: false };
  }
}

export function createSessionToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

export interface TokenPayload extends JwtPayload {
  userId: string;
  role: string;
  type: 'access' | 'refresh';
}

/**
 * JWT algorithm is pinned to HS256 to prevent algorithm confusion
 * attacks (e.g. "none" algorithm or RS→HS key confusion).
 */
const JWT_ALGORITHM = 'HS256';

export function createAccessToken(userId: string, role: string): string {
  const payload: TokenPayload = {
    userId,
    role,
    type: 'access',
  };

  return jwt.sign(payload, JWT_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: '15m',
    issuer: 'financialcalcpro',
    audience: 'financialcalcpro-users',
    jwtid: crypto.randomBytes(16).toString('hex'),
  });
}

/**
 * Verify an access token.
 *
 * - Pins the expected algorithm to HS256 (rejects tokens signed with
 *   any other algorithm, including "none").
 * - Checks the token blacklist so that revoked (logged-out) tokens
 *   are rejected immediately.
 */
export async function verifyAccessToken(
  token: string,
): Promise<{ userId: string; role: string; jti?: string } | null> {
  try {
    if (!token || typeof token !== 'string') {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: [JWT_ALGORITHM],
      issuer: 'financialcalcpro',
      audience: 'financialcalcpro-users',
    }) as TokenPayload;

    if (decoded.type !== 'access') {
      return null;
    }

    // Blacklist check: reject revoked tokens
    if (decoded.jti) {
      const revoked = await isTokenRevoked(decoded.jti);
      if (revoked) {
        logger.warn(`[Auth] Rejected revoked token jti=${decoded.jti}`);
        return null;
      }
    }

    return {
      userId: decoded.userId,
      role: decoded.role,
      jti: decoded.jti,
    };
  } catch (error) {
    logger.warn('JWT verification error:', error);
    return null;
  }
}

/**
 * Synchronous variant that does NOT check the blacklist.
 * Prefer `verifyAccessToken` (async) for full revocation support.
 * Kept for backward compatibility with code paths that cannot await.
 */
export function verifyAccessTokenSync(token: string): { userId: string; role: string } | null {
  try {
    if (!token || typeof token !== 'string') {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: [JWT_ALGORITHM],
      issuer: 'financialcalcpro',
      audience: 'financialcalcpro-users',
    }) as TokenPayload;

    if (decoded.type !== 'access') {
      return null;
    }

    return {
      userId: decoded.userId,
      role: decoded.role,
    };
  } catch (error) {
    logger.warn('JWT verification error (sync):', error);
    return null;
  }
}

/**
 * Decode a token's payload without verification (for extracting jti/exp
 * during logout so we can blacklist it). Returns null if malformed.
 */
export function decodeTokenPayload(token: string): TokenPayload | null {
  try {
    return jwt.decode(token) as TokenPayload | null;
  } catch {
    return null;
  }
}

export async function createRefreshToken(userId: string, req?: Request): Promise<string> {
  const payload: TokenPayload = {
    userId,
    role: '',
    type: 'refresh',
  };

  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d',
    issuer: 'financialcalcpro',
    audience: 'financialcalcpro-users',
    jwtid: crypto.randomBytes(16).toString('hex'),
  });

  // Store token HASH in DB for revocation tracking (never store plaintext)
  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await runWithServiceRole(async () => {
      const sb = getSupabase();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await sb.from('refresh_tokens').insert({
        id: crypto.randomUUID(),
        userId,
        tokenHash,
        expiresAt,
        userAgent: req?.headers?.['user-agent'] || null,
        ipAddress: req?.ip || null,
      });
    });
  } catch (e) {
    logger.error('Failed to store refresh token hash:', e);
  }

  return token;
}

export async function verifyRefreshToken(token: string): Promise<string | null> {
  try {
    if (!token || typeof token !== 'string') {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'financialcalcpro',
      audience: 'financialcalcpro-users',
    }) as TokenPayload;

    if (decoded.type !== 'refresh') {
      return null;
    }

    return decoded.userId;
  } catch (error) {
    logger.warn('Refresh token verification error:', error);
    return null;
  }
}

export function generateSecurePassword(length: number = 16): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const allChars = uppercase + lowercase + numbers + symbols;
  const password: string[] = [];

  const upIdx = crypto.randomInt(uppercase.length);
  const lowIdx = crypto.randomInt(lowercase.length);
  const numIdx = crypto.randomInt(numbers.length);
  const symIdx = crypto.randomInt(symbols.length);
  password.push(uppercase.charAt(upIdx));
  password.push(lowercase.charAt(lowIdx));
  password.push(numbers.charAt(numIdx));
  password.push(symbols.charAt(symIdx));

  for (let i = 4; i < length; i++) {
    const idx = crypto.randomInt(allChars.length);
    password.push(allChars.charAt(idx));
  }

  for (let i = password.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    const temp = password[i]!;
    password[i] = password[j]!;
    password[j] = temp;
  }

  return password.join('');
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  score: number;
  errors: string[];
} {
  const errors: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else errors.push('En az 8 karakter olmalı');

  if (password.length >= 12) score++;

  if (/[a-z]/.test(password)) score++;
  else errors.push('En az bir küçük harf içermeli');

  if (/[A-Z]/.test(password)) score++;
  else errors.push('En az bir büyük harf içermeli');

  if (/[0-9]/.test(password)) score++;
  else errors.push('En az bir rakam içermeli');

  if (/[^a-zA-Z0-9]/.test(password)) score++;
  else errors.push('En özel karakter içermeli');

  const commonPatterns = ['123456', 'password', 'qwerty', 'admin', 'letmein'];

  for (const pattern of commonPatterns) {
    if (password.toLowerCase().includes(pattern)) {
      score = Math.max(0, score - 2);
      errors.push('Çok yaygın bir şifre deseni içeriyor');
      break;
    }
  }

  return {
    valid: score >= 4,
    score: Math.min(5, score),
    errors,
  };
}

export async function authenticateUser(username: string, password: string): Promise<User | null> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();

    try {
      const { data, error } = await sb.from('users').select('*').eq('username', username).single();

      if (error || !data) return null;

      const user = parseUserRow(data);

      if (user.isActive !== undefined && !user.isActive) return null;

      if (!data.password_hash) {
        logger.error('User account not properly configured (missing password hash)', { username });
        return null;
      }

      const { valid } = await verifyPassword(password, data.password_hash);
      if (!valid) return null;

      await updateUserLastLogin(user.id);

      return user;
    } catch (error) {
      logger.error('Authentication error:', error);
      return null;
    }
  });
}

/**
 * Get a user by username including password hash.
 * Must only be used inside login flows wrapped in service-role context.
 */
export async function getUserByUsernameWithPassword(username: string): Promise<User | null> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { data, error } = await sb.from('users').select('*').eq('username', username).single();
    if (error || !data) return null;
    return parseUserRow(data);
  });
}

export async function getUserById(id: string): Promise<User | null> {
  const sb = getSupabase();

  try {
    const { data, error } = await sb.from('users').select('*').eq('id', id).single();

    if (error || !data) return null;
    return parseUserRow(data);
  } catch (error) {
    logger.error('Get user error:', error);
    return null;
  }
}

export async function updateUserPassword(id: string, passwordHash: string): Promise<boolean> {
  const sb = getSupabase();

  try {
    const { error } = await sb.from('users').update({ password_hash: passwordHash }).eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    logger.error('Update password error:', error);
    return false;
  }
}

export async function updateUserLastLogin(id: string): Promise<boolean> {
  const sb = getSupabase();

  try {
    const { error } = await sb
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    logger.error('Update last login error:', error);
    return false;
  }
}

export async function updateUser(
  id: string,
  updates: Partial<Pick<User, 'password' | 'email' | 'role' | 'isActive'>>,
): Promise<User | null> {
  const sb = getSupabase();

  try {
    const updatePayload: Record<string, any> = {};

    if (updates.password !== undefined && updates.password.trim() !== '') {
      const { hash } = await hashPassword(updates.password);
      updatePayload.password_hash = hash;
    }
    if (updates.email !== undefined) updatePayload.email = updates.email;
    if (updates.role !== undefined) updatePayload.role = updates.role;
    if (updates.isActive !== undefined) updatePayload.is_active = updates.isActive;

    if (Object.keys(updatePayload).length === 0) return getUserById(id);

    const { error } = await sb.from('users').update(updatePayload).eq('id', id);
    if (error) throw error;

    return await getUserById(id);
  } catch (error) {
    logger.error('Update user error:', error);
    return null;
  }
}

function parseUserRow(row: any): User {
  return {
    id: row.id,
    username: row.username,
    password: row.password || '',
    email: row.email || null,
    role: row.role || 'user',
    permissions: row.permissions || null,
    isActive: row.is_active !== undefined ? !!row.is_active : true,
    salt: row.salt || null,
    passwordHash: row.password_hash || null,
    lastLogin: row.last_login ? new Date(row.last_login) : null,
    createdAt: new Date(row.created_at),
    updatedAt: row.updated_at ? new Date(row.updated_at) : null,
    resetToken: row.reset_token || null,
    resetTokenExpiry: row.reset_token_expiry ? new Date(row.reset_token_expiry) : null,
    emailVerified: !!row.email_verified,
    verificationToken: row.verification_token || null,
  };
}
