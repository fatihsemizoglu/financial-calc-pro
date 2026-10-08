import express, { type Express } from 'express';

import { logger } from './lib/logger.js';

/**
 * Test routes for hot reload demonstration
 * Modify these routes and save to see hot reload in action
 */

export function registerTestRoutes(app: Express) {
  const router = express.Router();

  // Test route 1: Simple GET endpoint
  router.get('/test-hot-reload', (req, res) => {
    res.json({
      message: 'Hot reload test route working!',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
    });
  });

  // Test route 2: Dynamic response based on query params
  router.get('/test-hot-reload/:id', (req, res) => {
    const { id } = req.params;
    res.json({
      message: `Hot reload test with ID: ${id}`,
      timestamp: new Date().toISOString(),
      queryParams: req.query,
      uptime: process.uptime(),
    });
  });

  // Test route 3: POST endpoint
  router.post('/test-hot-reload', (req, res) => {
    res.json({
      message: 'POST request handled via hot reload!',
      receivedData: req.body,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Test route 4: Error handling
  router.get('/test-error', (req, res) => {
    const shouldError = req.query.error === 'true';
    if (shouldError) {
      throw new Error('Test error for hot reload error handling');
    }
    res.json({
      message: 'No error occurred',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Test route 5: Database simulation (mock)
  router.get('/test-database', async (req, res) => {
    try {
      // Simulate database operation
      const data = {
        id: 'test-' + Date.now(),
        value: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
      };

      res.json({
        message: 'Database operation successful!',
        data,
        uptime: process.uptime(),
      });
    } catch (error) {
      res.status(500).json({
        message: 'Database operation failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        uptime: process.uptime(),
      });
    }
  });

  // Mount the router
  app.use('/api', router);

  logger.info('🔥 Test hot reload routes registered');
}
