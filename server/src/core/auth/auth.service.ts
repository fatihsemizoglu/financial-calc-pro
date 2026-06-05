// ============================================================================
// Authentication Service
// JWT Token generation, validation, and password hashing
// ============================================================================

import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { config } from '../../config/index.js';
import { logger } from '../../shared/logger.js';

// Generate UUID v4
function generateUUID(): string {
  return crypto.randomUUID();
}

// Types
export interface TokenPayload {
  userId: string;
  username: string;
  email?: string;
  role: string;
}

export interface DecodedToken extends TokenPayload {
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

// Generate JWT Access Token
export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(
    {
      userId: payload.userId,
      username: payload.username,
      email: payload.email,
      role: payload.role,
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.accessTokenExpiry,
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      jwtid: generateUUID(),
    },
  );
}

// Generate JWT Refresh Token
export function generateRefreshToken(
  payload: TokenPayload,
  userAgent?: string,
  ipAddress?: string,
): string {
  return jwt.sign(
    {
      userId: payload.userId,
      type: 'refresh',
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.refreshTokenExpiry,
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      jwtid: generateUUID(),
    },
  );
}

// Generate both tokens
export function generateTokens(
  payload: TokenPayload,
  userAgent?: string,
  ipAddress?: string,
): AuthResult {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload, userAgent, ipAddress);

  // Calculate expiresIn in seconds
  const expiresIn = parseTimeString(config.jwt.accessTokenExpiry);

  return {
    accessToken,
    refreshToken,
    expiresIn,
    tokenType: 'Bearer',
  };
}

// Verify JWT Token
export function verifyToken(token: string): DecodedToken {
  try {
    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
    }) as DecodedToken;
    return decoded;
  } catch (error) {
    logger.error('Token verification failed', { error });
    throw new Error('Invalid or expired token');
  }
}

// Verify Refresh Token
export function verifyRefreshToken(token: string): { userId: string } {
  try {
    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
    }) as { userId: string; type: string; iat: number; exp: number };

    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    return { userId: decoded.userId };
  } catch (error) {
    logger.error('Refresh token verification failed', { error });
    throw new Error('Invalid or expired refresh token');
  }
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = config.password.saltRounds;
  return bcrypt.hash(password, saltRounds);
}

// Compare password
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Generate password reset token
export function generateResetToken(): string {
  return generateUUID() + '-' + generateUUID();
}

// Parse time string to seconds
function parseTimeString(timeStr: string): number {
  const unit = timeStr.slice(-1);
  const value = parseInt(timeStr.slice(0, -1), 10);

  switch (unit) {
    case 's':
      return value;
    case 'm':
      return value * 60;
    case 'h':
      return value * 3600;
    case 'd':
      return value * 86400;
    default:
      return 900; // 15 minutes default
  }
}

export default {
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  verifyToken,
  verifyRefreshToken,
  hashPassword,
  comparePassword,
  generateResetToken,
};
