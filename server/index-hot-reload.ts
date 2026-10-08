// Env, diğer import'lar değerlendirilmeden ÖNCE yüklenmeli (bkz. server/lib/env.ts).
import './lib/env.js';

import { nanoid } from 'nanoid';
import fs from 'node:fs';
import path from 'node:path';
import { type Server } from 'node:http';

import express, { type Express } from 'express';
import { createServer as createViteServer, createLogger } from 'vite';

import viteConfig from '../vite.config.js';
import runApp from './app';

// Import hot reload system
import { hotReload, SessionPersistence } from './lib/hot-reload';
import { logger } from './lib/logger.js';

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('❌ Uncaught Exception:', error);
});

export async function setupVite(app: Express, server: Server) {
  logger.info('📦 Setting up Vite...');
  const viteLogger = createLogger();
  const serverOptions = {
    middlewareMode: true,
    hmr: {
      server,
      port: 5555,
      clientPort: 5555,
      protocol: 'ws',
      host: '127.0.0.1',
      path: '/vite-hmr',
      timeout: 30000,
    },
    allowedHosts: true as const,
    watch: {
      usePolling: false,
      interval: 500,
      ignored: ['**/node_modules/**', '**/dist/**', '**/.git/**'],
    },
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        // Don't exit process on Vite errors, just log them
      },
    },
    server: serverOptions,
    appType: 'custom',
  });

  // Serve static files from the client/public directory BEFORE Vite middlewares
  // This ensures logo.png, apple-touch-icon.png etc. are served correctly
  app.use(express.static(path.resolve(import.meta.dirname, '..', 'client', 'public')));

  app.use(vite.middlewares);
  logger.info('✅ Vite middlewares registered');

  const clientTemplate = path.resolve(import.meta.dirname, '..', 'client', 'index.html');

  const template = await fs.promises.readFile(clientTemplate, 'utf-8');
  // Only use cache busting in production to prevent full page reloads in development
  const cacheBustVersion = process.env.NODE_ENV === 'production' ? nanoid() : 'dev';

  app.use('*', async (req, res, next) => {
    const url = req.originalUrl;

    if (url.startsWith('/api') || url.includes('.')) {
      return next();
    }

    try {
      const page = await vite.transformIndexHtml(url, template);
      const versionedPage = page.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${cacheBustVersion}"`,
      );
      res.status(200).set({ 'Content-Type': 'text/html' }).end(versionedPage);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

// Enhanced setup function with hot reload support
export async function setupHotReload(app: Express, server: Server) {
  await setupVite(app, server);

  logger.info('🔥 Setting up hot reload system...');

  // Initialize hot reload orchestrator
  const sessionManager = SessionPersistence.getInstance();

  // Setup hot reload event listeners
  hotReload.on('ready', () => {
    logger.info('✅ Hot reload system ready');
  });

  hotReload.on('reload-start', (event) => {
    logger.info(`🔄 Hot reload starting (${event.reloadType}):`, {
      eventId: event.id,
      affectedModules: event.affectedModules?.length || 0,
    });

    // Clear expired sessions before reload
    sessionManager.clearExpiredSessions();
  });

  hotReload.on('reload-success', (event) => {
    logger.info(`✅ Hot reload completed in ${event.duration}ms`);

    // Broadcast reload success to connected clients
    broadcastReloadStatus(app, {
      type: 'reload-success',
      duration: event.duration,
      timestamp: event.timestamp,
    });
  });

  hotReload.on('reload-error', (event) => {
    logger.error(`❌ Hot reload failed after ${event.duration}ms:`, event.error);

    // Broadcast reload error to connected clients
    broadcastReloadStatus(app, {
      type: 'reload-error',
      error: event.error,
      timestamp: event.timestamp,
    });
  });

  hotReload.on('file-change', (event) => {
    logger.info(`📝 File change detected: ${event.filePath}`);
  });

  // Setup API endpoint for hot reload status
  app.get('/api/dev/reload-status', (req, res) => {
    const stats = hotReload.getStats();
    res.json({
      ...stats,
      ready: hotReload.isReady(),
      timestamp: Date.now(),
    });
  });

  // Manual reload endpoint for testing
  app.post('/api/dev/manual-reload', (req, res) => {
    logger.info('🔄 Manual reload triggered via API');
    // This would trigger a full reload
    res.json({ success: true, message: 'Reload triggered' });
  });

  // Add development health check endpoint
  app.get('/api/dev/health', (req, res) => {
    res.json({
      status: 'healthy',
      hotReload: hotReload.isReady(),
      timestamp: Date.now(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    });
  });

  logger.info('✅ Hot reload system initialized');
}

// Helper function to broadcast reload status
function broadcastReloadStatus(app: Express, payload: any) {
  try {
    // This would typically use WebSocket to notify connected clients
    // For now, we'll just log it
    logger.info('📡 Broadcasting reload status:', payload);
  } catch (error) {
    logger.warn('⚠️ Failed to broadcast reload status:', error);
  }
}

// Enhanced error handler for development
function setupDevErrorHandling(app: Express) {
  // Development error handler with stack traces
  app.use((err: any, req: any, res: any, _next: any) => {
    logger.error('🚨 Development Error:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    res.status(err.status || 500).json({
      error: 'Development Error',
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      timestamp: new Date().toISOString(),
    });
  });
}

async function runHotReloadApp() {
  try {
    logger.info('🚀 Starting enhanced application with hot reload...');

    const server = await runApp(setupHotReload);

    // Setup development error handling
    setupDevErrorHandling(server as any);

    logger.info('✅ Enhanced application setup complete');

    // Keep process alive with enhanced monitoring (silent mode)
    const interval = setInterval(() => {
      // Silent keep-alive - no logging to prevent unnecessary re-renders
      const stats = hotReload.getStats();
      if (stats.totalReloads > 0) {
        logger.info('📊 Hot reload stats:', stats);
      }
    }, 120000); // Check every 2 minutes instead of 30 seconds

    // Enhanced cleanup handler
    const cleanup = () => {
      logger.info('🧹 Cleaning up hot reload system...');
      clearInterval(interval);
      hotReload.destroy();
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    };

    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);

    // Graceful shutdown handling
    process.on('exit', (code) => {
      logger.info(`Process exiting with code: ${code}`);
      hotReload.destroy();
    });

    logger.info('✅ Enhanced keep-alive system ready');

    return server;
  } catch (error) {
    logger.error('❌ Enhanced server initialization error:', error);
    process.exit(1);
  }
}

// Export for use in development
export default runHotReloadApp;

// Auto-run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runHotReloadApp().catch((error) => {
    logger.error('Failed to start enhanced server:', error);
    process.exit(1);
  });
}
