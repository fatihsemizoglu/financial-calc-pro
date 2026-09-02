import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { insertCalculationSchema } from '@shared/schema';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { getSupabase } from '../database';
import { logActivity } from '../lib/activityLogger.js';
import { logger } from '../lib/logger.js';
import { asyncHandler, NotFoundError, ValidationError } from '../lib/error-handler';
import { apiCache } from '../lib/cache-manager.js';

function summarizeCalculation(calculation: any) {
  return {
    id: calculation.id,
    categoryId: calculation.categoryId,
    title: calculation.title,
    slug: calculation.slug,
    description: calculation.description,
    calculationType: calculation.calculationType,
    layoutType: calculation.layoutType,
    featured: calculation.featured,
    order: calculation.order,
    createdAt: calculation.createdAt,
    updatedAt: calculation.updatedAt,
    metaTitle: calculation.metaTitle,
    metaDescription: calculation.metaDescription,
    keywords: calculation.keywords,
    badge: calculation.badge,
    mainImage: calculation.mainImage,
    viewCount: calculation.viewCount,
    category: calculation.category,
  };
}

// Helper to clean empty strings to null/undefined
function cleanFormData(data: any): any {
  const cleaned = { ...data };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === '') {
      cleaned[key] = null;
    }
  });
  return cleaned;
}

export function registerCalculationRoutes(app: Express) {
  // Get all calculations with pagination
  app.get(
    '/api/calculations',
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const offset = (page - 1) * limit;
      const editorPicks = req.query.editor_picks === 'true';
      const popular = req.query.popular === 'true';
      const summary = req.query.summary === 'true';
      const category = (req.query.category as string) || undefined;
      const search = (req.query.search as string) || undefined;

      const cacheKey = `calculations:${summary ? 'summary' : 'full'}:${page}:${limit}:${editorPicks ? 'editor_picks' : popular ? 'popular' : 'all'}:${category || 'none'}:${search || 'none'}`;

      const cachedData = apiCache.get(cacheKey);
      if (cachedData) {
        logger.debug(`[Cache Hit] ${cacheKey}`);
        return res.json(cachedData);
      }

      const result = await storage.getCalculationsPaginated(offset, limit, {
        editorPicks,
        popular,
        category,
        search,
      });
      const responsePayload = summary
        ? { ...result, data: result.data.map(summarizeCalculation) }
        : result;
      apiCache.set(cacheKey, responsePayload);
      logger.debug(`[Cache Set] ${cacheKey} - ${result?.data?.length || 0} items`);

      return res.json(responsePayload);
    }),
  );

  // Get recent calculations
  app.get(
    '/api/calculations/recent',
    asyncHandler(async (req, res) => {
      const limit = Math.min(30, Math.max(1, parseInt(req.query.limit as string) || 6));
      const summary = req.query.summary === 'true';
      const calculations = await storage.getRecentCalculations(limit);
      return res.json(summary ? calculations.map(summarizeCalculation) : calculations);
    }),
  );

  // Get calculations by category slug
  app.get(
    '/api/calculations/category/:slug',
    asyncHandler(async (req, res) => {
      const category = await storage.getCategoryBySlug(req.params.slug);
      if (!category) {
        throw new NotFoundError('Category');
      }
      const calculations = await storage.getCalculationsByCategory(category.id);
      const summary = req.query.summary === 'true';
      return res.json(summary ? calculations.map(summarizeCalculation) : calculations);
    }),
  );

  // Get calculations by category id (kept for existing frontend API client compatibility)
  app.get(
    '/api/calculations/by-category-id/:categoryId',
    asyncHandler(async (req, res) => {
      const calculations = await storage.getCalculationsByCategory(req.params.categoryId);
      const summary = req.query.summary === 'true';
      return res.json(summary ? calculations.map(summarizeCalculation) : calculations);
    }),
  );

  // Get calculation by slug
  app.get(
    '/api/calculations/:slug',
    asyncHandler(async (req, res) => {
      const calculation = await storage.getCalculationBySlug(req.params.slug);
      if (!calculation) {
        throw new NotFoundError('Calculation');
      }
      // Slug-based reads (public site + embed widgets) are CDN-cacheable.
      // UUID keys are only used by the admin editor and must stay fresh.
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.slug)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
      }
      return res.json(calculation);
    }),
  );

  // Increment view count for a calculation
  app.post(
    '/api/calculations/:slug/view',
    asyncHandler(async (req, res) => {
      const viewCount = await storage.incrementCalculationViewCount(req.params.slug);
      return res.json({ viewCount });
    }),
  );

  // Create calculation
  app.post(
    '/api/calculations',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      // Clean empty strings to null before validation
      const cleanedData = cleanFormData(req.body);
      logger.info(
        `[POST /api/calculations] calculatorId=${cleanedData.id ?? 'n/a'} slug=${cleanedData.slug ?? 'n/a'}`,
      );

      const validated = insertCalculationSchema.parse(cleanedData);
      const calculation = await storage.createCalculation(validated);
      // Content changed — drop cached list payloads so new/edited calculators
      // appear immediately (apiCache has a 5 min TTL and would otherwise serve
      // stale lists to visitors).
      apiCache.deleteByPrefix('calc:');
      await logActivity({
        userId: authReq.user?.userId,
        action: 'create',
        entityType: 'calculation',
        entityId: calculation.id,
        entityName: calculation.title,
        req,
      });
      return res.status(201).json(calculation);
    }),
  );

  // Update calculation
  app.patch(
    '/api/calculations/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const calculation = await storage.updateCalculation(req.params.id!, req.body);
      if (!calculation) {
        throw new NotFoundError('Calculation');
      }
      // Content changed — invalidate cached lists (see create handler).
      apiCache.deleteByPrefix('calc:');
      await logActivity({
        userId: authReq.user?.userId,
        action: 'update',
        entityType: 'calculation',
        entityId: calculation.id,
        entityName: calculation.title,
        details: { updatedFields: Object.keys(req.body) },
        req,
      });
      return res.json(calculation);
    }),
  );

  // Delete calculation (soft delete)
  app.delete(
    '/api/calculations/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const calculation = await storage.getCalculationById(req.params.id!);
      const success = await storage.deleteCalculation(req.params.id!);
      if (!success) {
        throw new NotFoundError('Calculation');
      }
      // Content changed — invalidate cached lists.
      apiCache.deleteByPrefix('calc:');
      await logActivity({
        userId: authReq.user?.userId,
        action: 'delete',
        entityType: 'calculation',
        entityId: req.params.id,
        entityName: calculation?.title || 'Calculation',
        req,
      });
      return res.json({ success: true });
    }),
  );

  // Restore soft-deleted calculation
  app.post(
    '/api/calculations/:id/restore',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const sb = getSupabase();
      const { error } = await sb
        .from('calculations')
        .update({ deleted_at: null })
        .eq('id', req.params.id);
      if (error) throw error;
      // Content changed — invalidate cached lists.
      apiCache.deleteByPrefix('calc:');
      const calculation = await storage.getCalculationById(req.params.id!);
      await logActivity({
        userId: authReq.user?.userId,
        action: 'restore',
        entityType: 'calculation',
        entityId: req.params.id,
        entityName: calculation?.title || 'Calculation',
        req,
      });
      return res.json({ success: true, data: calculation });
    }),
  );

  // Get related articles for a calculator
  app.get(
    '/api/calculations/:id/related-articles',
    asyncHandler(async (req, res) => {
      const articles = await storage.getRelatedArticlesByCalculator(req.params.id);
      logger.debug(
        `[GET Related Articles] Calculator ID: ${req.params.id}, Articles count: ${articles.length}`,
      );
      return res.json(articles);
    }),
  );

  // Set related articles for a calculator (admin only)
  app.post(
    '/api/calculations/:id/related-articles',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      logger.debug('[POST Related Articles] Calculator ID:', req.params.id);

      const { blogPostIds } = req.body;
      if (!Array.isArray(blogPostIds)) {
        throw new ValidationError('blogPostIds must be an array');
      }

      await storage.setRelatedArticles(req.params.id!, blogPostIds);
      return res.json({ success: true });
    }),
  );

  // Remove related article
  app.delete(
    '/api/related-articles/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      await storage.removeRelatedArticle(req.params.id!);
      return res.json({ success: true });
    }),
  );
}
