// ============================================================================
// User Repository
// Database operations for users
// ============================================================================

import { getPool } from '../../infrastructure/database/connection.js';
import { logger } from '../../shared/logger.js';
// @ts-ignore
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

function generateUUID(): string {
  return crypto.randomUUID();
}

// User types
export interface User {
  id: string;
  username: string;
  email?: string;
  password?: string;
  role: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
  emailVerified: boolean;
  verificationToken?: string;
  hasPassword: boolean;
  avatarUrl?: string;
  provider?: string;
  providerId?: string;
  newsletterSubscribed: boolean;
}

export interface CreateUserDTO {
  username: string;
  email?: string;
  password?: string;
  role?: string;
  provider?: string;
  providerId?: string;
  avatarUrl?: string;
  newsletterSubscribed?: boolean;
  hasPassword?: boolean;
}

export interface UpdateUserDTO {
  username?: string;
  email?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
  lastLogin?: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
  emailVerified?: boolean;
  hasPassword?: boolean;
  avatarUrl?: string;
  newsletterSubscribed?: boolean;
}

// Find user by ID
export async function findById(id: string): Promise<User | null> {
  const pool = getPool();
  const { data } = await pool
    .from('users')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();
  return data as User | null;
}

// Find user by username
export async function findByUsername(username: string): Promise<User | null> {
  const pool = getPool();
  const { data } = await pool
    .from('users')
    .select('*')
    .eq('username', username)
    .is('deleted_at', null)
    .maybeSingle();
  return data as User | null;
}

// Find user by email
export async function findByEmail(email: string): Promise<User | null> {
  const pool = getPool();
  const { data } = await pool
    .from('users')
    .select('*')
    .eq('email', email)
    .is('deleted_at', null)
    .maybeSingle();
  return data as User | null;
}

// Find user by reset token
export async function findByResetToken(token: string): Promise<User | null> {
  const pool = getPool();
  const { data } = await pool
    .from('users')
    .select('*')
    .eq('reset_token', token)
    .gt('reset_token_expiry', new Date().toISOString())
    .is('deleted_at', null)
    .maybeSingle();
  return data as User | null;
}

// Create new user
export async function create(data: CreateUserDTO): Promise<User> {
  const pool = getPool();
  const id = generateUUID();

  await pool.from('users').insert({
    id,
    username: data.username,
    email: data.email || null,
    password: data.password || null,
    role: data.role || 'user',
    provider: data.provider || null,
    provider_id: data.providerId || null,
    avatar_url: data.avatarUrl || null,
    newsletter_subscribed: data.newsletterSubscribed || false,
    has_password: data.hasPassword ?? true,
    is_active: true,
  });

  return findById(id) as Promise<User>;
}

// Update user
export async function update(id: string, data: UpdateUserDTO): Promise<User | null> {
  const pool = getPool();
  const updateData: Record<string, unknown> = {};

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      const column = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      updateData[column] = value;
    }
  });

  if (Object.keys(updateData).length === 0) {
    return findById(id);
  }

  updateData['updated_at'] = new Date().toISOString();

  await pool.from('users').update(updateData).eq('id', id).is('deleted_at', null);

  return findById(id);
}

// Soft delete user
export async function softDelete(id: string): Promise<boolean> {
  const pool = getPool();
  const { error } = await pool
    .from('users')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

// Check if username exists
export async function usernameExists(username: string, excludeId?: string): Promise<boolean> {
  const pool = getPool();
  let query = pool
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('username', username)
    .is('deleted_at', null);
  if (excludeId) query = query.neq('id', excludeId);
  const { count } = await query;
  return (count || 0) > 0;
}

// Check if email exists
export async function emailExists(email: string, excludeId?: string): Promise<boolean> {
  const pool = getPool();
  let query = pool
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('email', email)
    .is('deleted_at', null);
  if (excludeId) query = query.neq('id', excludeId);
  const { count } = await query;
  return (count || 0) > 0;
}

// Find social account user
export async function findBySocialAccount(
  provider: string,
  providerId: string,
): Promise<User | null> {
  const pool = getPool();
  const { data } = await pool
    .from('social_accounts')
    .select('users(*)')
    .eq('provider', provider)
    .eq('provider_id', providerId)
    .is('users.deleted_at', null)
    .maybeSingle();

  if (!data) return null;
  return (data as any).users;
}

export const userRepository = {
  findById,
  findByUsername,
  findByEmail,
  findByResetToken,
  findBySocialAccount,
  create,
  update,
  softDelete,
  usernameExists,
  emailExists,
};

export default userRepository;
