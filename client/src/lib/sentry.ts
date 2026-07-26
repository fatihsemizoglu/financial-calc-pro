/**
 * Sentry configuration for client-side error tracking
 */
import * as Sentry from '@sentry/react';

export function initClientSentry(): void {
  Sentry.init({
    dsn: 'https://0be84a586dc3950252ecb92198276af4@o4511559501545472.ingest.de.sentry.io/4511802191052880',
    dataCollection: {
      // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
      // https://docs.sentry.io/platforms/javascript/guides/react/configuration/options/#dataCollection
      // userInfo: false,
      // httpBodies: []
    },
  });

  if (import.meta.env.DEV) {
    console.info('[Sentry] Client-side Sentry initialized');
  }
}

/**
 * Manually capture an exception from the client side
 */
export function captureClientException(error: Error, context?: Record<string, unknown>): void {
  Sentry.withScope((scope) => {
    if (context) {
      scope.setExtras(context);
    }
    Sentry.captureException(error);
  });
}

/**
 * Set the current user context for Sentry (client-side)
 */
export function setClientSentryUser(user: { id: string; email?: string } | null): void {
  if (user) {
    Sentry.setUser({
      id: user.id,
      email: user.email,
    });
  } else {
    Sentry.setUser(null);
  }
}

export { Sentry };
