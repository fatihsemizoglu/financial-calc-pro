import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import {
  requireAuth,
  requireRole,
  optionalAuth,
  type AuthenticatedRequest,
} from '../lib/authMiddleware';
import { rateLimiter } from '../lib/rateLimiter';
import {
  hashPassword,
  verifyPassword,
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  verifyAccessToken,
  updateUserPassword as authUpdateUserPassword,
  getUserByUsernameWithPassword,
  decodeTokenPayload,
} from '../lib/auth';
import {
  signInWithSupabaseAuth,
  refreshSupabaseSession,
  signOutSupabaseAuth,
} from '../lib/supabaseAuth.js';
import { setup2FA, enable2FA, disable2FA, is2FAEnabled, verify2FACode } from '../lib/twoFactorAuth';
import { revokeToken } from '../lib/tokenBlacklist.js';
import { randomBytes } from 'crypto';
import { getSupabase } from '../database';
import { sendPasswordResetEmail } from '../lib/email';
import { logActivity } from '../lib/activityLogger.js';
import { logger } from '../lib/logger.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { z } from 'zod';
import { validate } from '../lib/validation';

const loginSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(128),
});

const twoFactorSchema = z.object({
  code: z
    .string()
    .length(6)
    .regex(/^\d{6}$/),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

const forgotPasswordSchema = z.object({
  email: z.string().email().max(255),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1).max(500),
  newPassword: z.string().min(8).max(128),
});

const maskUsername = (value?: string) => (value ? '***' : undefined);

async function revokeRefreshToken(token?: string): Promise<void> {
  if (!token) return;
  try {
    const sb = getSupabase();
    if (!sb) return;
    await sb.from('refresh_tokens').delete().eq('token', token);
  } catch (e) {
    logger.warn(
      'Failed to revoke refresh token on logout:',
      e instanceof Error ? e.message : String(e),
    );
  }
}

/**
 * Blacklist an access token so it is immediately invalid after logout,
 * even though its short expiry (15m) has not elapsed yet.
 */
async function revokeAccessToken(token?: string): Promise<void> {
  if (!token) return;
  try {
    const payload = decodeTokenPayload(token);
    if (payload?.jti && payload.exp) {
      await revokeToken(payload.jti, payload.exp * 1000);
    }
  } catch (e) {
    logger.warn(
      'Failed to blacklist access token on logout:',
      e instanceof Error ? e.message : String(e),
    );
  }
}

export function registerAuthRoutes(app: Express) {
  // ============================================================================
  // Admin Login - HARDENED
  // ============================================================================
  app.post(
    '/api/admin/login',
    rateLimiter('login'),
    validate(loginSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { username, password } = req.body;

        // ✅ STEP 1: Input validation
        if (!username?.trim() || !password?.trim()) {
          return res.status(400).json({
            error: 'Username and password required',
            code: 'MISSING_CREDENTIALS',
          });
        }

        // ✅ STEP 2: Lookup user (without exposing info)
        const user = await getUserByUsernameWithPassword(username.trim());
        if (!user || user.role !== 'admin') {
          // Generic message - prevent user enumeration
          logger.warn(`⚠️ Failed admin login attempt for username: ${maskUsername(username)}`);
          return res.status(401).json({
            error: 'Invalid credentials or insufficient permissions',
            code: 'AUTH_FAILED',
          });
        }

        // ✅ STEP 3: Check if user is active
        if (!user.isActive) {
          logger.warn(`⚠️ Inactive admin login attempt: ${maskUsername(username)}`);
          return res.status(401).json({
            error: 'Account is inactive',
            code: 'ACCOUNT_INACTIVE',
          });
        }

        // ✅ STEP 4: Verify password (NO plaintext fallback)
        if (!user.salt || !user.passwordHash) {
          logger.error(`❌ Admin user missing password hash (id: ${user?.id ?? 'unknown'})`);
          return res.status(401).json({
            error: 'User account misconfigured. Contact administrator.',
            code: 'AUTH_FAILED',
          });
        }

        const verification = await verifyPassword(password, user.passwordHash!);
        if (!verification.valid) {
          logger.warn(`⚠️ Invalid password for admin user (id: ${user?.id ?? 'unknown'})`);
          return res.status(401).json({
            error: 'Invalid credentials or insufficient permissions',
            code: 'AUTH_FAILED',
          });
        }

        // ✅ STEP 5: Check if 2FA is enabled
        const twoFactorEnabled = await is2FAEnabled(user.id);
        if (twoFactorEnabled) {
          // Generate a temporary token for 2FA verification step
          const tempToken = createAccessToken(user.id, 'pending_2fa');
          return res.json({
            success: true,
            requires2FA: true,
            tempToken,
            userId: user.id,
          });
        }

        // ✅ STEP 6: Generate tokens
        const accessToken = createAccessToken(user.id, user.role);
        const refreshToken = await createRefreshToken(user.id, req);

        // ✅ STEP 7: Update last login
        await storage.updateUserLastLogin(user.id);

        // ✅ STEP 8: Log activity
        await logActivity({
          userId: user.id,
          username: user.username,
          action: 'admin_login',
          entityType: 'admin_auth',
          entityId: user.id,
          entityName: user.username,
          req,
        });

        // ✅ STEP 9: Set secure cookies
        const refreshCookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict' as const,
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        };

        res.cookie('refreshToken', refreshToken, refreshCookieOptions);

        logger.info(`✅ Admin login successful for user id: ${user.id}`);

        return res.json({
          success: true,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
          },
          accessToken, // Also return in body for API clients
        });
      } catch (error) {
        logger.error('Admin login error:', error instanceof Error ? error.message : String(error));
        return res.status(500).json({
          error: 'Login failed. Try again later.',
          code: 'SERVER_ERROR',
        });
      }
    }),
  );

  // Verify 2FA code during login
  app.post(
    '/api/admin/2fa/verify-login',
    rateLimiter('login'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { tempToken, code } = req.body;
        if (!tempToken || !code) {
          return res.status(400).json({ error: 'Token and verification code required' });
        }

        const decoded = await verifyAccessToken(tempToken);
        if (!decoded || decoded.role !== 'pending_2fa') {
          return res.status(401).json({ error: 'Invalid or expired verification token' });
        }

        const valid = await verify2FACode(decoded.userId, code);
        if (!valid) {
          return res.status(401).json({ error: 'Invalid verification code', code: 'INVALID_2FA' });
        }

        const user = await storage.getUserById(decoded.userId);
        if (!user || !user.isActive) {
          return res.status(401).json({ error: 'User not found or inactive' });
        }

        const accessToken = createAccessToken(user.id, user.role!);
        const refreshToken = await createRefreshToken(user.id, req);
        await storage.updateUserLastLogin(user.id);

        await logActivity({
          userId: user.id,
          username: user.username,
          action: 'admin_login_2fa',
          entityType: 'admin_auth',
          entityId: user.id,
          entityName: user.username,
          req,
        });

        const refreshCookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict' as const,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        };
        res.cookie('refreshToken', refreshToken, refreshCookieOptions);

        return res.json({
          success: true,
          user: { id: user.id, username: user.username, role: user.role },
          accessToken,
        });
      } catch (error) {
        logger.error('2FA login error:', error instanceof Error ? error.message : String(error));
        return res.status(401).json({ error: 'Verification failed', code: '2FA_FAILED' });
      }
    }),
  );

  // 2FA: Setup (generate secret + QR code)
  app.post(
    '/api/admin/2fa/setup',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const userId = req.user!.userId;
      const user = await storage.getUserById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const result = await setup2FA(userId, user.username);
      return res.json(result);
    }),
  );

  // 2FA: Enable (after verifying with a code)
  app.post(
    '/api/admin/2fa/enable',
    requireAuth,
    requireRole('admin'),
    validate(twoFactorSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const userId = req.user!.userId;
      const { code } = req.body;
      if (!code) return res.status(400).json({ error: 'Verification code required' });

      const valid = await verify2FACode(userId, code);
      if (!valid) return res.status(400).json({ error: 'Invalid code', code: 'INVALID_2FA' });

      await enable2FA(userId);
      return res.json({ success: true, message: '2FA enabled successfully' });
    }),
  );

  // 2FA: Disable
  app.post(
    '/api/admin/2fa/disable',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const userId = req.user!.userId;
      const { password, code } = req.body;

      const user = await storage.getUserById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (!user.salt || !user.passwordHash) {
        return res.status(400).json({ error: 'User account misconfigured' });
      }

      if (password) {
        const verification = await verifyPassword(password, user.passwordHash);
        if (!verification.valid) {
          return res.status(401).json({ error: 'Invalid password' });
        }
      } else if (code) {
        const valid = await verify2FACode(userId, code);
        if (!valid) return res.status(401).json({ error: 'Invalid code' });
      } else {
        return res.status(400).json({ error: 'Password or verification code required' });
      }

      await disable2FA(userId);
      logger.info(`[2FA] Disabled for user ${userId}`);
      return res.json({ success: true, message: '2FA disabled successfully' });
    }),
  );

  // 2FA: Status check
  app.get(
    '/api/admin/2fa/status',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const userId = req.user!.userId;
      const enabled = await is2FAEnabled(userId);
      return res.json({ enabled, userId });
    }),
  );

  // Refresh access token (with JWT rotation)
  app.post(
    '/api/admin/refresh',
    asyncHandler(async (req: Request, res: Response) => {
      const refreshTokenValue = req.cookies?.refreshToken || req.body.refreshToken;
      if (!refreshTokenValue) {
        return res.status(400).json({ error: 'Refresh token required' });
      }

      const decoded = await verifyRefreshToken(refreshTokenValue);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      const user = await storage.getUserById(decoded);
      if (!user || user.isActive !== true) {
        return res.status(401).json({ error: 'User not found or inactive' });
      }

      // JWT Rotation: Revoke old refresh token and issue new one
      const sb = getSupabase();
      try {
        await sb.from('refresh_tokens').delete().eq('token', refreshTokenValue);
      } catch (e) {
        logger.warn(
          'Failed to revoke old refresh token:',
          e instanceof Error ? e.message : String(e),
        );
      }

      const newAccessToken = createAccessToken(user.id, user.role!);
      const newRefreshToken = await createRefreshToken(user.id, req);

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({ success: true, accessToken: newAccessToken });
    }),
  );

  // Admin logout
  app.post(
    '/api/admin/logout',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const authHeader = req.headers.authorization;
        const accessToken = authHeader?.startsWith('Bearer ')
          ? authHeader.substring(7)
          : req.cookies?.accessToken || req.cookies?.access_token;

        // Revoke both refresh token (DB) and access token (blacklist)
        await Promise.all([
          revokeRefreshToken(req.cookies?.refreshToken || req.body?.refreshToken),
          revokeAccessToken(accessToken),
        ]);
        res.clearCookie('refreshToken');
        res.clearCookie('accessToken');
        res.clearCookie('access_token');
        return res.json({ success: true });
      } catch {
        return res.status(500).json({ error: 'Logout failed' });
      }
    }),
  );

  // Check auth status (optional auth)
  app.get(
    '/api/admin/me',
    optionalAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        if (!authReq.user) {
          return res.json(null);
        }
        const user = await storage.getUserById(authReq.user.userId);
        if (!user) {
          return res.json(null);
        }
        return res.json({
          id: user.id,
          username: user.username,
          role: user.role,
        });
      } catch {
        return res.json(null);
      }
    }),
  );

  // Frontend auth login (alternative to /api/admin/*)
  app.post('/api/auth/login', rateLimiter('login'), validate(loginSchema), async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
      }

      const result = await signInWithSupabaseAuth(username, password);
      if (!result) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const { session, appUser } = result;

      res.cookie('refreshToken', session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        user: {
          id: appUser.id,
          username: appUser.username,
          email: appUser.email,
          role: appUser.role,
          is_active: appUser.isActive,
          created_at: appUser.createdAt,
        },
      });
    } catch (error) {
      logger.error('Login error:', error instanceof Error ? error.message : String(error));
      return res.status(500).json({ error: 'Login failed' });
    }
  });

  app.post(
    '/api/auth/logout',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authHeader = req.headers.authorization;
      const accessToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
      const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

      // Revoke refresh token, blacklist access token, and sign out Supabase session
      await Promise.all([
        revokeRefreshToken(refreshToken),
        revokeAccessToken(accessToken),
        signOutSupabaseAuth(accessToken),
      ]);

      res.clearCookie('refreshToken');
      res.clearCookie('accessToken');
      res.clearCookie('access_token');
      return res.json({ success: true });
    }),
  );

  app.get(
    '/api/auth/me',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const user = await storage.getUserById(authReq.user!.userId);
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
        return res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          is_active: user.isActive,
          created_at: user.createdAt,
        });
      } catch {
        return res.status(500).json({ error: 'Failed to get user' });
      }
    }),
  );

  app.post('/api/auth/refresh', async (req, res) => {
    try {
      const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token required' });
      }

      const session = await refreshSupabaseSession(refreshToken);
      if (!session) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      res.cookie('refreshToken', session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({ accessToken: session.access_token, refreshToken: session.refresh_token });
    } catch {
      return res.status(500).json({ error: 'Token refresh failed' });
    }
  });

  // Request password reset
  app.post(
    '/api/auth/forgot-password',
    rateLimiter('login'),
    validate(forgotPasswordSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
          return res.status(400).json({ error: 'E-posta adresi gereklidir' });
        }

        const sb = getSupabase();
        const { data: userData } = await sb
          .from('users')
          .select('id, username, email')
          .eq('email', email)
          .single();

        if (!userData) {
          return res.json({
            success: true,
            message: 'Eğer bu e-posta adresi kayıtlıysa, şifre sıfırlama linki gönderildi.',
          });
        }

        const resetToken = randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();

        await sb
          .from('users')
          .update({
            reset_token: resetToken,
            reset_token_expiry: resetTokenExpiry,
          })
          .eq('id', userData.id);

        await sendPasswordResetEmail(email, resetToken);

        await logActivity({
          userId: userData.id,
          username: userData.username,
          action: 'password_reset_request',
          entityType: 'user',
          entityId: userData.id,
          entityName: userData.username,
          req,
        });

        return res.json({
          success: true,
          message: 'Eğer bu e-posta adresi kayıtlıysa, şifre sıfırlama linki gönderildi.',
        });
      } catch (error) {
        logger.error(
          'Forgot password error:',
          error instanceof Error ? error.message : String(error),
        );
        return res.status(500).json({ error: 'Şifre sıfırlama isteği başarısız oldu' });
      }
    }),
  );

  // Verify reset token validity
  app.get('/api/auth/verify-reset-token/:token', async (req, res) => {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({ valid: false, error: 'Token gereklidir' });
      }

      const sb = getSupabase();
      const { data: userData } = await sb
        .from('users')
        .select('id, reset_token_expiry')
        .eq('reset_token', token)
        .single();

      if (!userData) {
        return res.json({ valid: false, error: 'Geçersiz token' });
      }

      if (new Date(userData.reset_token_expiry) < new Date()) {
        return res.json({ valid: false, error: 'Token süresi dolmuş' });
      }

      return res.json({ valid: true });
    } catch (error) {
      logger.error(
        'Verify reset token error:',
        error instanceof Error ? error.message : String(error),
      );
      return res.status(500).json({ valid: false, error: 'Token doğrulama başarısız' });
    }
  });

  // Reset password with token
  app.post(
    '/api/auth/reset-password',
    rateLimiter('login'),
    validate(resetPasswordSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
          return res.status(400).json({ error: 'Token ve yeni şifre gereklidir' });
        }

        if (newPassword.length < 8) {
          return res.status(400).json({ error: 'Şifre en az 8 karakter olmalıdır' });
        }

        const sb = getSupabase();
        const { data: userData } = await sb
          .from('users')
          .select('id, username, reset_token_expiry')
          .eq('reset_token', token)
          .single();

        if (!userData) {
          return res.status(400).json({ error: 'Geçersiz token' });
        }

        if (new Date(userData.reset_token_expiry) < new Date()) {
          return res
            .status(400)
            .json({ error: 'Token süresi dolmuş. Lütfen yeni bir sıfırlama isteği gönderin.' });
        }

        const { hash, salt } = await hashPassword(newPassword);

        await sb
          .from('users')
          .update({
            password_hash: hash,
            salt,
            reset_token: null,
            reset_token_expiry: null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userData.id);

        await logActivity({
          userId: userData.id,
          username: userData.username,
          action: 'password_reset',
          entityType: 'user',
          entityId: userData.id,
          entityName: userData.username,
          req,
        });

        return res.json({ success: true, message: 'Şifreniz başarıyla sıfırlandı' });
      } catch (error) {
        logger.error(
          'Reset password error:',
          error instanceof Error ? error.message : String(error),
        );
        return res.status(500).json({ error: 'Şifre sıfırlama başarısız oldu' });
      }
    }),
  );

  // Change password (admin only)
  app.post(
    '/api/admin/change-password',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { userId, newPassword } = req.body;
        if (!userId || !newPassword) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        const { hash } = await hashPassword(newPassword);
        const success = await authUpdateUserPassword(userId, hash);
        if (success) {
          return res.json({ success: true, message: 'Password updated successfully' });
        } else {
          return res.status(404).json({ error: 'User not found' });
        }
      } catch {
        return res.status(500).json({ error: 'Failed to update password' });
      }
    }),
  );
}
