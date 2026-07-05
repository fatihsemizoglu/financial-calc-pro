import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { requireAuth, optionalAuth, type AuthenticatedRequest } from '../lib/authMiddleware';
import { rateLimiter } from '../lib/rateLimiter';
import {
  hashPassword,
  verifyPassword,
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  updateUserPassword as authUpdateUserPassword,
} from '../lib/auth';
import { randomBytes } from 'crypto';
import { getSupabase } from '../database';
import { sendPasswordResetEmail } from '../lib/email';
import { logActivity } from '../lib/activityLogger.js';
import { logger } from '../lib/logger.js';
import { asyncHandler } from '../lib/asyncHandler.js';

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

export function registerAuthRoutes(app: Express) {
  // ============================================================================
  // Admin Login - HARDENED
  // ============================================================================
  app.post(
    '/api/admin/login',
    rateLimiter('login'),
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
        const user = await storage.getUserByUsername(username.trim());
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

        // ✅ STEP 5: Generate tokens
        const accessToken = createAccessToken(user.id, user.role);
        const refreshToken = await createRefreshToken(user.id, req);

        // ✅ STEP 6: Update last login
        await storage.updateUserLastLogin(user.id);

        // ✅ STEP 7: Log activity
        await logActivity({
          userId: user.id,
          username: user.username,
          action: 'admin_login',
          entityType: 'admin_auth',
          entityId: user.id,
          entityName: user.username,
          req,
        });

        // ✅ STEP 8: Set secure cookies
        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict' as const, // Changed from 'lax' to 'strict'
          maxAge: 15 * 60 * 1000, // 15 minutes
        };

        const refreshCookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict' as const,
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        };

        res.cookie('accessToken', accessToken, cookieOptions);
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

      res.cookie('accessToken', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      });

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({ success: true });
    }),
  );

  // Admin logout
  app.post(
    '/api/admin/logout',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await revokeRefreshToken(req.cookies?.refreshToken || req.body?.refreshToken);
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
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
  app.post('/api/auth/login', rateLimiter('login'), async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const userSalt = user.salt;
      const userHash = user.passwordHash;

      if (!userSalt || !userHash) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const verification = await verifyPassword(password, userHash);

      if (!verification.valid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      if (!user.id || !user.role) {
        return res.status(401).json({ error: 'Invalid user data' });
      }
      const accessToken = createAccessToken(user.id, user.role);
      const refreshToken = await createRefreshToken(user.id, req);

      await storage.updateUserLastLogin(user.id);

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          is_active: user.isActive,
          created_at: user.createdAt,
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
      await revokeRefreshToken(req.cookies?.refreshToken || req.body?.refreshToken);
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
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

      const decodedUserId = await verifyRefreshToken(refreshToken);
      if (!decodedUserId) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      const user = await storage.getUserById(decodedUserId);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      const newAccessToken = createAccessToken(user.id, user.role!);
      return res.json({ accessToken: newAccessToken });
    } catch {
      return res.status(500).json({ error: 'Token refresh failed' });
    }
  });

  // Request password reset
  app.post(
    '/api/auth/forgot-password',
    rateLimiter('login'),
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

  // Change password (admin)
  app.post(
    '/api/admin/change-password',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { userId, newPassword } = req.body;
        if (!userId || !newPassword) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        const authReq = req as AuthenticatedRequest;
        if (authReq.user?.role !== 'admin' && authReq.user?.userId !== userId) {
          return res.status(403).json({
            error: 'Forbidden',
            message: 'You can only change your own password or be an admin',
          });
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
