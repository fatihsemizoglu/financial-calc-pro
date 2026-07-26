import React from 'react';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import App from './App';
import { initClientSentry } from './lib/sentry';
import './index.css';

// Initialize Sentry (only if VITE_SENTRY_DSN is set)
initClientSentry();

// Set Turkish locale for proper date/number formatting
document.documentElement.lang = 'tr-TR';
document.documentElement.setAttribute('xml:lang', 'tr-TR');

// Service Worker registration
if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Dev: unregister any existing service workers to prevent reload loops
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister();
      });
    });

    // Also clear all caches
    if ('caches' in window) {
      caches.keys().then((cacheNames) => {
        cacheNames.forEach((cacheName) => {
          caches.delete(cacheName);
        });
      });
    }
  } else {
    // Production: register service worker for offline support & push notifications
    navigator.serviceWorker.register('/sw.js');
  }
}

createRoot(document.getElementById('root')!).render(
  <Sentry.ErrorBoundary
    fallback={({ error, resetError }) => {
      const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-8">
          <div className="max-w-md rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
            <h2 className="mb-2 text-xl font-semibold text-destructive">Bir Hata Oluştu</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Uygulama beklenmeyen bir hatayla karşılaştı. Lütfen sayfayı yenileyip tekrar deneyin.
            </p>
            {import.meta.env.DEV && (
              <pre className="mb-4 max-h-32 overflow-auto rounded bg-muted p-3 text-left text-xs text-muted-foreground">
                {errorMessage}
              </pre>
            )}
            <button
              onClick={() => resetError()}
              className="rounded bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      );
    }}
  >
    <App />
  </Sentry.ErrorBoundary>,
);
