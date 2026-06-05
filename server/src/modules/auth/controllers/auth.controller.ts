import { Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service.js';
import { authMiddleware, type AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { loginDtoSchema } from '../dto/login.dto.js';
import { registerDtoSchema } from '../dto/register.dto.js';
import { refreshDtoSchema } from '../dto/refresh.dto.js';

// DTO schemas for new endpoints
const forgotPasswordDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const resetPasswordDtoSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

const changePasswordDtoSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export interface AuthController {
  login: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  register: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  refresh: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  logout: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  me: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  forgotPassword: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  resetPassword: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  changePassword: (req: AuthenticatedRequest, res: Response) => Promise<void>;
}

export class AuthControllerImpl implements AuthController {
  /**
   * POST /auth/login
   * Login with username and password
   */
  async login(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = loginDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const result = await authService.login(validated.data);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      res.status(401).json({ error: message });
    }
  }

  /**
   * POST /auth/register
   * Register new user
   */
  async register(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = registerDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const result = await authService.register(validated.data);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      res.status(400).json({ error: message });
    }
  }

  /**
   * POST /auth/refresh
   * Refresh access token using refresh token
   */
  async refresh(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = refreshDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const result = await authService.refresh(validated.data);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Token refresh failed';
      res.status(401).json({ error: message });
    }
  }

  /**
   * POST /auth/logout
   * Logout user and revoke refresh token
   */
  async logout(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      let refreshToken: string | undefined;

      // Extract refresh token from body or query
      if (req.body.refreshToken) {
        refreshToken = req.body.refreshToken;
      } else if (req.query.refreshToken) {
        refreshToken = req.query.refreshToken as string;
      }

      // User must be authenticated via access token
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      // Support both old and new auth systems
      const userId = (req.user as any).id || req.user.userId;
      await authService.logout(userId, refreshToken);

      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /auth/me
   * Get current user info
   */
  async me(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          user: req.user,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get user info';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /auth/forgot-password
   * Request password reset email
   */
  async forgotPassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = forgotPasswordDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      await authService.forgotPassword(validated.data.email);

      // Always return success to prevent email enumeration
      res.status(200).json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to process request';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /auth/reset-password
   * Reset password with valid token
   */
  async resetPassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = resetPasswordDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      await authService.resetPassword(validated.data.token, validated.data.newPassword);

      res.status(200).json({
        success: true,
        message: 'Password has been reset successfully.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reset password';
      res.status(400).json({ error: message });
    }
  }

  /**
   * POST /auth/change-password
   * Change password for authenticated user
   */
  async changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // User must be authenticated
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const validated = changePasswordDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      // Support both old and new auth systems
      const userId = (req.user as any).id || req.user.userId;
      await authService.changePassword(
        userId,
        validated.data.currentPassword,
        validated.data.newPassword,
      );

      res.status(200).json({
        success: true,
        message: 'Password has been changed successfully. Please log in again.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to change password';
      res.status(400).json({ error: message });
    }
  }
}

export const authController = new AuthControllerImpl();

// Route handler functions
export const loginHandler = authController.login.bind(authController);
export const registerHandler = authController.register.bind(authController);
export const refreshHandler = authController.refresh.bind(authController);
export const logoutHandler = authController.logout.bind(authController);
export const meHandler = authController.me.bind(authController);
export const forgotPasswordHandler = authController.forgotPassword.bind(authController);
export const resetPasswordHandler = authController.resetPassword.bind(authController);
export const changePasswordHandler = authController.changePassword.bind(authController);

// Middleware for routes that require auth
export { authMiddleware };

export default authController;
