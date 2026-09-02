import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import EmbedWidget from './pages/EmbedWidget';

/**
 * Minimal entry point for the embeddable iframe widget (/embed/:slug).
 *
 * Unlike main.tsx this entry deliberately does NOT load:
 *  - Google Fonts (4 families), Sentry, GA4, Service Worker
 *  - the full App provider tree (auth/theme/SEO/social/...)
 *
 * The early data fetch kicked off in embed.html resolves before render, and
 * its payload is seeded into the same React Query cache (identical query key
 * as EmbedWidget uses), so EmbedWidget's useQuery finds the data instantly
 * and never issues a second request. If the early fetch fails, EmbedWidget
 * still works — its own query simply fetches normally.
 */
async function bootstrap() {
  const slug = window.location.pathname.split('/').filter(Boolean)[1] || '';
  const early = (window as unknown as { __FCP_EMBED_DATA__?: Promise<unknown> }).__FCP_EMBED_DATA__;

  let data: unknown = null;
  if (early) {
    try {
      // The request started at HTML-parse time, so by now it is usually
      // already resolved — awaiting it here costs ~0 ms and guarantees the
      // cache is seeded BEFORE EmbedWidget mounts (no duplicate request).
      data = await early;
    } catch {
      data = null; // fall through: EmbedWidget's own query takes over
    }
  }
  if (data && slug) {
    queryClient.setQueryData([`/api/calculations/${slug}`], data);
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <EmbedWidget />
      </QueryClientProvider>
    </StrictMode>,
  );
}

void bootstrap();
