import { type Express } from 'express';
import { storage } from '../storage';
import { insertFeedbackSchema } from '@shared/schema';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { sendContactNotification } from '../lib/email';
import { getRealtimeBroadcaster } from '../lib/realtime-broadcaster.js';
import { logger } from '../lib/logger.js';
import { asyncHandler, NotFoundError } from '../lib/error-handler';

export function registerFeedbackRoutes(app: Express) {
  // Get all feedback (admin + moderator can read)
  app.get(
    '/api/feedback',
    requireAuth,
    requireRole('admin', 'moderator'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const feedback = await storage.getAllFeedback();
      return res.json(feedback);
    }),
  );

  // Submit feedback
  app.post(
    '/api/feedback',
    asyncHandler(async (req, res) => {
      const validated = insertFeedbackSchema.parse(req.body);

      const feedbackData = {
        name: validated.name,
        phone: validated.phone ?? null,
        email: validated.email ?? '',
        subject: validated.subject,
        message: validated.message,
        category: validated.category || 'genel',
        source: validated.source || 'iletisim',
      };

      const feedback = await storage.createFeedback(feedbackData);
      logger.debug('Feedback created:', { id: feedback.id, category: feedbackData.category });

      try {
        await sendContactNotification({
          name: validated.name,
          email: validated.email ?? '',
          phone: validated.phone ?? null,
          subject: validated.subject,
          message: validated.message,
        });
      } catch (emailErr) {
        logger.error('Email notification failed:', emailErr);
      }

      try {
        const broadcaster = getRealtimeBroadcaster();
        if (broadcaster) {
          broadcaster.notifyNewFeedback(feedback.id, feedback.email || undefined);
        }
      } catch {
        // ignore broadcast errors
      }

      return res.status(201).json(feedback);
    }),
  );

  // Mark feedback as read
  app.patch(
    '/api/feedback/:id/read',
    requireAuth,
    requireRole('admin', 'moderator'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const feedback = await storage.markFeedbackAsRead(req.params.id!);
      if (!feedback) {
        throw new NotFoundError('Feedback', req.params.id);
      }
      return res.json(feedback);
    }),
  );

  // Delete feedback
  app.delete(
    '/api/feedback/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const id = req.params.id!;
      const success = await storage.deleteFeedback(id);
      if (!success) {
        throw new NotFoundError('Feedback', id);
      }
      return res.json({ success: true });
    }),
  );
}
