import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { insertCommentSchema } from '@shared/schema';
import { requireAuth, requireRole } from '../lib/authMiddleware';
import { logger } from '../lib/logger.js';
import { asyncHandler, NotFoundError } from '../lib/error-handler';

export function registerCommentRoutes(app: Express) {
  // Get comments for a calculation (public) + rating summary
  app.get(
    '/api/comments/calculation/:slug',
    asyncHandler(async (req, res) => {
      const calc = await storage.getCalculationBySlug(req.params.slug);
      if (!calc) return res.status(404).json({ error: 'Calculation not found' });
      const [comments, summary] = await Promise.all([
        storage.getCommentsByCalculation(calc.id),
        storage.getCalculationRatingSummary(calc.id),
      ]);
      return res.json({ comments, rating: summary });
    }),
  );

  // Get comments for a blog post
  app.get(
    '/api/comments/:blogPostId',
    asyncHandler(async (req, res) => {
      const comments = await storage.getCommentsByBlogPost(req.params.blogPostId);
      return res.json(comments);
    }),
  );

  // Get all comments (admin)
  app.get(
    '/api/comments',
    requireAuth,
    requireRole('admin', 'editor', 'moderator'),
    asyncHandler(async (_req: Request, res: Response) => {
      const comments = await storage.getAllComments();
      return res.json(comments);
    }),
  );

  // Create comment
  app.post(
    '/api/comments',
    asyncHandler(async (req, res) => {
      const validated = insertCommentSchema.parse(req.body);
      logger.info('[POST /api/comments] Validated data:', {
        valid: true,
        fields: Object.keys(validated),
      });
      const comment = await storage.createComment(validated);
      logger.info('[POST /api/comments] Comment created:', comment.id);
      return res.status(201).json(comment);
    }),
  );

  // Approve comment
  app.patch(
    '/api/comments/:id/approve',
    requireAuth,
    requireRole('admin', 'editor', 'moderator'),
    asyncHandler(async (req: Request, res: Response) => {
      const comment = await storage.approveComment(req.params.id!);
      if (!comment) {
        throw new NotFoundError('Comment', req.params.id);
      }
      return res.json(comment);
    }),
  );

  // Delete comment
  app.delete(
    '/api/comments/:id',
    requireAuth,
    requireRole('admin', 'editor', 'moderator'),
    asyncHandler(async (req: Request, res: Response) => {
      const id = req.params.id!;
      const success = await storage.deleteComment(id);
      if (!success) {
        throw new NotFoundError('Comment', id);
      }
      return res.json({ success: true });
    }),
  );
}
