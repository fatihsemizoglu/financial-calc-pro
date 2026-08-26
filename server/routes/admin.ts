import { type Express } from 'express';
import { storage } from '../storage';
import { insertUserSchema, updateUserSchema } from '@shared/schema';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../lib/authMiddleware';
import { logActivity } from '../lib/activityLogger.js';
import { getSupabase, runWithServiceRole } from '../database';
import { getStats as getCacheStats } from '../lib/server-cache.js';
import { getPerformanceStats, getMemoryUsage } from '../lib/performance-monitor.js';
import { getRealtimeBroadcaster } from '../lib/realtime-broadcaster.js';
import { SitemapService } from '../sitemap';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';
import { asyncHandler, NotFoundError, ValidationError } from '../lib/error-handler';
import { validate } from '../lib/validation';
import { enrichAnalytics } from '../lib/analytics-enrichment';
import { z } from 'zod';

function stripSensitiveUserFields(user: unknown) {
  if (typeof user !== 'object' || user === null) {
    return user;
  }
  const {
    password: _password,
    passwordHash: _passwordHash,
    salt: _salt,
    resetToken: _resetToken,
    resetTokenExpiry: _resetTokenExpiry,
    verificationToken: _verificationToken,
    ...safeUser
  } = user as Record<string, unknown>;
  return safeUser;
}

export function clearAdminCache() {
  apiCache.clear();
}

/**
 * Invalidate cache entries by prefix.
 * Use this instead of apiCache.clear() to avoid cache stampede.
 * Prefixes: 'blog:', 'calc:', 'category:', 'admin:', 'search:', 'settings:'
 */
export function invalidateCachePrefix(prefix: string): number {
  return apiCache.deleteByPrefix(prefix);
}

export function registerAdminRoutes(app: Express) {
  const sitemapService = new SitemapService(storage);

  // Admin cache purge
  app.post(
    '/api/admin/purge-cache',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      apiCache.clear();
      const broadcaster = getRealtimeBroadcaster();
      if (broadcaster) {
        broadcaster.broadcastSystemUpdate({
          type: 'cache_purged',

          payload: { message: 'Server-side cache cleared' },
          timestamp: Date.now(),
          targetAudience: 'admins',
          priority: 'normal',
        });
      }
      return res.json({ success: true, message: 'Server-side cache cleared successfully' });
    }),
  );

  // Site settings
  app.get(
    '/api/settings',
    asyncHandler(async (_req, res) => {
      const settings = await storage.getSiteSettings();
      if (!settings) {
        return res.json({
          siteName: 'FinancialCalcPro',
          siteDescription: "Türkiye'nin en kapsamlı finansal hesaplama platformu",
          contactEmail: 'info@financialcalcpro.com',
        });
      }
      return res.json(settings);
    }),
  );

  app.patch(
    '/api/settings',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const settings = await storage.updateSiteSettings(req.body);
      apiCache.deleteByPrefix('settings:');
      return res.json(settings);
    }),
  );

  // Search
  app.get(
    '/api/search/:query',
    asyncHandler(async (req, res) => {
      const results = await storage.search(req.params.query!);
      return res.json(results);
    }),
  );

  // User management
  app.get(
    '/api/admin/users',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const users = await storage.getAllUsers();
      return res.json(users.map(stripSensitiveUserFields));
    }),
  );

  app.get(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const user = await storage.getUserById(req.params.id!);
      if (!user) {
        throw new NotFoundError('User', req.params.id);
      }
      const {
        password: _password,
        salt: _salt,
        passwordHash: _passwordHash,
        resetToken: _resetToken,
        resetTokenExpiry: _resetTokenExpiry,
        verificationToken: _verificationToken,
        ...safeUser
      } = user;
      return res.json(safeUser);
    }),
  );

  app.post(
    '/api/admin/users',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const { password, ...userData } = req.body;
      if (!password) {
        throw new ValidationError('Password is required');
      }
      const user = await storage.createUser({ ...userData, password });
      return res.status(201).json(stripSensitiveUserFields(user));
    }),
  );

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const validated = updateUserSchema.parse(req.body);
      const user = await storage.updateUser(req.params.id!, validated);
      if (!user) {
        throw new NotFoundError('User', req.params.id);
      }
      return res.json(stripSensitiveUserFields(user));
    }),
  );

  app.delete(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const success = await storage.deleteUser(req.params.id!);
      if (!success) {
        throw new NotFoundError('User', req.params.id);
      }
      return res.json({ success: true });
    }),
  );

  // Frontend user routes (admin only)
  app.get(
    '/api/users',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const users = await storage.getAllUsers();
      return res.json(users.map(stripSensitiveUserFields));
    }),
  );

  app.get(
    '/api/users/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const user = await storage.getUserById(req.params.id!);
      if (!user) {
        throw new NotFoundError('User', req.params.id);
      }
      return res.json(stripSensitiveUserFields(user));
    }),
  );

  app.get(
    '/api/users/username/:username',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const user = await storage.getUserByUsername(req.params.username!);
      if (!user) {
        throw new NotFoundError('User');
      }
      return res.json(stripSensitiveUserFields(user));
    }),
  );

  app.post(
    '/api/users',
    requireAuth,
    requireRole('admin'),
    validate(insertUserSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const user = await storage.createUser(req.body);
      return res.status(201).json(stripSensitiveUserFields(user));
    }),
  );

  app.patch(
    '/api/users/:id',
    requireAuth,
    requireRole('admin'),
    validate(updateUserSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const user = await storage.updateUser(req.params.id!, req.body);
      if (!user) {
        throw new NotFoundError('User', req.params.id);
      }
      return res.json(stripSensitiveUserFields(user));
    }),
  );

  app.delete(
    '/api/users/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const success = await storage.deleteUser(req.params.id!);
      if (!success) {
        throw new NotFoundError('User', req.params.id);
      }
      return res.json({ success: true });
    }),
  );

  // SEO tools
  app.post(
    '/api/admin/analyze-seo',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const { title, description, content, keywords } = req.body;

      let score = 0;
      const tips: string[] = [];

      if (title && title.length >= 50 && title.length <= 60) score += 20;
      else tips.push('Başlık 50-60 karakter arası olmalıdır.');

      if (description && description.length >= 120 && description.length <= 160) score += 20;
      else tips.push('Açıklama 120-160 karakter arası olmalıdır.');

      if (content && content.length > 500) score += 20;
      else tips.push('İçerik çok kısa.');

      if (keywords && content) {
        const kwArr = keywords.split(',').map((k: string) => k.trim().toLowerCase());
        const found = kwArr.filter((k: string) => content.toLowerCase().includes(k));
        if (found.length > 0) score += 20;
        else tips.push('Odak anahtar kelimeler içerikte yer almalı.');
      }

      if (content && (content.includes('<h1') || content.includes('<h2'))) score += 20;
      else tips.push('Başlık etiketleri (H1, H2) kullanılmalıdır.');

      return res.json({ score, tips });
    }),
  );

  // Sitemap routes
  app.get(
    '/sitemap.xml',
    asyncHandler(async (_req, res) => {
      const sitemap = await sitemapService.generateSitemapIndex();
      res.set('Content-Type', 'application/xml');
      return res.send(sitemap);
    }),
  );

  app.get(
    '/sitemap-main.xml',
    asyncHandler(async (_req, res) => {
      const sitemap = await sitemapService.generateMainSitemap();
      res.set('Content-Type', 'application/xml');
      return res.send(sitemap);
    }),
  );

  app.get(
    '/sitemap-blog.xml',
    asyncHandler(async (_req, res) => {
      const sitemap = await sitemapService.generateBlogSitemap();
      res.set('Content-Type', 'application/xml');
      return res.send(sitemap);
    }),
  );

  app.get(
    '/sitemap-calculations.xml',
    asyncHandler(async (_req, res) => {
      const sitemap = await sitemapService.generateCalculationsSitemap();
      res.set('Content-Type', 'application/xml');
      return res.send(sitemap);
    }),
  );

  app.get(
    '/sitemap-categories.xml',
    asyncHandler(async (_req, res) => {
      const sitemap = await sitemapService.generateCategoriesSitemap();
      res.set('Content-Type', 'application/xml');
      return res.send(sitemap);
    }),
  );

  app.get(
    '/rss.xml',
    asyncHandler(async (_req, res) => {
      const rssFeed = await sitemapService.generateRSSFeed();
      res.set('Content-Type', 'application/rss+xml');
      return res.send(rssFeed);
    }),
  );

  app.get(
    '/blog/rss.xml',
    asyncHandler(async (_req, res) => {
      const rssFeed = await sitemapService.generateRSSFeed();
      res.set('Content-Type', 'application/rss+xml');
      return res.send(rssFeed);
    }),
  );

  // Traffic & Analytics
  app.get(
    '/api/admin/traffic-stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const sb = getSupabase();
      const days = req.query.days ? parseInt(req.query.days as string) : 30;
      const dateThreshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      // Get traffic stats (daily)
      const stats = await storage.getTrafficStats(days);

      // Get recent page views
      const { data: pageViews } = await sb
        .from('page_views')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      // Get top pages - aggregate in memory with safety limit
      const { data: topPagesData } = await sb
        .from('page_views')
        .select('path')
        .gte('created_at', dateThreshold)
        .limit(10000);

      const topPagesMap = new Map<string, number>();
      (topPagesData || []).forEach((v: any) => {
        topPagesMap.set(v.path, (topPagesMap.get(v.path) || 0) + 1);
      });
      const topPages = Array.from(topPagesMap.entries())
        .map(([path, views]) => ({ path, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);

      // Get locations
      const { data: locationData } = await sb
        .from('page_views')
        .select('country, city')
        .gte('created_at', dateThreshold)
        .limit(10000);

      const locationMap = new Map<
        string,
        { country: string; city: string | null; count: number }
      >();
      (locationData || []).forEach((v: any) => {
        const key = `${v.country || 'unknown'}-${v.city || 'unknown'}`;
        const existing = locationMap.get(key);
        if (existing) {
          existing.count++;
        } else {
          locationMap.set(key, { country: v.country, city: v.city, count: 1 });
        }
      });
      const locations = Array.from(locationMap.values()).sort((a, b) => b.count - a.count);

      // Get device distribution
      const { data: deviceData } = await sb
        .from('page_views')
        .select('device_type')
        .gte('created_at', dateThreshold)
        .not('device_type', 'is', null)
        .limit(10000);

      const deviceMap = new Map<string, number>();
      (deviceData || []).forEach((v: any) => {
        deviceMap.set(v.device_type, (deviceMap.get(v.device_type) || 0) + 1);
      });
      const devices = Array.from(deviceMap.entries())
        .map(([device, count]) => ({ device, count }))
        .sort((a, b) => b.count - a.count);

      // Get browser distribution
      const { data: browserData } = await sb
        .from('page_views')
        .select('browser')
        .gte('created_at', dateThreshold)
        .not('browser', 'is', null)
        .limit(10000);

      const browserMap = new Map<string, number>();
      (browserData || []).forEach((v: any) => {
        browserMap.set(v.browser, (browserMap.get(v.browser) || 0) + 1);
      });
      const browsers = Array.from(browserMap.entries())
        .map(([browser, count]) => ({ browser, count }))
        .sort((a, b) => b.count - a.count);

      // Get search terms
      const { data: searchData } = await sb
        .from('page_views')
        .select('search_term')
        .gte('created_at', dateThreshold)
        .not('search_term', 'is', null)
        .limit(10000);

      const searchMap = new Map<string, number>();
      (searchData || []).forEach((v: any) => {
        if (v.search_term && v.search_term.trim()) {
          searchMap.set(
            v.search_term.toLowerCase(),
            (searchMap.get(v.search_term.toLowerCase()) || 0) + 1,
          );
        }
      });
      const searchTerms = Array.from(searchMap.entries())
        .map(([term, count]) => ({ term, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);

      return res.json({
        daily: stats || [],
        pageViews: pageViews || [],
        topPages,
        locations,
        devices,
        browsers,
        searchTerms,
      });
    }),
  );

  app.post(
    '/api/analytics/track',
    validate(z.object({ path: z.string().min(1).max(500), isUnique: z.boolean().optional() })),
    asyncHandler(async (req, res) => {
      const { path: pagePath, isUnique } = req.body;
      await storage.incrementTrafficStats(pagePath, isUnique);

      // Also save to page_views table (enrichment shared with the Vercel
      // handler — single implementation, see lib/analytics-enrichment.ts)
      const {
        ip,
        userAgent,
        referrer,
        device,
        browser,
        os,
        searchTerm,
        country,
        city,
        region,
        latitude,
        longitude,
      } = await enrichAnalytics(req);

      // Save to page_views via the SERVICE-ROLE client. The request-scoped
      // client is anon-keyed (bindSupabaseClient binds a token-less client for
      // public requests) and RLS on page_views denies anon INSERTs — without
      // service role the insert would silently fail and analytics would be lost.
      try {
        await runWithServiceRole(async () => {
          const sb = getSupabase();
          const { error: insertError } = await sb.from('page_views').insert({
            ip_address: ip,
            user_agent: userAgent,
            path: pagePath,
            referrer: referrer,
            country: country,
            city: city,
            region: region,
            latitude: latitude,
            longitude: longitude,
            device_type: device,
            browser: browser,
            os: os,
            search_term: searchTerm,
          });
          if (insertError) {
            logger.error('[Analytics] page_views insert failed:', insertError);
          }
        });
      } catch (err) {
        logger.error('[Analytics] page_views insert threw:', err);
      }

      return res.json({ success: true });
    }),
  );

  app.get(
    '/api/traffic',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const days = parseInt(req.query.days as string) || 30;
      const stats = await storage.getTrafficStats(days);
      return res.json(stats);
    }),
  );

  app.post(
    '/api/traffic/increment',
    validate(z.object({ path: z.string().min(1).max(500), isUnique: z.boolean().optional() })),
    asyncHandler(async (req, res) => {
      const { path, isUnique } = req.body;
      await storage.incrementTrafficStats(path, isUnique);
      return res.json({ success: true });
    }),
  );

  // Health & Performance
  app.get(
    '/api/admin/health',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const perfStats = getPerformanceStats();
      const heapUsedPercent = (perfStats.memory.heapUsed / perfStats.memory.heapTotal) * 100;

      let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
      if (heapUsedPercent > 90 || perfStats.requests.failed > 10) {
        status = 'unhealthy';
      } else if (heapUsedPercent > 70 || perfStats.requests.failed > 5) {
        status = 'degraded';
      }

      return res.json({
        status,
        timestamp: new Date().toISOString(),
        checks: {
          memory: heapUsedPercent < 90,
          uptime: true,
          recentErrors: perfStats.requests.failed < 5,
        },
        stats: {
          requests: {
            total: perfStats.requests.total,
            successful: perfStats.requests.successful,
            failed: perfStats.requests.failed,
            averageDuration: perfStats.requests.averageDuration,
          },
          memory: {
            heapUsed: Math.round(perfStats.memory.heapUsed),
            heapTotal: Math.round(perfStats.memory.heapTotal),
            external: Math.round(perfStats.memory.external),
            unit: 'MB',
          },
          uptime: perfStats.uptime,
          endpoints: perfStats.endpoints,
        },
      });
    }),
  );

  app.get(
    '/api/admin/cache/stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const stats = getCacheStats();
      const cacheHits = stats.hits || 0;
      const cacheMisses = stats.misses || 0;
      const totalRequests = cacheHits + cacheMisses;
      const hitRate = totalRequests > 0 ? (cacheHits / totalRequests) * 100 : 0;

      const cacheStats = apiCache.getStats();
      return res.json({
        hits: cacheHits,
        misses: cacheMisses,
        sets: stats.sets || 0,
        deletes: stats.deletes || 0,
        errors: stats.errors || 0,
        hitRate: Math.round(hitRate * 100) / 100,
        size: cacheStats.entries,
        totalSize: cacheStats.totalSize,
        maxSize: cacheStats.maxSize,
        maxEntries: cacheStats.maxEntries,
        ttl: cacheStats.ttl,
        utilizationPercent: cacheStats.utilizationPercent,
      });
    }),
  );

  app.get(
    '/api/admin/performance',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const perfStats = getPerformanceStats();
      const memoryUsage = getMemoryUsage();
      const heapUsedPercent =
        memoryUsage.heapTotal > 0 ? (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100 : 0;

      return res.json({
        requests: {
          total: perfStats.requests.total,
          successful: perfStats.requests.successful,
          failed: perfStats.requests.failed,
          averageDuration: perfStats.requests.averageDuration,
        },
        memory: {
          heapUsed: Math.round(memoryUsage.heapUsed),
          heapTotal: Math.round(memoryUsage.heapTotal),
          heapUsedPercent: Math.round(heapUsedPercent * 100) / 100,
          unit: 'MB',
        },
        uptime: perfStats.uptime,
        endpoints: perfStats.endpoints,
      });
    }),
  );

  // Moderation counts — pending comments + unread feedback (sidebar badges)
  app.get(
    '/api/admin/moderation-counts',
    requireAuth,
    requireRole('admin', 'editor', 'moderator'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      return runWithServiceRole(async () => {
        const sb = getSupabase();

        const [pendingComments, unreadFeedback] = await Promise.all([
          sb.from('comments').select('id', { count: 'exact', head: true }).eq('approved', false),
          sb.from('feedback').select('id', { count: 'exact', head: true }).eq('is_read', false),
        ]);

        if (pendingComments.error) {
          logger.error('[Admin] Failed to count pending comments:', pendingComments.error.message);
        }
        if (unreadFeedback.error) {
          logger.error('[Admin] Failed to count unread feedback:', unreadFeedback.error.message);
        }

        return res.json({
          pendingComments: pendingComments.count ?? 0,
          unreadFeedback: unreadFeedback.count ?? 0,
        });
      });
    }),
  );

  // Activity logs
  app.get(
    '/api/admin/activity-logs',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const filters = {
        userId: req.query.userId as string | undefined,
        action: req.query.action as string | undefined,
        entityType: req.query.entityType as string | undefined,
        entityId: req.query.entityId as string | undefined,
        limit: parseInt(req.query.limit as string) || 50,
        offset: parseInt(req.query.offset as string) || 0,
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
      };

      const result = await storage.getActivityLogs(filters);
      return res.json(result);
    }),
  );

  app.get(
    '/api/admin/activity-logs/recent',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const limit = parseInt(req.query.limit as string) || 20;
      const logs = await storage.getRecentActivityLogs(limit);
      return res.json(logs);
    }),
  );

  app.get(
    '/api/admin/activity-logs/stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const stats = await storage.getActivityLogStats();
      return res.json(stats);
    }),
  );

  app.get(
    '/api/admin/activity-logs/entity/:entityType/:entityId',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const logs = await storage.getActivityLogsByEntity(
        req.params.entityType!,
        req.params.entityId!,
      );
      return res.json(logs);
    }),
  );

  app.delete(
    '/api/admin/activity-logs/cleanup',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const days = parseInt(req.query.days as string) || 90;
      const deleted = await storage.deleteOldActivityLogs(days);
      await logActivity({
        userId: req.user?.userId,
        action: 'cleanup',
        entityType: 'activity_log',
        entityName: `${deleted} log silindi (${days} günden eski)`,
        req,
      });
      return res.json({ success: true, deleted });
    }),
  );

  // Deleted items
  app.get(
    '/api/admin/deleted-items',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const sb = getSupabase();
      const [categories, calculations, blogPosts] = await Promise.all([
        sb
          .from('categories')
          .select('id, name, slug, deleted_at')
          .not('deleted_at', 'is', null)
          .order('deleted_at', { ascending: false }),
        sb
          .from('calculations')
          .select('id, title, slug, deleted_at')
          .not('deleted_at', 'is', null)
          .order('deleted_at', { ascending: false }),
        sb
          .from('blog_posts')
          .select('id, title, slug, deleted_at')
          .not('deleted_at', 'is', null)
          .order('deleted_at', { ascending: false }),
      ]);

      return res.json({
        categories: categories.data || [],
        calculations: calculations.data || [],
        blogPosts: blogPosts.data || [],
      });
    }),
  );

  // Dashboard stats
  app.get(
    '/api/admin/dashboard-stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: AuthenticatedRequest, res) => {
      const cacheKey = 'admin:dashboard-stats';
      const cached = apiCache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      const sb = getSupabase();

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

      const [
        totalCategories,
        totalCalculations,
        totalBlogs,
        publishedBlogs,
        totalComments,
        pendingComments,
        totalFeedback,
        unreadFeedback,
        totalUsers,
        totalMedia,
      ] = await Promise.all([
        sb.from('categories').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        sb.from('calculations').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        sb.from('blog_posts').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        sb
          .from('blog_posts')
          .select('id', { count: 'exact', head: true })
          .eq('published', true)
          .is('deleted_at', null),
        sb.from('comments').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        sb
          .from('comments')
          .select('id', { count: 'exact', head: true })
          .eq('approved', false)
          .is('deleted_at', null),
        sb.from('feedback').select('id', { count: 'exact', head: true }),
        sb.from('feedback').select('id', { count: 'exact', head: true }).eq('read', false),
        sb.from('users').select('id', { count: 'exact', head: true }),
        sb.from('media').select('id', { count: 'exact', head: true }).is('deleted_at', null),
      ]);

      let recentActivityLogs: unknown[] = [];
      let trafficLast30Days = { data: [] as Record<string, unknown>[] };
      let trafficLast7Days = { data: [] as Record<string, unknown>[] };
      let trafficPrevious30Days = { data: [] as Record<string, unknown>[] };

      try {
        recentActivityLogs = await storage.getRecentActivityLogs(10);
      } catch (e) {
        logger.warn('Could not fetch activity logs:', e);
      }

      try {
        const results = await Promise.all([
          sb
            .from('traffic_stats')
            .select('page_views, unique_visitors')
            .gte('date', thirtyDaysAgo.toISOString())
            .order('date', { ascending: false }),
          sb
            .from('traffic_stats')
            .select('page_views, unique_visitors')
            .gte('date', sevenDaysAgo.toISOString())
            .order('date', { ascending: false }),
          sb
            .from('traffic_stats')
            .select('page_views, unique_visitors')
            .gte('date', sixtyDaysAgo.toISOString())
            .lt('date', thirtyDaysAgo.toISOString()),
        ]);
        trafficLast30Days = { data: (results[0].data || []) as Record<string, unknown>[] };
        trafficLast7Days = { data: (results[1].data || []) as Record<string, unknown>[] };
        trafficPrevious30Days = { data: (results[2].data || []) as Record<string, unknown>[] };
      } catch (e) {
        logger.warn('Could not fetch traffic stats:', e);
      }

      const last30PageViews = (trafficLast30Days.data || []).reduce(
        (sum: number, r: Record<string, unknown>) => sum + ((r['page_views'] as number) || 0),
        0,
      );
      const last30UniqueVisitors = (trafficLast30Days.data || []).reduce(
        (sum: number, r: Record<string, unknown>) => sum + ((r['unique_visitors'] as number) || 0),
        0,
      );
      const last7PageViews = (trafficLast7Days.data || []).reduce(
        (sum: number, r: Record<string, unknown>) => sum + ((r['page_views'] as number) || 0),
        0,
      );
      const prev30PageViews = (trafficPrevious30Days.data || []).reduce(
        (sum: number, r: Record<string, unknown>) => sum + ((r['page_views'] as number) || 0),
        0,
      );
      const trafficGrowth =
        prev30PageViews > 0
          ? Math.round(((last30PageViews - prev30PageViews) / prev30PageViews) * 100)
          : 0;

      const stats = {
        counts: {
          categories: totalCategories.count || 0,
          calculations: totalCalculations.count || 0,
          blogPosts: totalBlogs.count || 0,
          publishedBlogs: publishedBlogs.count || 0,
          draftBlogs: (totalBlogs.count || 0) - (publishedBlogs.count || 0),
          comments: totalComments.count || 0,
          pendingComments: pendingComments.count || 0,
          feedback: totalFeedback.count || 0,
          unreadFeedback: unreadFeedback.count || 0,
          users: totalUsers.count || 0,
          media: totalMedia.count || 0,
        },
        traffic: {
          last30Days: {
            pageViews: last30PageViews,
            uniqueVisitors: last30UniqueVisitors,
          },
          last7Days: {
            pageViews: last7PageViews,
          },
          growth: trafficGrowth,
        },
        recentActivity: recentActivityLogs,
      };

      apiCache.set(cacheKey, stats);
      return res.json(stats);
    }),
  );
}
