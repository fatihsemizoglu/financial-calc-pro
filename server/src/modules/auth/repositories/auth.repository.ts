import { db } from '../../../database/drizzle/connection.js';

export class AuthRepository {
  async findUserById(id: number): Promise<any | null> {
    const { data } = await db.from('users').select('*').eq('id', id).single();
    return data || null;
  }

  async findUserByEmail(email: string): Promise<any | null> {
    const { data } = await db.from('users').select('*').eq('email', email).single();
    return data || null;
  }

  async findUserByUsername(username: string): Promise<any | null> {
    const { data } = await db.from('users').select('*').eq('username', username).single();
    return data || null;
  }

  async findUserByEmailOrUsername(email: string, username: string): Promise<any | null> {
    const { data } = await db
      .from('users')
      .select('*')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();
    return data || null;
  }

  async createUser(data: Record<string, any>): Promise<any> {
    const { data: result, error } = await db.from('users').insert(data).select('*').single();
    if (error) throw new Error('Failed to create user');
    return result;
  }

  async updateUser(id: number, data: Record<string, any>): Promise<any | null> {
    await db.from('users').update(data).eq('id', id);
    return this.findUserById(id);
  }

  async updatePassword(id: number, passwordHash: string, algorithm: string): Promise<any | null> {
    return this.updateUser(id, { password_hash: passwordHash, password_algorithm: algorithm });
  }

  async createRefreshToken(data: Record<string, any>): Promise<any> {
    const { data: result, error } = await db
      .from('refresh_tokens')
      .insert(data)
      .select('*')
      .single();
    if (error) throw new Error('Failed to create refresh token');
    return result;
  }

  async findRefreshToken(token: string): Promise<any | null> {
    const { data } = await db.from('refresh_tokens').select('*').eq('token', token).single();
    return data || null;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await db
      .from('refresh_tokens')
      .update({ revoked_at: new Date().toISOString() })
      .eq('token', token);
  }

  async revokeAllUserTokens(userId: number): Promise<void> {
    await db
      .from('refresh_tokens')
      .update({ revoked_at: new Date().toISOString() })
      .eq('user_id', userId);
  }

  async findPasswordResetToken(token: string): Promise<any | null> {
    const { data } = await db.from('password_reset_tokens').select('*').eq('token', token).single();
    return data || null;
  }

  async createPasswordResetToken(data: Record<string, any>): Promise<any> {
    const { data: result, error } = await db
      .from('password_reset_tokens')
      .insert(data)
      .select('*')
      .single();
    if (error) throw new Error('Failed to create password reset token');
    return result;
  }

  async markPasswordResetTokenUsed(token: string): Promise<void> {
    await db
      .from('password_reset_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('token', token);
  }

  async getActiveRefreshTokens(userId: number): Promise<any[]> {
    const { data } = await db
      .from('refresh_tokens')
      .select('*')
      .eq('user_id', userId)
      .is('revoked_at', null);
    return data || [];
  }
}

export const authRepository = new AuthRepository();
