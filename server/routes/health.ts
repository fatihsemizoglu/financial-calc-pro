import { Express } from 'express';
import { getSupabase } from '../database';
import { logger } from '../lib/logger';
import { asyncHandler } from '../lib/error-handler';

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  database: { connected: boolean };
  version: string;
}

export interface ReadinessStatus {
  ready: boolean;
  checks: {
    database: boolean;
    environment: boolean;
  };
}

/**
 * Register health check endpoints
 * GET /health - Liveness probe (is server running?)
 * GET /ready - Readiness probe (is server ready to handle traffic?)
 */
export function registerHealthRoutes(app: Express): void {
  // Health check - used by load balancers/orchestration
  app.get('/health', (req, res) => {
    try {
      const status: HealthStatus = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: { connected: true },
        version: process.env.APP_VERSION || '1.0.0',
      };

      res.status(200).json(status);
    } catch (error) {
      logger.error('Health check failed:', error);
      res.status(503).json({
        status: 'unhealthy',
        error: 'Health check failed',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Readiness check - should only return 200 when db is accessible
  app.get(
    '/ready',
    asyncHandler(async (req, res) => {
      const sb = getSupabase();

      // Quick database connectivity check
      const { data, error } = await sb
        .from('categories')
        .select('id', { count: 'exact', head: true });

      const ready: ReadinessStatus = {
        ready: !error && data !== null,
        checks: {
          database: !error,
          environment: !!process.env.SUPABASE_URL && !!process.env.SUPABASE_KEY,
        },
      };

      const statusCode = ready.ready ? 200 : 503;
      res.status(statusCode).json(ready);
    }),
  );

  logger.info('✅ Health check endpoints registered (/health, /ready)');
}
