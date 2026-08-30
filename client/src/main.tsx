import React from 'react';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import App from './App';
import { initClientSentry } from './lib/sentry';
import './index.css';

// Async-load Google Fonts (all four families stay because the theme settings
// let admins pick Manrope / Fraunces / JetBrains Mono / Inter).
// Loading is non-blocking and CSP-safe: the link + onload handler are created
// via JS rather than inline HTML attributes, which helmet's strict script-src
// (no 'unsafe-inline') would otherwise block.
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,300..900,0..100&family=Inter:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';
if (typeof document !== 'undefined') {
  const fontsLink = document.createElement('link');
  fontsLink.rel = 'stylesheet';
  fontsLink.href = FONTS_URL;
  // media="print" is never used for rendering, so the browser fetches it
  // without blocking first paint; switch to 'all' once it has loaded.
  fontsLink.media = 'print';
  fontsLink.onload = () => {
    fontsLink.media = 'all';
  };
  document.head.appendChild(fontsLink);
}

// Initialize Sentry (only if VITE_SENTRY_DSN is set)
if (import.meta.env.VITE_SENTRY_DSN) {
  initClientSentry();
}

// Optional GA4 integration: load gtag.js ONLY when a real Measurement ID is
// configured via VITE_GA_MEASUREMENT_ID. Without the env var, no third-party
// script is loaded at all. useSEO() emits the per-page 'config' call.
const gaMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
if (gaMeasurementId && typeof document !== 'undefined' && typeof window !== 'undefined') {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // Stub so events fired before the library loads are queued in dataLayer;
  // gtag.js replaces this with its real implementation once it loads.
  window.gtag = (...args: unknown[]) => {
    w.dataLayer!.push(args);
  };
  window.gtag('js', new Date());

  const gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(String(gaMeasurementId))}`;
  document.head.appendChild(gaScript);
}

// Web Vitals → GA4: LCP/INP/CLS/FCP/TTFB real-user monitoring. Reports only
// when GA4 is configured; otherwise the (~1.5 KB gz) module is still lazy —
// importing it here keeps it out of the critical path.
if (gaMeasurementId && typeof window !== 'undefined') {
  import('web-vitals').then(({ onLCP, onINP, onCLS, onFCP, onTTFB }) => {
    const report = (metric: { name: string; value: number; id: string; rating?: string }) => {
      try {
        window.gtag?.('event', metric.name, {
          value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
          metric_id: metric.id,
          metric_rating: metric.rating,
          non_interaction: true,
        });
      } catch {
        // analytics hataları UX'i bozmamalı
      }
    };
    onLCP(report);
    onINP(report);
    onCLS(report);
    onFCP(report);
    onTTFB(report);
  });
}

// Static OG tags live in index.html so non-JS social scrapers (WhatsApp,
// Telegram, etc.) see a valid card. react-helmet-async only manages tags it
// rendered itself (marked with data-rh) and leaves our static metas in place,
// so once the app runs we must remove them — otherwise every JS-rendered page
// would carry two sets of og:* tags, and crawlers that read the first
// occurrence would show the homepage card on every page.
if (typeof document !== 'undefined') {
  document.querySelectorAll('meta[property^="og:"]').forEach((meta) => {
    if (!meta.hasAttribute('data-rh')) meta.remove();
  });
}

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
