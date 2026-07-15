/**
 * Server Performance Monitoring System
 * Tracks request metrics, memory usage, and system health
 */

import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { logger } from './logger.js';

// Request tracking interface
interface RequestMetrics {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  timestamp: number;
  userAgent?: string;
  ip?: string;
}

// Performance stats interface
interface PerformanceStats {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageDuration: number;
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    external: number;
    unit: string;
  };
  uptime: {
    seconds: number;
    formatted: string;
  };
  endpoints: Record<
    string,
    {
      requests: number;
      avgDuration: number;
      errorRate: number;
    }
  >;
}

// Rolling window for metrics (last 1000 requests)
const requestHistory: RequestMetrics[] = [];
const MAX_HISTORY = 1000;

// Endpoint tracking
const endpointStats = new Map<
  string,
  { requests: number; totalDuration: number; errors: number }
>();

/**
 * Middleware to track request performance
 */
export function performanceMonitor(req: Request, res: Response, next: NextFunction): void {
  const requestId = (req.headers['x-request-id'] as string) || randomUUID();
  const startTime = process.hrtime.bigint();

  // Add request ID to headers
  res.setHeader('X-Request-ID', requestId);

  // Store start time on res.locals for response time calculation
  res.locals.requestId = requestId;
  res.locals.startTime = startTime;

  next();
}

/**
 * Calculate and log response time
 */
export function responseTimeLogger(req: Request, res: Response, next: NextFunction): void {
  const startTime = process.hrtime.bigint();

  // Log response when finished
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1e6; // Convert to ms

    const metrics: RequestMetrics = {
      id: res.locals.requestId || randomUUID(),
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: Math.round(duration * 100) / 100,
      timestamp: Date.now(),
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.socket.remoteAddress,
    };

    // Add to history
    addRequestMetrics(metrics);

    // Log slow requests
    if (duration > 1000) {
      logger.warn(`🐌 Slow request: ${req.method} ${req.path} took ${duration.toFixed(2)}ms`);
    }
  });

  next();
}

/**
 * Add request metrics to history
 */
function addRequestMetrics(metrics: RequestMetrics): void {
  requestHistory.push(metrics);

  // Maintain rolling window
  if (requestHistory.length > MAX_HISTORY) {
    requestHistory.shift();
  }

  // Update endpoint stats
  const endpoint = `${metrics.method} ${metrics.path}`;
  const existing = endpointStats.get(endpoint) || { requests: 0, totalDuration: 0, errors: 0 };
  existing.requests++;
  existing.totalDuration += metrics.duration;
  if (metrics.statusCode >= 400) {
    existing.errors++;
  }
  endpointStats.set(endpoint, existing);
}

/**
 * Get current memory usage
 */
export function getMemoryUsage(): PerformanceStats['memory'] {
  const used = process.memoryUsage();

  return {
    heapUsed: Math.round((used.heapUsed / 1024 / 1024) * 100) / 100,
    heapTotal: Math.round((used.heapTotal / 1024 / 1024) * 100) / 100,
    external: Math.round((used.external / 1024 / 1024) * 100) / 100,
    unit: 'MB',
  };
}

/**
 * Get formatted uptime
 */
export function getUptime(): PerformanceStats['uptime'] {
  const seconds = Math.floor(process.uptime());

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return {
    seconds,
    formatted: `${hours}h ${minutes}m ${secs}s`,
  };
}

/**
 * Get overall performance statistics
 */
export function getPerformanceStats(): PerformanceStats {
  const recentRequests = requestHistory;

  const successful = recentRequests.filter((r) => r.statusCode < 400);
  const failed = recentRequests.filter((r) => r.statusCode >= 400);

  const totalDuration = recentRequests.reduce((sum, r) => sum + r.duration, 0);
  const avgDuration = recentRequests.length > 0 ? totalDuration / recentRequests.length : 0;

  // Convert endpoint stats to object
  const endpoints: Record<string, { requests: number; avgDuration: number; errorRate: number }> =
    {};
  endpointStats.forEach((stats, endpoint) => {
    endpoints[endpoint] = {
      requests: stats.requests,
      avgDuration: Math.round((stats.totalDuration / stats.requests) * 100) / 100,
      errorRate: Math.round((stats.errors / stats.requests) * 10000) / 100,
    };
  });

  return {
    requests: {
      total: recentRequests.length,
      successful: successful.length,
      failed: failed.length,
      averageDuration: Math.round(avgDuration * 100) / 100,
    },
    memory: getMemoryUsage(),
    uptime: getUptime(),
    endpoints,
  };
}

/**
 * Get recent error logs
 */
export function getRecentErrors(limit: number = 20): RequestMetrics[] {
  return requestHistory
    .filter((r) => r.statusCode >= 400)
    .slice(-limit)
    .reverse();
}

/**
 * Get slow requests
 */
export function getSlowRequests(thresholdMs: number = 500, limit: number = 10): RequestMetrics[] {
  return requestHistory
    .filter((r) => r.duration > thresholdMs)
    .sort((a, b) => b.duration - a.duration)
    .slice(0, limit);
}

/**
 * Health check endpoint
 */
export function healthCheck(): {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    memory: boolean;
    uptime: boolean;
    recentErrors: boolean;
  };
  stats: PerformanceStats;
} {
  const memory = getMemoryUsage();
  const uptime = getUptime();
  const errors = getRecentErrors(5);

  const checks = {
    memory: memory.heapUsed < 500, // Less than 500MB
    uptime: uptime.seconds > 0,
    recentErrors: errors.length < 10,
  };

  const allHealthy = Object.values(checks).every((v) => v);
  const hasWarnings = Object.values(checks).some((v) => !v);

  let status: 'healthy' | 'degraded' | 'unhealthy';
  if (allHealthy) {
    status = 'healthy';
  } else if (hasWarnings) {
    status = 'degraded';
  } else {
    status = 'unhealthy';
  }

  return {
    status,
    timestamp: new Date().toISOString(),
    checks,
    stats: getPerformanceStats(),
  };
}

/**
 * Request timing helper for manual measurements
 */
export function startTimer(): () => { duration: number; stop: () => { duration: number } } {
  const start = process.hrtime.bigint();

  return () => {
    const end = process.hrtime.bigint();
    const duration = Number(end - start) / 1e6;

    return {
      duration: Math.round(duration * 100) / 100,
      stop: () => ({ duration }),
    };
  };
}

/**
 * Format bytes to human readable
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Log performance summary
 */
export function logPerformanceSummary(): void {
  const stats = getPerformanceStats();

  logger.info('\n📊 === Performance Summary ===');
  logger.info(`🕐 Uptime: ${stats.uptime.formatted}`);
  logger.info(
    `💾 Memory: ${stats.memory.heapUsed}${stats.memory.unit} / ${stats.memory.heapTotal}${stats.memory.unit}`,
  );
  logger.info(
    `📈 Requests: ${stats.requests.total} (${stats.requests.successful} OK, ${stats.requests.failed} errors)`,
  );
  logger.info(`⏱️  Avg Response: ${stats.requests.averageDuration}ms`);

  // Top 5 endpoints by request count
  const topEndpoints = Object.entries(stats.endpoints)
    .sort((a, b) => b[1].requests - a[1].requests)
    .slice(0, 5);

  if (topEndpoints.length > 0) {
    logger.info('\n🔝 Top Endpoints:');
    topEndpoints.forEach(([endpoint, data]) => {
      logger.info(
        `   ${endpoint}: ${data.requests} reqs, ${data.avgDuration}ms avg, ${data.errorRate}% errors`,
      );
    });
  }

  logger.info('============================\n');
}

export default {
  performanceMonitor,
  responseTimeLogger,
  getPerformanceStats,
  getRecentErrors,
  getSlowRequests,
  healthCheck,
  startTimer,
  formatBytes,
  logPerformanceSummary,
};
