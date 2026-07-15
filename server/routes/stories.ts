import { type Express, type Request, type Response } from 'express';
import { getSupabase } from '../database';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { logger } from '../lib/logger.js';
import {
  asyncHandler,
  NotFoundError,
  ValidationError,
  InternalServerError,
} from '../lib/error-handler';
import { randomUUID } from 'crypto';

export function registerStoriesRoutes(app: Express) {
  // Get all active stories (public endpoint)
  app.get(
    '/api/stories',
    asyncHandler(async (req: Request, res: Response) => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('stories')
        .select(
          `
          id,
          title,
          description,
          imageUrl,
          link,
          storyType,
          calculatorId,
          orderIndex,
          isActive,
          createdAt,
          updatedAt
        `,
        )
        .eq('isActive', true)
        .order('orderIndex', { ascending: true });

      if (error) {
        logger.error('[GET /api/stories] Error:', error);
        throw new InternalServerError('Failed to fetch stories');
      }

      return res.json(data || []);
    }),
  );

  // Get all stories for admin (including inactive)
  app.get(
    '/api/stories/admin/all',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('stories')
        .select(
          `
          id,
          title,
          description,
          imageUrl,
          link,
          storyType,
          calculatorId,
          orderIndex,
          isActive,
          createdAt,
          updatedAt
        `,
        )
        .order('orderIndex', { ascending: true });

      if (error) {
        logger.error('[GET /api/stories/admin/all] Error:', error);
        throw new InternalServerError('Failed to fetch stories');
      }

      return res.json(data || []);
    }),
  );

  // Get single story
  app.get(
    '/api/stories/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('id', req.params.id)
        .single();

      if (error || !data) {
        throw new NotFoundError('Story', req.params.id);
      }

      return res.json(data);
    }),
  );

  // Create new story (admin only)
  app.post(
    '/api/stories',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { title, description, imageUrl, link, storyType, calculatorId, orderIndex } = req.body;

      // Validate required fields
      if (!title || !imageUrl) {
        throw new ValidationError('Title and imageUrl are required');
      }

      const supabase = getSupabase();
      const newStory = {
        id: randomUUID(),
        title,
        description: description || null,
        imageUrl,
        link: link || null,
        storyType: storyType || 'custom',
        calculatorId: calculatorId || null,
        orderIndex: orderIndex || 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const { data, error } = await supabase.from('stories').insert([newStory]).select().single();

      if (error) {
        logger.error('[POST /api/stories] Error:', error);
        throw new InternalServerError('Failed to create story');
      }

      return res.status(201).json(data);
    }),
  );

  // Update story (admin only)
  app.put(
    '/api/stories/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { title, description, imageUrl, link, storyType, calculatorId, orderIndex, isActive } =
        req.body;

      const supabase = getSupabase();
      const updateData: any = {
        updatedAt: new Date().toISOString(),
      };

      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
      if (link !== undefined) updateData.link = link;
      if (storyType !== undefined) updateData.storyType = storyType;
      if (calculatorId !== undefined) updateData.calculatorId = calculatorId;
      if (orderIndex !== undefined) updateData.orderIndex = orderIndex;
      if (isActive !== undefined) updateData.isActive = isActive;

      const { data, error } = await supabase
        .from('stories')
        .update(updateData)
        .eq('id', req.params.id)
        .select()
        .single();

      if (error || !data) {
        throw new NotFoundError('Story', req.params.id);
      }

      return res.json(data);
    }),
  );

  // Delete story (admin only)
  app.delete(
    '/api/stories/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const supabase = getSupabase();
      const { error } = await supabase.from('stories').delete().eq('id', req.params.id);

      if (error) {
        throw new NotFoundError('Story', req.params.id);
      }

      return res.json({ success: true });
    }),
  );

  // Reorder stories (admin only)
  app.patch(
    '/api/stories/:id/order',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const { orderIndex } = req.body;

      if (orderIndex === undefined) {
        throw new ValidationError('orderIndex is required');
      }

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('stories')
        .update({
          orderIndex,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select()
        .single();

      if (error || !data) {
        throw new NotFoundError('Story', req.params.id);
      }

      return res.json(data);
    }),
  );

  // Toggle story active status (admin only)
  app.patch(
    '/api/stories/:id/toggle',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const supabase = getSupabase();

      // First get the current status
      const { data: currentData, error: fetchError } = await supabase
        .from('stories')
        .select('isActive')
        .eq('id', req.params.id)
        .single();

      if (fetchError || !currentData) {
        throw new NotFoundError('Story', req.params.id);
      }

      // Toggle the status
      const { data, error } = await supabase
        .from('stories')
        .update({
          isActive: !currentData.isActive,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select()
        .single();

      if (error) {
        throw new InternalServerError('Failed to toggle story status');
      }

      return res.json(data);
    }),
  );
}
