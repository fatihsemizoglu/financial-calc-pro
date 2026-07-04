import crypto from 'crypto';
import { getSupabase } from '../database';
import type { User, InsertUser } from '@shared/schema';
import type { IUserStorage } from './types';
import { hashPassword } from '../lib/auth';

// Supabase column lists to avoid leaking sensitive fields in API responses
const USER_SAFE_COLUMNS =
  'id, username, email, role, is_active, last_login, created_at, updated_at, email_verified';
const USER_FULL_COLUMNS = `${USER_SAFE_COLUMNS}, password_hash, salt, reset_token, reset_token_expiry, verification_token`;

export class UserStorage implements IUserStorage {
  async getUser(id: string): Promise<User | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb.from('users').select(USER_SAFE_COLUMNS).eq('id', id).single();
    if (error || !data) return undefined;
    return this.parseUserRow(data) as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('users')
      .select(USER_FULL_COLUMNS)
      .eq('username', username)
      .single();
    if (error || !data) return undefined;
    return this.parseUserRow(data) as User;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    let passwordHash: string | null = null;
    let salt: string | null = null;
    if (insertUser.password) {
      const hashed = await hashPassword(insertUser.password);
      passwordHash = hashed.hash;
      salt = hashed.salt;
    }

    const { error } = await sb.from('users').insert({
      id,
      username: insertUser.username,
      password: '',
      salt,
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    });

    if (error) throw error;

    return {
      id,
      username: insertUser.username,
      password: '',
      email: insertUser.email || null,
      role: insertUser.role || 'admin',
      isActive: true,
      salt,
      passwordHash,
      lastLogin: null,
      createdAt: new Date(),
    } as unknown as User;
  }

  async updateUserPassword(id: string, password: string): Promise<boolean> {
    try {
      const sb = getSupabase();
      const { hash, salt } = await hashPassword(password);

      const { error } = await sb.from('users').update({ password_hash: hash, salt }).eq('id', id);

      if (error) {
        console.error('[UserStorage] Error updating password:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[UserStorage] Unexpected error updating password:', err);
      return false;
    }
  }

  async getAllUsers(): Promise<User[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('users')
      .select(USER_SAFE_COLUMNS)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseUserRow(row)) as User[];
  }

  async getUserById(id: string): Promise<User | null> {
    const sb = getSupabase();
    const { data, error } = await sb.from('users').select(USER_SAFE_COLUMNS).eq('id', id).single();
    if (error || !data) return null;
    return this.parseUserRow(data) as User;
  }

  private parseUserRow(row: Record<string, unknown>): Partial<User> {
    return {
      id: row['id'] as string,
      username: row['username'] as string,
      password: (row['password'] as string) || '',
      email: (row['email'] as string) || null,
      role: (row['role'] as string) || 'admin',
      isActive: row['is_active'] !== undefined ? !!row['is_active'] : true,
      salt: (row['salt'] as string) || null,
      passwordHash: (row['password_hash'] as string) || null,
      lastLogin: row['last_login'] ? new Date(row['last_login'] as string) : null,
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
      updatedAt: row['updated_at'] ? new Date(row['updated_at'] as string) : null,
      resetToken: (row['reset_token'] as string) || null,
      resetTokenExpiry: row['reset_token_expiry']
        ? new Date(row['reset_token_expiry'] as string)
        : null,
      emailVerified: row['email_verified'] !== undefined ? !!row['email_verified'] : false,
      verificationToken: (row['verification_token'] as string) || null,
    };
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | null> {
    const sb = getSupabase();
    const updatePayload: Record<string, unknown> = {};

    if (data.username !== undefined) updatePayload.username = data.username;
    if (data.password !== undefined && data.password.trim() !== '') {
      const { hash, salt } = await hashPassword(data.password);
      updatePayload.password_hash = hash;
      updatePayload.salt = salt;
    }

    if (Object.keys(updatePayload).length === 0) return this.getUserById(id);

    const { error } = await sb.from('users').update(updatePayload).eq('id', id);
    if (error) throw error;

    return this.getUserById(id);
  }

  async deleteUser(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb.from('users').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  async updateUserLastLogin(id: string): Promise<void> {
    const sb = getSupabase();
    await sb.from('users').update({ last_login: new Date().toISOString() }).eq('id', id);
  }
}
