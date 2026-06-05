import crypto from 'crypto';
import { db } from '../../../database/drizzle/connection.js';
import { authRepository } from '../../auth/repositories/auth.repository.js';
import { googleStrategy } from '../strategies/google.strategy.js';
import { githubStrategy } from '../strategies/github.strategy.js';
import { logger } from '../../../shared/utils/logger.js';
import type {
  SocialProfile,
  SocialAuthResult,
  SocialProvider,
  ConnectedAccounts,
} from '../types/social-auth.types.js';

export class SocialAuthService {
  async handleSocialLogin(provider: SocialProvider, code: string): Promise<SocialAuthResult> {
    let profile: SocialProfile;
    switch (provider) {
      case 'google':
        profile = await googleStrategy.verify(code);
        break;
      case 'github':
        profile = await githubStrategy.verify(code);
        break;
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }

    const { user, isNewUser } = await this.findOrCreateUser(profile);
    const authUser = this.mapToAuthUser(user);
    const tokens = await this.generateTokens(authUser);

    logger.info('Social login completed', { provider, userId: user.id, isNewUser });

    return {
      user: authUser,
      ...tokens,
      isNewUser,
    };
  }

  async findOrCreateUser(profile: SocialProfile): Promise<{ user: any; isNewUser: boolean }> {
    const existingUser = await authRepository.findUserByEmail(profile.email);

    if (existingUser) {
      if (existingUser.provider !== profile.provider || existingUser.provider_id !== profile.id) {
        await db
          .from('users')
          .update({
            provider: profile.provider,
            provider_id: profile.id,
            last_login_at: new Date().toISOString(),
          })
          .eq('id', existingUser.id);
        existingUser.provider = profile.provider;
        existingUser.provider_id = profile.id;
      }
      return { user: existingUser, isNewUser: false };
    }

    const user = await this.createSocialUser(profile);
    logger.info('New social user created', { email: profile.email, provider: profile.provider });
    return { user, isNewUser: true };
  }

  async createSocialUser(profile: SocialProfile): Promise<any> {
    const username = this.generateUniqueUsername(profile.email);
    const providerId = profile.id;

    const { data: user, error } = await db
      .from('users')
      .insert({
        email: profile.email,
        username,
        password_hash: crypto.randomBytes(32).toString('hex'),
        password_algorithm: 'bcrypt',
        role: 'user',
        provider: profile.provider,
        provider_id: providerId,
        is_active: true,
        email_verified: true,
      })
      .select('*')
      .single();

    if (error || !user) {
      throw new Error('Failed to create social user');
    }

    return user;
  }

  private generateUniqueUsername(email: string): string {
    const baseUsername =
      email
        ?.split('@')[0]
        ?.toLowerCase()
        .replace(/[^a-z0-9_]/g, '') || 'user';
    const randomSuffix = crypto.randomBytes(3).toString('hex').slice(0, 6);
    return `${baseUsername}_${randomSuffix}`;
  }

  private mapToAuthUser(user: any) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      provider: user.provider as SocialProvider,
      is_active: user.is_active,
      email_verified: user.email_verified,
    };
  }

  private async generateTokens(user: ReturnType<typeof this.mapToAuthUser>) {
    const { authService } = await import('../../auth/services/auth.service.js');
    const tokens = authService.generateTokenPair(user);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await authRepository.createRefreshToken({
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: expiresAt.toISOString(),
    });

    return tokens;
  }

  async getConnectedAccounts(userId: number): Promise<ConnectedAccounts> {
    const user = await authRepository.findUserById(userId);
    if (!user) throw new Error('User not found');

    const accounts: Record<string, any> = {};
    if (user.provider_id && (user.provider === 'google' || user.provider === 'github')) {
      accounts[user.provider] = {
        provider: user.provider as SocialProvider,
        provider_id: user.provider_id,
        linked_at: user.created_at,
      };
    }
    return accounts;
  }

  async disconnectSocialAccount(userId: number, provider: SocialProvider): Promise<void> {
    const user = await authRepository.findUserById(userId);
    if (!user) throw new Error('User not found');
    if (user.provider !== provider) throw new Error(`Account is not connected to ${provider}`);
    if (!user.password_hash || user.password_algorithm === null) {
      throw new Error('Cannot disconnect. Set a password first to use local authentication.');
    }

    await db.from('users').update({ provider: 'local', provider_id: null }).eq('id', userId);
    logger.info('Social account disconnected', { userId, provider });
  }
}

export const socialAuthService = new SocialAuthService();
