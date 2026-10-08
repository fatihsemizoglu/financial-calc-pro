// Env, diğer import'lar değerlendirilmeden ÖNCE yüklenmeli (bkz. server/lib/env.ts).
// Aksi halde ./app grafiğindeki modüller (örn. lib/auth.ts) JWT_SECRET'i okuyamaz.
import './lib/env.js';

import { nanoid } from 'nanoid';
import fs from 'node:fs';
import path from 'node:path';
import { type Server } from 'node:http';

import { logger } from './lib/logger.js';

logger.info('CWD:', { cwd: process.cwd() });

import express, { type Express } from 'express';
import { createServer as createViteServer, createLogger } from 'vite';

import viteConfig from '../vite.config.js';
import runApp from './app';

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('❌ Unhandled Rejection at:', { promise, reason });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('❌ Uncaught Exception:', error);
});

export async function setupVite(app: Express, server: Server) {
  logger.info('📦 Setting up Vite...');
  // server is intentionally accepted for API parity with production setup
  void server;
  const viteLogger = createLogger();
  const serverOptions = {
    middlewareMode: true,
    hmr: false, // Disable HMR to stop reload loops
    allowedHosts: true as const,
    watch: {
      usePolling: false,
      interval: 1000,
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
        // process.exit(1);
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

(async () => {
  try {
    logger.info('🚀 Starting application setup...');
    const server = await runApp(setupVite);
    logger.info('✅ Application setup complete, server should be running');

    // Keep process alive with interval and server reference
    logger.info('⏰ Setting up keep-alive interval...');
    const interval = setInterval(() => {
      logger.debug('🔄 Keep-alive tick');
    }, 30000); // Her 30 saniyede bir tick

    // Prevent Node from exiting while server is running
    process.on('SIGINT', () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      clearInterval(interval);
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    logger.info('✅ Keep-alive interval set, process should stay running');
  } catch (error) {
    logger.error('❌ Server initialization error:', error);
    process.exit(1);
  }
})();
