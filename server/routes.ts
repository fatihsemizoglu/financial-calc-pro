import { type Express } from 'express';
import { createServer, type Server } from 'http';
import { storageReady } from './storage';
import { requireAuth, type AuthenticatedRequest } from './lib/authMiddleware';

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
import { registerSitemapRoute } from './routes/sitemap.js';

export async function registerRoutes(app: Express): Promise<Server> {
  // Wait for storage to be fully initialized before registering routes
  await storageReady;

  // Register health check routes first (no auth required)
  registerHealthRoutes(app);
  registerSitemapRoute(app);

  // Register all modular routes
  registerCategoryRoutes(app);
  registerCalculationRoutes(app);
  registerBlogRoutes(app);
  registerCommentRoutes(app);
  registerAuthRoutes(app);
  registerFeedbackRoutes(app);
  registerNewsletterRoutes(app);
  registerMediaRoutes(app);

  // Global admin auth middleware - protects all /api/admin/* routes
  app.use('/api/admin', requireAuth);

  registerAdminRoutes(app);
  registerStoriesRoutes(app);

  // API versioning - redirect /api/v1/* to /api/*
  app.all('/api/v1/*', (req, res, next) => {
    const newPath = req.originalUrl.replace('/api/v1/', '/api/');
    req.url = newPath;
    next();
  });

  // Create HTTP server and initialize real-time systems
  const httpServer = createServer(app);

  console.log('Initializing real-time communication systems...');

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
  app.get('/sse', (req: any, res: any) => {
    sseHandler.handleConnection(req, res);
  });

  // Register update notification routes
  app.use('/api/updates', updateRoutes);

  // Register search routes
  registerSearchRoutes(app);

  console.log('Real-time communication and update notification systems initialized');

  return httpServer;
}
