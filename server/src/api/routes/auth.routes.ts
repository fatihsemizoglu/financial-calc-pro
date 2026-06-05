// ============================================================================
// Authentication Routes
// Login, register, logout, password reset
// ============================================================================

import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware.js';
import { authRateLimiter, passwordResetRateLimiter } from '../middlewares/rate-limiter.middleware.js';

const router = Router();

// Public routes
router.post('/login', authRateLimiter, authController.login);
router.post('/register', authRateLimiter, authController.register);
router.post('/logout', optionalAuth, authController.logout);
router.post('/refresh', authController.refreshToken);
router.post('/forgot-password', passwordResetRateLimiter, authController.requestPasswordReset);
router.post('/reset-password', passwordResetRateLimiter, authController.resetPassword);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser);
router.post('/change-password', authenticate, authController.changePassword);

export default router;
