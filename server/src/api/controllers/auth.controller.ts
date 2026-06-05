// ============================================================================
// Authentication Controller
// Login, register, logout, password reset, and OAuth handlers
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { 
  generateTokens, 
  hashPassword, 
  comparePassword, 
  generateResetToken,
  verifyRefreshToken,
  TokenPayload 
} from '../../core/auth/auth.service.js';
import { userRepository, User } from '../../core/user/user.repository.js';
import { mailService } from '../../infrastructure/mail/mail.service.js';
import { notificationService, NotificationType } from '../../core/notification/notification.service.js';
import { logger } from '../../shared/logger.js';
import { config } from '../../config/index.js';
import { getPool } from '../../infrastructure/database/connection.js';
import crypto from 'crypto';

function generateUUID(): string {
  return crypto.randomUUID();
}

// Validation schemas
export const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email().optional(),
  password: z.string().min(8).max(100),
  newsletterSubscribed: z.boolean().optional(),
});

export const resetPasswordRequestSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(100),
});

// Login
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, password } = loginSchema.parse(req.body);
    
    // Find user
    let user: User | null = await userRepository.findByUsername(username);
    if (!user) {
      user = await userRepository.findByEmail(username);
    }
    
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        error: 'Kullanıcı adı veya şifre hatalı',
        code: 'INVALID_CREDENTIALS',
      });
      return;
    }
    
    // Check password if user has password
    if (user.hasPassword && user.password) {
      const isValid = await comparePassword(password, user.password);
      if (!isValid) {
        res.status(401).json({
          success: false,
          error: 'Kullanıcı adı veya şifre hatalı',
          code: 'INVALID_CREDENTIALS',
        });
        return;
      }
    } else {
      // User logged in via OAuth but doesn't have password
      res.status(401).json({
        success: false,
        error: 'Bu hesap sosyal medya ile oluşturulmuş. Şifreniz yoksa yeni bir şifre belirleyin.',
        code: 'NO_PASSWORD_SET',
      });
      return;
    }
    
    // Update last login
    await userRepository.update(user.id, { lastLogin: new Date() });
    
    // Generate tokens
    const payload: TokenPayload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    const tokens = generateTokens(
      payload,
      req.headers['user-agent'] || undefined,
      req.ip || undefined
    );
    
    // Store refresh token in database
    const pool = getPool();
    await pool.from('refresh_tokens').insert({
      id: generateUUID(),
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: new Date(Date.now() + tokens.expiresIn * 1000).toISOString(),
      user_agent: req.headers['user-agent'] || null,
      ip_address: req.ip || null,
    });
    
    logger.info('User logged in', { userId: user.id, username: user.username });
    
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl,
        },
        ...tokens,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Register
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, email, password, newsletterSubscribed } = registerSchema.parse(req.body);
    
    // Check if username exists
    if (await userRepository.usernameExists(username)) {
      res.status(409).json({
        success: false,
        error: 'Bu kullanıcı adı zaten kullanılıyor',
        code: 'USERNAME_EXISTS',
      });
      return;
    }
    
    // Check if email exists
    if (email && await userRepository.emailExists(email)) {
      res.status(409).json({
        success: false,
        error: 'Bu e-posta adresi zaten kullanılıyor',
        code: 'EMAIL_EXISTS',
      });
      return;
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user
    const user = await userRepository.create({
      username,
      email,
      password: hashedPassword,
      hasPassword: true,
      newsletterSubscribed: newsletterSubscribed || false,
    });
    
    // Send welcome email
    if (email) {
      mailService.sendWelcomeEmail(username, email).catch(err => {
        logger.error('Failed to send welcome email', { error: err, userId: user.id });
      });
    }
    
    // Notify admin about new user
    notificationService.sendAdminNotification({
      type: NotificationType.USER_REGISTERED,
      title: 'Yeni Kullanıcı Kaydı',
      message: `"${username}" (${email || 'E-posta yok'}) yeni hesap oluşturdu.`,
      userId: user.id,
      userEmail: email,
      userName: username,
    }).catch(err => {
      logger.error('Failed to send admin notification', { error: err });
    });
    
    // Generate tokens
    const payload: TokenPayload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    const tokens = generateTokens(
      payload,
      req.headers['user-agent'] || undefined,
      req.ip || undefined
    );
    
    // Store refresh token
    const pool = getPool();
    await pool.from('refresh_tokens').insert({
      id: generateUUID(),
      user_id: user.id,
      token: tokens.refreshToken,
      expires_at: new Date(Date.now() + tokens.expiresIn * 1000).toISOString(),
      user_agent: req.headers['user-agent'] || null,
      ip_address: req.ip || null,
    });
    
    logger.info('User registered', { userId: user.id, username: user.username });
    
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        ...tokens,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Logout
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    
    if (token) {
      // Invalidate refresh token
      const pool = getPool();
      await pool.from('refresh_tokens').update({ revoked_at: new Date().toISOString() }).eq('token', token);
    }
    
    res.json({
      success: true,
      message: 'Başarıyla çıkış yapıldı',
    });
  } catch (error) {
    next(error);
  }
}

// Refresh token
export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token gerekli',
        code: 'REFRESH_TOKEN_REQUIRED',
      });
      return;
    }
    
    // Verify refresh token
    const { userId } = verifyRefreshToken(refreshToken);
    
    // Check if token is valid and not revoked
    const pool = getPool();
    const { data: tokenData } = await pool
      .from('refresh_tokens')
      .select('*')
      .eq('token', refreshToken)
      .is('revoked_at', null)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (!tokenData) {
      res.status(401).json({
        success: false,
        error: 'Geçersiz veya süresi dolmuş refresh token',
        code: 'INVALID_REFRESH_TOKEN',
      });
      return;
    }
    
    // Get user
    const user = await userRepository.findById(userId);
    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        error: 'Kullanıcı bulunamadı veya aktif değil',
        code: 'USER_NOT_FOUND',
      });
      return;
    }
    
    // Revoke old refresh token
    await pool.from('refresh_tokens').update({ revoked_at: new Date().toISOString() }).eq('id', tokenData.id);
    
    // Generate new tokens
    const payload: TokenPayload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    const newTokens = generateTokens(
      payload,
      req.headers['user-agent'] || undefined,
      req.ip || undefined
    );
    
    // Store new refresh token
    await pool.from('refresh_tokens').insert({
      id: generateUUID(),
      user_id: user.id,
      token: newTokens.refreshToken,
      expires_at: new Date(Date.now() + newTokens.expiresIn * 1000).toISOString(),
      user_agent: req.headers['user-agent'] || null,
      ip_address: req.ip || null,
    });
    
    res.json({
      success: true,
      data: newTokens,
    });
  } catch (error) {
    next(error);
  }
}

// Request password reset
export async function requestPasswordReset(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = resetPasswordRequestSchema.parse(req.body);
    
    const user = await userRepository.findByEmail(email);
    
    if (!user) {
      // Don't reveal if user exists
      res.json({
        success: true,
        message: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi (kayıtlıysa)',
      });
      return;
    }
    
    // Generate reset token
    const resetToken = generateResetToken();
    const expiry = new Date(Date.now() + config.password.resetTokenExpiry * 1000);
    
    // Save reset token
    await userRepository.update(user.id, {
      resetToken,
      resetTokenExpiry: expiry,
    });
    
    // Send reset email
    await mailService.sendPasswordResetEmail(user.username, user.email || email, resetToken);
    
    res.json({
      success: true,
      message: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi',
    });
  } catch (error) {
    next(error);
  }
}

// Reset password with token
export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    
    const user = await userRepository.findByResetToken(token);
    
    if (!user) {
      res.status(400).json({
        success: false,
        error: 'Geçersiz veya süresi dolmuş token',
        code: 'INVALID_RESET_TOKEN',
      });
      return;
    }
    
    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update password
    await userRepository.update(user.id, {
      password: hashedPassword,
      hasPassword: true,
      resetToken: undefined,
      resetTokenExpiry: undefined,
    });
    
    // Send password changed notification
    if (user.email) {
      mailService.sendPasswordChangedNotification(user.username, user.email).catch(err => {
        logger.error('Failed to send password changed notification', { error: err });
      });
    }
    
    logger.info('Password reset', { userId: user.id });
    
    res.json({
      success: true,
      message: 'Şifreniz başarıyla değiştirildi',
    });
  } catch (error) {
    next(error);
  }
}

// Change password (authenticated)
export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        error: 'Kimlik doğrulama gerekli',
        code: 'AUTH_REQUIRED',
      });
      return;
    }
    
    const user = await userRepository.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'Kullanıcı bulunamadı',
        code: 'USER_NOT_FOUND',
      });
      return;
    }
    
    if (user.hasPassword && user.password) {
      const isValid = await comparePassword(currentPassword, user.password);
      if (!isValid) {
        res.status(401).json({
          success: false,
          error: 'Mevcut şifre hatalı',
          code: 'INVALID_CURRENT_PASSWORD',
        });
        return;
      }
    }
    
    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update password
    await userRepository.update(user.id, {
      password: hashedPassword,
      hasPassword: true,
    });
    
    // Send notification
    if (user.email) {
      mailService.sendPasswordChangedNotification(user.username, user.email).catch(err => {
        logger.error('Failed to send password changed notification', { error: err });
      });
    }
    
    logger.info('Password changed', { userId: user.id });
    
    res.json({
      success: true,
      message: 'Şifreniz başarıyla değiştirildi',
    });
  } catch (error) {
    next(error);
  }
}

// Get current user
export async function getCurrentUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        error: 'Kimlik doğrulama gerekli',
        code: 'AUTH_REQUIRED',
      });
      return;
    }
    
    const user = await userRepository.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'Kullanıcı bulunamadı',
        code: 'USER_NOT_FOUND',
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        newsletterSubscribed: user.newsletterSubscribed,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export const authController = {
  login,
  register,
  logout,
  refreshToken,
  requestPasswordReset,
  resetPassword,
  changePassword,
  getCurrentUser,
};

export default authController;
