import { type Express } from 'express';
import { createServer, type Server } from 'http';
import { storageReady } from './storage';
import { requireAuth, requireRole } from './lib/authMiddleware';
import { stopAllCleanupIntervals } from './lib/cache-manager.js';
import { logger } from './lib/logger.js';

const _cronIntervals: NodeJS.Timeout[] = [];

// Import real-time components
import { initializeWebSocketServer } from './lib/websocket-server.js';
import { initializeSSEHandler } from './lib/sse-handler.js';
import { initializeRealtimeBroadcaster } from './lib/realtime-broadcaster.js';

// Import update notification system
import updateRoutes from './routes/updates.js';

// Import search routes
import { registerSearchRoutes } from './routes/search.js';

// Import modular route registrations
import { registerCategoryRoutes } from './routes/categories.js';
import { registerCalculationRoutes } from './routes/calculations.js';
import { registerBlogRoutes } from './routes/blog.js';
import { registerCommentRoutes } from './routes/comments.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerFeedbackRoutes } from './routes/feedback.js';
import { registerNewsletterRoutes } from './routes/newsletter.js';
import { registerMediaRoutes } from './routes/media.js';
import { registerAdminRoutes } from './routes/admin.js';
import { registerHealthRoutes } from './routes/health.js';
import { registerStoriesRoutes } from './routes/stories.js';
import { registerSitemapRoute } from './sitemap.js';

import { registerNotificationRoutes } from './routes/notifications.js';
import { registerCalculationResultsRoutes } from './routes/calculation-results.js';
import { registerResmiGazeteRoutes } from './routes/resmi-gazete.js';
import { registerTcmbEvdsRoutes } from './routes/tcmb-evds.js';
import { registerPublicRoutes } from './routes/public.js';
import { registerLegalUpdateRoutes } from './routes/legal-updates.js';
import { registerTuikRoutes } from './routes/tuik.js';
import { registerApiKeyRoutes } from './routes/api-keys.js';
import { registerUserTaxReminderRoutes } from './routes/user-tax-reminders.js';
import { registerTeamRoutes } from './routes/team.js';
import { setupSwagger } from './lib/swagger.js';

export async function registerRoutes(app: Express): Promise<Server> {
  // Wait for storage to be fully initialized before registering routes
  await storageReady;

  // Register health check routes first (no auth required)
  registerHealthRoutes(app);
  registerSitemapRoute(app);

  // Setup Swagger/OpenAPI documentation
  setupSwagger(app);

  // Register all modular routes
  registerCategoryRoutes(app);
  registerCalculationRoutes(app);
  registerBlogRoutes(app);
  registerCommentRoutes(app);
  registerAuthRoutes(app);
  registerFeedbackRoutes(app);
  registerNewsletterRoutes(app);
  registerMediaRoutes(app);
  registerNotificationRoutes(app);
  registerCalculationResultsRoutes(app);
  registerResmiGazeteRoutes(app);
  registerTcmbEvdsRoutes(app);
  registerPublicRoutes(app);
  registerLegalUpdateRoutes(app);
  registerApiKeyRoutes(app);
  registerUserTaxReminderRoutes(app);
  registerTuikRoutes(app);
  registerTeamRoutes(app);

  // Global admin auth middleware - protects all /api/admin/* routes
  // requireAuth verifies the token and sets req.user; requireRole('admin')
  // enforces that only admin-role users can reach admin endpoints.
  app.use('/api/admin', requireAuth, requireRole('admin'));

  registerAdminRoutes(app);
  registerStoriesRoutes(app);

  // 301 Permanent Redirects for canonical SEO paths (parity with vercel.json)
  const LEGACY_REDIRECTS: Record<string, string> = {
    '/hesaplayicilar': '/hesaplamalar',
    '/cerez-politikasi': '/cerez',
    '/tcmb-evds': '/tcmb-kurlar',
    '/ekip': '/ekibimiz',
    '/doviz': '/',
    '/altin': '/',
    '/borsa': '/',
    '/kripto': '/',
    '/namaz-vakitleri': '/',
    '/hava-durumu': '/',
    '/deprem': '/',
    '/canli-skor': '/',
    '/eczane': '/',
  };

  for (const [source, destination] of Object.entries(LEGACY_REDIRECTS)) {
    app.get(source, (_req, res) => {
      res.redirect(301, destination);
    });
  }

  // API versioning - redirect /api/v1/* to /api/*
  app.all('/api/v1/*', (req, res, next) => {
    const newPath = req.originalUrl.replace('/api/v1/', '/api/');
    req.url = newPath;
    next();
  });

  // Create HTTP server and initialize real-time systems
  const httpServer = createServer(app);

  logger.info('Initializing real-time communication systems...');

  // Initialize enhanced WebSocket server
  initializeWebSocketServer(httpServer);

  // Initialize SSE handler
  const sseHandler = initializeSSEHandler();

  // Initialize real-time broadcaster
  initializeRealtimeBroadcaster();

  // Initialize update notification server
  const { initializeUpdateNotificationServer } = await import('./lib/update-notifications.js');
  initializeUpdateNotificationServer();

  // Set up SSE route
  app.get('/sse', (req, res) => {
    sseHandler.handleConnection(req, res);
  });

  // Register update notification routes
  app.use('/api/updates', updateRoutes);

  // Register search routes
  registerSearchRoutes(app);

  // Initialize Redis connection for email queue (non-blocking)
  const { getRedis } = await import('./lib/redis-email-queue.js');
  getRedis().catch(() => {});

  // Start email queue processor (processes every 30s)
  const { processEmailQueue } = await import('./lib/email.js');
  _cronIntervals.push(
    setInterval(() => {
      processEmailQueue(10).catch((err: unknown) => {
        logger.error('[EmailQueue] Cron error:', { err });
      });
    }, 30_000),
  );

  // Start tax reminder processor (checks every hour)
  const { processTaxReminders } = await import('./lib/tax-reminders.js');
  _cronIntervals.push(
    setInterval(
      () => {
        processTaxReminders().catch((err: unknown) => {
          logger.error('[TaxReminder] Cron error:', { err });
        });
      },
      60 * 60 * 1000,
    ),
  );

  // Start user tax reminder processor (kisisel push hatirlaticilari — saatlik)
  const { processUserTaxReminders } = await import('./lib/user-tax-reminders.js');
  _cronIntervals.push(
    setInterval(
      () => {
        processUserTaxReminders().catch((err: unknown) => {
          logger.error('[UserTaxReminder] Cron error:', { err });
        });
      },
      60 * 60 * 1000,
    ),
  );

  // Start scheduled campaign processor (checks every 5 minutes)
  const { processScheduledCampaigns } = await import('./lib/campaign-manager.js');
  _cronIntervals.push(
    setInterval(
      () => {
        processScheduledCampaigns().catch((err: unknown) => {
          logger.error('[Campaign] Cron error:', { err });
        });
      },
      5 * 60 * 1000,
    ),
  );

  // Run tax reminders and campaign check immediately on startup
  processTaxReminders().catch(() => {});
  processScheduledCampaigns().catch(() => {});
  processUserTaxReminders().catch(() => {});

  // Redis queue health check endpoint
  const { getQueueStatsRedis } = await import('./lib/redis-email-queue.js');
  app.get('/api/newsletter/queue/health', async (_req, res) => {
    const stats = await getQueueStatsRedis();
    res.json({
      redisAvailable: stats.available,
      ...stats,
      uptime: process.uptime(),
    });
  });

  logger.info('Real-time communication and update notification systems initialized');
  logger.info('[Cron] Email queue: 30s | Tax reminders: 60min | Campaigns: 5min');

  // Shutdown cleanup: clear all cron intervals on server close
  httpServer.on('close', () => {
    for (const id of _cronIntervals) {
      clearInterval(id);
    }
    _cronIntervals.length = 0;
    stopAllCleanupIntervals();
  });

  return httpServer;
}
