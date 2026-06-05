// Newsletter Controller
// =====================

import { Response } from 'express';
import { z } from 'zod';
import { newsletterService } from '../services/newsletter.service.js';
import type { AuthenticatedRequest } from '../../auth/middlewares/auth.middleware.js';

// DTO schemas
const subscribeDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const campaignDtoSchema = z.object({
  subject: z.string().min(1, 'Subject is required').max(200, 'Subject too long'),
  content: z.string().min(1, 'Content is required').max(10000, 'Content too long'),
});

export interface NewsletterController {
  subscribe: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  confirm: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  unsubscribe: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  getStats: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  sendCampaign: (req: AuthenticatedRequest, res: Response) => Promise<void>;
}

export class NewsletterControllerImpl implements NewsletterController {
  /**
   * POST /newsletter/subscribe
   * Subscribe to newsletter
   */
  async subscribe(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = subscribeDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const result = await newsletterService.subscribe(validated.data.email);

      if (!result.success) {
        res.status(400).json({ error: result.message });
        return;
      }

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Subscription failed';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /newsletter/confirm/:token
   * Confirm newsletter subscription
   */
  async confirm(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { token } = req.params;

      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }

      const result = await newsletterService.confirm(token);

      if (!result.success) {
        res.status(400).json({ error: result.message });
        return;
      }

      // Render confirmation page or redirect
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Confirmation failed';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /newsletter/unsubscribe/:token
   * Unsubscribe from newsletter
   */
  async unsubscribe(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { token } = req.params;

      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }

      const result = await newsletterService.unsubscribe(token);

      if (!result.success) {
        res.status(400).json({ error: result.message });
        return;
      }

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unsubscribe failed';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /newsletter/stats
   * Get newsletter statistics (admin only)
   */
  async getStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Check if user is admin
      if (!req.user || req.user.role !== 'admin') {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }

      const stats = await newsletterService.getStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get stats';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /newsletter/campaigns
   * Send newsletter campaign (admin only)
   */
  async sendCampaign(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Check if user is admin
      if (!req.user || req.user.role !== 'admin') {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }

      const validated = campaignDtoSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const result = await newsletterService.sendCampaign(
        validated.data.subject,
        validated.data.content,
      );

      if (!result.success) {
        res.status(400).json({ error: result.message });
        return;
      }

      res.status(200).json({
        success: true,
        message: result.message,
        campaignId: result.campaignId,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Campaign failed';
      res.status(500).json({ error: message });
    }
  }
}

export const newsletterController = new NewsletterControllerImpl();

// Route handler functions
export const subscribeHandler = newsletterController.subscribe.bind(newsletterController);
export const confirmHandler = newsletterController.confirm.bind(newsletterController);
export const unsubscribeHandler = newsletterController.unsubscribe.bind(newsletterController);
export const statsHandler = newsletterController.getStats.bind(newsletterController);
export const campaignHandler = newsletterController.sendCampaign.bind(newsletterController);

export default newsletterController;
