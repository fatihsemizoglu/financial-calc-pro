import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { insertCommentSchema } from '@shared/schema';
import { requireAuth } from '../lib/authMiddleware';
import { logger } from '../lib/logger.js';
import { asyncHandler, NotFoundError } from '../lib/error-handler';

const summarizeCommentBody = (body: unknown) => {
  if (!body || typeof body !== 'object') {
    return { hasBody: false };
  }
  const b = body as Record<string, unknown>;
  const content = typeof b.content === 'string' ? b.content : '';
  return {
    hasBody: true,
    contentLength: content.length,
    fields: Object.keys(b),
  };
};

export function registerCommentRoutes(app: Express) {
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
    asyncHandler(async (_req: Request, res: Response) => {
      const comments = await storage.getAllComments();
      return res.json(comments);
    }),
  );

  // Create comment
  app.post(
    '/api/comments',
    asyncHandler(async (req, res) => {
      logger.info('[POST /api/comments] Request body:', summarizeCommentBody(req.body));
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
