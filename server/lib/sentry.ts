/**
 * Sentry configuration for server-side error tracking
 */
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';
import type { Application, Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { logger } from './logger.js';

const SENTRY_DSN =
  'https://0be84a586dc3950252ecb92198276af4@o4511559501545472.ingest.de.sentry.io/4511802191052880';

export function initSentry(): void {
  const environment = process.env.NODE_ENV || 'development';

  Sentry.init({
    dsn: SENTRY_DSN,
    environment,
    integrations: [
      // Enable profiling for performance monitoring
      nodeProfilingIntegration(),
    ],
    // Performance Monitoring
    tracesSampleRate: environment === 'production' ? 0.2 : 1.0,
    // Profile sampling rate (relative to traces)
    profilesSampleRate: environment === 'production' ? 0.1 : 1.0,
    // Enable debug mode in development
    debug: environment === 'development',
    // Release version
    release: `financialcalcpro@${process.env.npm_package_version || '1.0.0'}`,
    denyUrls: [],
    beforeSend(event) {
      // Sanitize sensitive data before sending
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
        delete event.request.headers['Cookie'];
        delete event.request.headers['X-CSRF-Token'];
      }
      return event;
    },
  });

  logger.info('Sentry initialized for server');
}

/**
 * Setup Sentry request handler as Express middleware
 * Must be the first middleware in the pipeline
 */
export function setupSentryRequestHandler(app: Application): void {
  if (typeof Sentry.setupExpressErrorHandler === 'function') {
    Sentry.setupExpressErrorHandler(app);
    logger.info('Sentry Express error handler registered');
  }
}

/**
 * Express error handler that captures errors with Sentry
 */
export function sentryErrorHandler(): ErrorRequestHandler {
  return (_err: unknown, _req: Request, _res: Response, _next: NextFunction): void => {
    // Sentry already handles errors via setupExpressErrorHandler
    // This is a fallback to ensure error propagates
    _next(_err);
  };
}

/**
 * Manually capture an exception with additional context
 */
export function captureException(error: Error, context?: Record<string, unknown>): void {
  Sentry.withScope((scope) => {
    if (context) {
      scope.setExtras(context);
    }
    Sentry.captureException(error);
  });
}

/**
 * Set the current user context for Sentry
 */
export function setSentryUser(user: { id: string; email?: string; role?: string }): void {
  Sentry.setUser({
    id: user.id,
    email: user.email,
    role: user.role,
  });
}

/**
 * Clear the current user context
 */
export function clearSentryUser(): void {
  Sentry.setUser(null);
}

export { Sentry };
