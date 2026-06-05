// ============================================================================
// Newsletter Routes
// Subscription management
// ============================================================================

import { Router } from 'express';
import { newsletterController } from '../controllers/newsletter.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';
import { newsletterRateLimiter } from '../middlewares/rate-limiter.middleware.js';

const router = Router();

// Public routes
router.post('/subscribe', newsletterRateLimiter, newsletterController.subscribe);
router.post('/confirm', newsletterController.confirm);
router.post('/unsubscribe', newsletterController.unsubscribe);

// Admin routes
router.post('/campaign', authenticate, requireAdmin, newsletterController.sendCampaign);
router.get('/subscribers', authenticate, requireAdmin, newsletterController.getSubscribers);

export default router;
