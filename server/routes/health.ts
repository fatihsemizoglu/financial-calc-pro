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

      // Quick database connectivity check.
      // NOTE: with `head: true` PostgREST ALWAYS returns data: null (only the
      // exact count is populated) — the readiness flag must test `count`,
      // not `data`, or /ready would never flip to 200 and Docker healthchecks
      // would perpetually restart the container.
      const { count, error } = await sb
        .from('categories')
        .select('id', { count: 'exact', head: true });

      // Match the key resolution used by server/database.ts
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
      const ready: ReadinessStatus = {
        ready: !error && count !== null,
        checks: {
          database: !error,
          environment: !!process.env.SUPABASE_URL && !!supabaseKey,
        },
      };

      const statusCode = ready.ready ? 200 : 503;
      res.status(statusCode).json(ready);
    }),
  );

  logger.info('✅ Health check endpoints registered (/health, /ready)');
}
