// ============================================================================
// API Routes Index
// All API route definitions
// ============================================================================

import { Router } from 'express';
import authRoutes from './auth.routes.js';
import newsletterRoutes from './newsletter.routes.js';
import telegramController from '../../modules/telegram/telegram.controller';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'FinancialCalcPro API çalışıyor',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/telegram', telegramController);

export default router;
