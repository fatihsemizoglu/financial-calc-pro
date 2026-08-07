import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { insertBlogPostSchema } from '@shared/schema';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { NotFoundError, ValidationError, asyncHandler } from '../lib/error-handler';
import { logActivity } from '../lib/activityLogger.js';
import { getSupabase } from '../database';
import { logger } from '../lib/logger.js';
import { getRealtimeBroadcaster } from '../lib/realtime-broadcaster.js';
import { apiCache } from '../lib/cache-manager.js';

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

export function registerBlogRoutes(app: Express) {
  // Get all blog posts with pagination
  app.get(
    '/api/blog',
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const offset = (page - 1) * limit;

      const cacheKey = `blog:all:${page}:${limit}`;
      const cachedData = apiCache.get(cacheKey);
      if (cachedData) {
        logger.debug(`[Cache Hit] ${cacheKey}`);
        return res.json(cachedData);
      }

      const blogs = await storage.getBlogPostsPaginated(offset, limit);
      apiCache.set(cacheKey, blogs);
      logger.debug(`[Cache Set] ${cacheKey} - ${blogs?.data?.length || 0} items`);
      return res.json(blogs);
    }),
  );

  // Get blog posts by category (for calculator form dropdown)
  app.get(
    '/api/blog-posts/by-category/:categoryId',
    asyncHandler(async (req, res) => {
      const categoryId = req.params.categoryId;
      const category = await storage.getCategoryById(categoryId);

      // Build search identifiers: ID, slug, and name
      const categoryIdentifiers = [categoryId];
      if (category) {
        if (category.slug) categoryIdentifiers.push(category.slug);
        if (category.name) categoryIdentifiers.push(category.name);
      }

      const blogPosts = await storage.getBlogPostsByCategories(categoryIdentifiers);
      return res.json(blogPosts || []);
    }),
  );

  // Get all published blog posts (for admin)
  app.get(
    '/api/blog-posts/all',
    asyncHandler(async (_req, res) => {
      const blogPosts = await storage.getAllPublishedBlogPosts();
      return res.json(blogPosts || []);
    }),
  );

  // Get featured blog post
  app.get(
    '/api/blog/featured',
    asyncHandler(async (_req, res) => {
      const sb = getSupabase();
      const { data: featured } = await sb
        .from('blog_posts')
        .select('*')
        .eq('featured', true)
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!featured) {
        throw new NotFoundError('Featured blog post');
      }
      return res.json(featured);
    }),
  );

  // Get recent blog posts
  app.get(
    '/api/blog/recent',
    asyncHandler(async (_req, res) => {
      const blogs = await storage.getRecentBlogPosts(3);
      return res.json(blogs);
    }),
  );

  // Get related blog posts
  app.get(
    '/api/blog/related/:slug',
    asyncHandler(async (req, res) => {
      const blogs = await storage.getRelatedBlogPosts(req.params.slug, 5);
      return res.json(blogs);
    }),
  );

  // Get related calculations for a blog post
  app.get(
    '/api/blog/:slug/related-calculators',
    asyncHandler(async (req, res) => {
      const blog = await storage.getBlogPostBySlug(req.params.slug);
      if (!blog) {
        return res.json([]);
      }
      const calculations = await storage.getCalculatorsByBlogPost(blog.id);
      return res.json(calculations || []);
    }),
  );

  // Get blog post by slug
  app.get(
    '/api/blog/:slug',
    asyncHandler(async (req, res) => {
      const blog = await storage.getBlogPostBySlug(req.params.slug);
      if (!blog) {
        throw new NotFoundError('Blog post');
      }
      return res.json(blog);
    }),
  );

  // Create blog post
  app.post(
    '/api/blog',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      // Clean empty strings to null before validation
      const cleanedData = cleanFormData(req.body);
      logger.info('[POST /api/blog] Request body (cleaned):', JSON.stringify(cleanedData, null, 2));

      const validated = insertBlogPostSchema.parse(cleanedData);
      const blog = await storage.createBlogPost(validated);
      // Content changed — drop cached /api/blog lists so the new post shows up
      // immediately instead of waiting for the 5-min apiCache TTL.
      apiCache.deleteByPrefix('blog:');
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('blog', 'create', blog.id, blog.title);
      }
      await logActivity({
        userId: authReq.user?.userId,
        action: 'create',
        entityType: 'blog_post',
        entityId: blog.id,
        entityName: blog.title,
        req,
      });
      return res.status(201).json(blog);
    }),
  );

  // Update blog post
  app.patch(
    '/api/blog/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const id = req.params.id;
      if (!id) {
        throw new ValidationError('Blog post ID is required');
      }
      const blog = await storage.updateBlogPost(id, req.body);
      if (!blog) {
        throw new NotFoundError('Blog post');
      }
      // Content changed — invalidate cached lists.
      apiCache.deleteByPrefix('blog:');
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('blog', 'update', blog.id, blog.title);
      }
      await logActivity({
        userId: authReq.user?.userId,
        action: 'update',
        entityType: 'blog_post',
        entityId: blog.id,
        entityName: blog.title,
        details: { updatedFields: Object.keys(req.body) },
        req,
      });
      return res.json(blog);
    }),
  );

  // Delete blog post
  app.delete(
    '/api/blog/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const id = req.params.id;

      if (!id || typeof id !== 'string') {
        throw new ValidationError('Invalid blog ID', { id });
      }

      // Fetch blog details before deletion for logging
      const blog = await storage.getBlogPostById(id);
      if (!blog) {
        throw new NotFoundError('Blog post', id);
      }

      // Delete the blog post
      const success = await storage.deleteBlogPost(id);
      if (!success) {
        throw new NotFoundError('Blog post', id);
      }

      // Content changed — invalidate cached lists.
      apiCache.deleteByPrefix('blog:');

      // Notify real-time subscribers
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.notifyContentChange('blog', 'delete', id, blog.title || 'Blog Post');
      }

      // Log activity
      await logActivity({
        userId: authReq.user?.userId,
        action: 'delete',
        entityType: 'blog_post',
        entityId: id,
        entityName: blog.title || 'Blog Post',
        req,
      });

      return res.json({
        success: true,
        message: 'Blog post deleted successfully',
        deletedId: id,
      });
    }),
  );

  // Restore soft-deleted blog post
  app.post(
    '/api/blog/:id/restore',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const sb = getSupabase();
      const { error } = await sb
        .from('blog_posts')
        .update({ deleted_at: null })
        .eq('id', req.params.id);
      if (error) throw error;
      // Content changed — invalidate cached lists.
      apiCache.deleteByPrefix('blog:');
      const blog = await storage.getBlogPostById(req.params.id!);
      await logActivity({
        userId: authReq.user?.userId,
        action: 'restore',
        entityType: 'blog_post',
        entityId: req.params.id,
        entityName: blog?.title || 'Blog Post',
        req,
      });
      return res.json({ success: true, data: blog });
    }),
  );

  // Schedule a blog post
  app.post(
    '/api/blog/:id/schedule',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const { scheduledAt } = req.body;
      if (!scheduledAt) {
        throw new ValidationError('scheduledAt tarihi gereklidir');
      }

      const scheduleDate = new Date(scheduledAt);
      if (isNaN(scheduleDate.getTime())) {
        throw new ValidationError('Geçersiz tarih formatı');
      }

      const sb = getSupabase();
      const { data, error } = await sb
        .from('blog_posts')
        .update({
          scheduled_at: scheduleDate.toISOString(),
          published: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('id, title, scheduled_at')
        .single();

      if (error) throw error;

      // Scheduled post will (un)publish later — invalidate cached lists.
      apiCache.deleteByPrefix('blog:');

      await logActivity({
        userId: authReq.user?.userId,
        action: 'schedule',
        entityType: 'blog_post',
        entityId: req.params.id,
        entityName: data?.title || 'Blog Post',
        details: { scheduledAt: scheduleDate.toISOString() },
        req,
      });

      return res.json({ success: true, data });
    }),
  );

  // Cancel scheduled post
  app.delete(
    '/api/blog/:id/schedule',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      const sb = getSupabase();
      const { data, error } = await sb
        .from('blog_posts')
        .update({
          scheduled_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', req.params.id)
        .select('id, title')
        .single();

      if (error) throw error;

      // Scheduled post no longer auto-publishes — invalidate cached lists.
      apiCache.deleteByPrefix('blog:');

      await logActivity({
        userId: authReq.user?.userId,
        action: 'unschedule',
        entityType: 'blog_post',
        entityId: req.params.id,
        entityName: data?.title || 'Blog Post',
        req,
      });

      return res.json({ success: true });
    }),
  );

  // Get scheduled blog posts
  app.get(
    '/api/admin/scheduled-posts',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: Request, res: Response) => {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('blog_posts')
        .select('id, title, slug, scheduled_at, published, created_at, author')
        .not('scheduled_at', 'is', null)
        .is('deleted_at', null)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      return res.json(data || []);
    }),
  );
}
