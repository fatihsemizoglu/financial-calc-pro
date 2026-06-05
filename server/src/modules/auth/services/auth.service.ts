import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { db } from '../../../database/drizzle/connection.js';
import config from '../../../config/index.js';
import { authRepository } from '../repositories/auth.repository.js';
import { mailService } from '../../mail/services/mail.service.js';
import { logger } from '../../../shared/utils/logger.js';
import type {
  LoginParams,
  RegisterParams,
  RefreshParams,
  TokenPair,
  AuthUser,
  AuthResponse,
  RefreshResponse,
  ScryptHash,
} from '../types/auth.types.js';
import { UserRole } from '../../../database/drizzle/schema/index.js';

export class AuthService {
  private readonly BCRYPT_ROUNDS = config.BCRYPT_ROUNDS;

  /**
   * Generate access token
   */
  generateAccessToken(user: AuthUser): string {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      type: 'access' as const,
    };
    return jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: config.JWT_ACCESS_EXPIRY,
    });
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(userId: number): string {
    const payload = {
      sub: userId,
      type: 'refresh' as const,
    };
    return jwt.sign(payload, config.JWT_REFRESH_SECRET, {
      expiresIn: config.JWT_REFRESH_EXPIRY,
    });
  }

  /**
   * Generate token pair
   */
  generateTokenPair(user: AuthUser): TokenPair {
    return {
      accessToken: this.generateAccessToken(user),
      refreshToken: this.generateRefreshToken(user.id),
    };
  }

  /**
   * Hash password with bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.BCRYPT_ROUNDS);
  }

  /**
   * Validate password with bcrypt
   */
  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Parse scrypt hash (legacy format)
   */
  parseScryptHash(hash: string): ScryptHash | null {
    try {
      // Scrypt hash format: $salt$hash
      const parts = hash.split('$');
      if (parts.length === 3 && parts[0] === '' && parts[1] && parts[2]) {
        return {
          salt: parts[1],
          hash: parts[2],
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Validate password with scrypt (legacy)
   * Uses PBKDF2 with SHA512 for backward compatibility
   */
  async validatePasswordScrypt(password: string, hash: string): Promise<boolean> {
    const parsed = this.parseScryptHash(hash);
    if (!parsed) {
      return false;
    }

    const derivedKey = crypto.pbkdf2Sync(password, parsed.salt, 64, 64, 'sha512').toString('hex');
    return derivedKey === parsed.hash;
  }

  /**
   * Validate password with automatic migration from scrypt to bcrypt
   */
  async validatePasswordWithMigration(
    password: string,
    hash: string,
    algorithm: string,
    userId: number,
  ): Promise<boolean> {
    // If already bcrypt, validate directly
    if (algorithm === 'bcrypt') {
      return this.validatePassword(password, hash);
    }

    // If scrypt, validate and migrate
    if (algorithm === 'scrypt') {
      const isValid = await this.validatePasswordScrypt(password, hash);
      if (isValid) {
        // Migrate to bcrypt
        const newHash = await this.hashPassword(password);
        await authRepository.updatePassword(userId, newHash, 'bcrypt');
        return true;
      }
      return false;
    }

    return false;
  }

  /**
   * Login user
   */
  async login(params: LoginParams): Promise<AuthResponse> {
    const { username, password } = params;

    // Find user by username
    const user = await authRepository.findUserByUsername(username);
    if (!user) {
      throw new Error('Invalid username or password');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new Error('Account is deactivated');
    }

    // Validate password
    const isValid = await this.validatePasswordWithMigration(
      password,
      user.password_hash,
      user.password_algorithm,
      user.id,
    );

    if (!isValid) {
      throw new Error('Invalid username or password');
    }

    // Update last login
    await authRepository.updateUser(user.id, { last_login_at: new Date() });

    // Generate tokens
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      provider: user.provider,
      is_active: user.is_active,
      email_verified: user.email_verified,
    };

    const tokens = this.generateTokenPair(authUser);

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await authRepository.createRefreshToken({
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: expiresAt,
    });

    return {
      user: authUser,
      ...tokens,
    };
  }

  /**
   * Register new user
   */
  async register(params: RegisterParams): Promise<AuthResponse> {
    const { email, username, password } = params;

    // Check if email exists
    const existingEmail = await authRepository.findUserByEmail(email);
    if (existingEmail) {
      throw new Error('Email already registered');
    }

    // Check if username exists
    const existingUsername = await authRepository.findUserByUsername(username);
    if (existingUsername) {
      throw new Error('Username already taken');
    }

    // Hash password
    const passwordHash = await this.hashPassword(password);

    // Create user
    const user = await authRepository.createUser({
      email,
      username,
      password_hash: passwordHash,
      password_algorithm: 'bcrypt',
      role: UserRole.USER,
      provider: 'local',
      is_active: true,
      email_verified: false,
    });

    // Generate tokens
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      provider: user.provider,
      is_active: user.is_active,
      email_verified: user.email_verified,
    };

    const tokens = this.generateTokenPair(authUser);

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await authRepository.createRefreshToken({
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: expiresAt,
    });

    // Send welcome email (async - don't wait)
    this.sendWelcomeEmailAsync(user).catch((err) =>
      logger.error('Failed to send welcome email', { userId: user.id, error: err }),
    );

    return {
      user: authUser,
      ...tokens,
    };
  }

  /**
   * Send welcome email asynchronously
   */
  private async sendWelcomeEmailAsync(
    user: Awaited<ReturnType<typeof authRepository.createUser>>,
  ): Promise<void> {
    await mailService.sendWelcomeEmail({
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.username,
    });
    logger.info('Welcome email sent', { userId: user.id });
  }

  /**
   * Forgot password - send password reset email
   */
  async forgotPassword(email: string): Promise<void> {
    // Find user by email
    const user = await authRepository.findUserByEmail(email);

    // Security: don't reveal if user exists
    if (!user) {
      logger.info('Password reset requested for non-existent email', { email });
      return;
    }

    // Create reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15); // 15 minutes expiry

    await authRepository.createPasswordResetToken({
      user_id: user.id,
      token: hashedToken,
      expires_at: expiresAt,
      used_at: null,
    });

    // Send password reset email (async - don't wait)
    this.sendPasswordResetEmailAsync(user, resetToken).catch((err) =>
      logger.error('Failed to send password reset email', { userId: user.id, error: err }),
    );
  }

  /**
   * Send password reset email asynchronously
   */
  private async sendPasswordResetEmailAsync(
    user: Awaited<ReturnType<typeof authRepository.findUserByEmail>>,
    resetToken: string,
  ): Promise<void> {
    await mailService.sendPasswordResetEmail(
      {
        id: user!.id,
        email: user!.email,
        username: user!.username,
        firstName: user!.username,
      },
      resetToken,
    );
    logger.info('Password reset email sent', { userId: user!.id });
  }

  /**
   * Reset password with valid token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Hash the token to match stored format
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Find reset token
    const resetToken = await authRepository.findPasswordResetToken(hashedToken);

    if (!resetToken || resetToken.expires_at < new Date()) {
      throw new Error('Invalid or expired token');
    }

    if (resetToken.used_at) {
      throw new Error('Token already used');
    }

    // Hash new password and update
    const newPasswordHash = await this.hashPassword(newPassword);
    await authRepository.updatePassword(resetToken.user_id, newPasswordHash, 'bcrypt');

    // Mark token as used
    await authRepository.markPasswordResetTokenUsed(hashedToken);

    // Get user and send password changed notification
    const user = await authRepository.findUserById(resetToken.user_id);
    if (user) {
      this.sendPasswordChangedNotificationAsync(user).catch((err) =>
        logger.error('Failed to send password changed notification', {
          userId: user.id,
          error: err,
        }),
      );
    }

    // Revoke all user refresh tokens for security
    await authRepository.revokeAllUserTokens(resetToken.user_id);

    logger.info('Password reset completed', { userId: resetToken.user_id });
  }

  /**
   * Send password changed notification asynchronously
   */
  private async sendPasswordChangedNotificationAsync(
    user: Awaited<ReturnType<typeof authRepository.findUserById>>,
  ): Promise<void> {
    await mailService.sendPasswordChangedEmail({
      id: user!.id,
      email: user!.email,
      username: user!.username,
      firstName: user!.username,
    });
    logger.info('Password changed notification sent', { userId: user!.id });
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    // Get user
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Validate current password
    const isValid = await this.validatePasswordWithMigration(
      currentPassword,
      user.password_hash,
      user.password_algorithm,
      user.id,
    );

    if (!isValid) {
      throw new Error('Invalid current password');
    }

    // Hash new password and update
    const newPasswordHash = await this.hashPassword(newPassword);
    await authRepository.updatePassword(userId, newPasswordHash, 'bcrypt');

    // Send password changed notification
    this.sendPasswordChangedNotificationAsync(user).catch((err) =>
      logger.error('Failed to send password changed notification', { userId: user.id, error: err }),
    );

    // Revoke all refresh tokens for security
    await authRepository.revokeAllUserTokens(userId);

    logger.info('Password changed successfully', { userId });
  }

  /**
   * Refresh access token
   */
  async refresh(params: RefreshParams): Promise<RefreshResponse> {
    const { refreshToken: token } = params;

    // Verify refresh token
    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, config.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      throw new Error('Invalid refresh token');
    }

    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    // Find refresh token in database
    const storedToken = await authRepository.findRefreshToken(token);
    if (!storedToken) {
      throw new Error('Refresh token not found');
    }

    // Check if token is revoked
    if (storedToken.revoked_at) {
      throw new Error('Refresh token revoked');
    }

    // Check if token is expired
    if (new Date(storedToken.expires_at) < new Date()) {
      throw new Error('Refresh token expired');
    }

    // Get user
    const user = await authRepository.findUserById(Number(decoded.sub));
    if (!user || !user.is_active) {
      throw new Error('User not found or inactive');
    }

    // Revoke old refresh token
    await authRepository.revokeRefreshToken(token);

    // Generate new tokens
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      provider: user.provider,
      is_active: user.is_active,
      email_verified: user.email_verified,
    };

    const tokens = this.generateTokenPair(authUser);

    // Store new refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await authRepository.createRefreshToken({
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: expiresAt,
    });

    return tokens;
  }

  /**
   * Logout user
   */
  async logout(userId: number, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      // Revoke specific refresh token
      await authRepository.revokeRefreshToken(refreshToken);
    } else {
      // Revoke all user refresh tokens
      await authRepository.revokeAllUserTokens(userId);
    }
  }

  /**
   * Get user from access token
   */
  async getUserFromToken(token: string): Promise<AuthUser | null> {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as jwt.JwtPayload;

      if (decoded.type !== 'access') {
        return null;
      }

      const user = await authRepository.findUserById(Number(decoded.sub));
      if (!user || !user.is_active) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        provider: user.provider,
        is_active: user.is_active,
        email_verified: user.email_verified,
      };
    } catch {
      return null;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: number): Promise<AuthUser | null> {
    const user = await authRepository.findUserById(userId);
    if (!user || !user.is_active) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      provider: user.provider,
      is_active: user.is_active,
      email_verified: user.email_verified,
    };
  }
}

export const authService = new AuthService();
