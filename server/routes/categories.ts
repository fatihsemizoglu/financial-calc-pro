import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { insertCategorySchema } from '@shared/schema';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { getRealtimeBroadcaster } from '../lib/realtime-broadcaster.js';
import { logActivity } from '../lib/activityLogger.js';
import { getSupabase } from '../database';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';
import { asyncHandler, NotFoundError, ValidationError } from '../lib/error-handler';

export function registerCategoryRoutes(app: Express) {
  // Get all categories
  app.get(
    '/api/categories',
    asyncHandler(async (_req, res) => {
      const cacheKey = 'categories:all';
      const cachedData = apiCache.get(cacheKey);
      if (cachedData) {
        logger.debug(`[Cache Hit] ${cacheKey}`);
        return res.json(cachedData);
      }

      const categories = await storage.getAllCategories();
      apiCache.set(cacheKey, categories || []);
      logger.debug(`[GET /api/categories] Returning ${categories?.length || 0} categories`);
      return res.json(categories || []);
    }),
  );

  // Get category by slug
  app.get(
    '/api/categories/:slug',
    asyncHandler(async (req, res) => {
      const slug = req.params.slug;

      if (!slug || typeof slug !== 'string' || slug.length > 100) {
        throw new ValidationError('Invalid category slug');
      }

      if (!/^[a-zA-Z0-9\-_]+$/.test(slug)) {
        throw new ValidationError('Invalid slug format');
      }

      const category = await storage.getCategoryBySlug(slug);
      if (!category) {
        throw new NotFoundError('Category');
      }
      return res.json(category);
    }),
  );

  // Create category
  app.post(
    '/api/categories',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const validated = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(validated);
      apiCache.deleteByPrefix('category:');
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('category', 'create', category.id, category.name);
      }
      await logActivity({
        userId: authReq.user?.userId,
        action: 'create',
        entityType: 'category',
        entityId: category.id,
        entityName: category.name,
        req,
      });
      return res.status(201).json(category);
    }),
  );

  // Update category
  app.patch(
    '/api/categories/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const category = await storage.updateCategory(req.params.id!, req.body);
      if (!category) {
        throw new NotFoundError('Category', req.params.id);
      }
      apiCache.deleteByPrefix('category:');
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('category', 'update', category.id, category.name);
      }
      await logActivity({
        userId: authReq.user?.userId,
        action: 'update',
        entityType: 'category',
        entityId: category.id,
        entityName: category.name,
        details: { updatedFields: Object.keys(req.body) },
        req,
      });
      return res.json(category);
    }),
  );

  // Delete category (soft delete)
  app.delete(
    '/api/categories/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const category = await storage.getCategoryById(req.params.id!);
      const success = await storage.deleteCategory(req.params.id!);
      if (!success) {
        throw new NotFoundError('Category', req.params.id);
      }
      apiCache.deleteByPrefix('category:');
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('category', 'delete', req.params.id!, 'Category');
      }
      await logActivity({
        userId: authReq.user?.userId,
        action: 'delete',
        entityType: 'category',
        entityId: req.params.id,
        entityName: category?.name || 'Category',
        req,
      });
      return res.json({ success: true });
    }),
  );

  // Restore soft-deleted category
  app.post(
    '/api/categories/:id/restore',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const sb = getSupabase();
      const { error } = await sb
        .from('categories')
        .update({ deleted_at: null })
        .eq('id', req.params.id);
      if (error) throw error;
      const category = await storage.getCategoryById(req.params.id!);
      apiCache.deleteByPrefix('category:');
      await logActivity({
        userId: authReq.user?.userId,
        action: 'restore',
        entityType: 'category',
        entityId: req.params.id,
        entityName: category?.name || 'Category',
        req,
      });
      return res.json({ success: true, data: category });
    }),
  );
}
