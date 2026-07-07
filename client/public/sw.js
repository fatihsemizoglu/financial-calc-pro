// FinancialCalcPro Service Worker - Offline Cache
// Version: 3.0
const CACHE_VERSION = 'fcp-v3';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-${CACHE_VERSION}`;
const API_CACHE = `api-${CACHE_VERSION}`;

// Max entries per cache (LRU eviction)
const MAX_DYNAMIC = 50;
const MAX_API = 100;

// Core shell files to pre-cache
const PRECACHE_URLS = [
  '/',
  '/hesaplamalar',
  '/birim-donusum',
  '/blog',
  '/iletisim',
  '/favicon.png',
  '/logo.png',
];

// ── Install: pre-cache shell ──────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then(async (cache) => {
        const results = await Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(url).catch(() => {
              console.warn('[SW] Failed to precache:', url);
            }),
          ),
        );
        const failed = results.filter((r) => r.status === 'rejected').length;
        if (failed > 0) console.warn(`[SW] ${failed} URLs failed to precache`);
      })
      .then(() => self.skipWaiting()),
  );
});

// ── Activate: clean old caches ────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => !name.endsWith(CACHE_VERSION))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ── Fetch: network-first for API, cache-first for static ──────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip cross-origin requests that are not same-origin
  if (url.origin !== location.origin) return;

  // API routes: network-first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstWithCache(request, API_CACHE, MAX_API));
    return;
  }

  // Static assets (JS, CSS, images): cache-first with network fallback
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirstWithNetwork(request, STATIC_CACHE));
    return;
  }

  // HTML pages: network-first with cache fallback (offline page support)
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithCache(request, DYNAMIC_CACHE, MAX_DYNAMIC));
    return;
  }

  // Default: network-first
  event.respondWith(networkFirstWithCache(request, DYNAMIC_CACHE, MAX_DYNAMIC));
});

// ── Strategies ────────────────────────────────────────────────────────

/** Cache-first, fallback to network */
async function cacheFirstWithNetwork(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
      trimCache(cacheName, 200); // Static can grow
    }
    return response;
  } catch {
    // Offline and not cached
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

/** Network-first, fallback to cache */
async function networkFirstWithCache(request, cacheName, maxEntries) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
      trimCache(cacheName, maxEntries);
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;

    // For HTML requests, return cached shell page (SPA router handles it)
    if (request.headers.get('accept')?.includes('text/html')) {
      const shell = await caches.match('/');
      if (shell) return shell;
    }

    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

/** Trim cache to max entries (FIFO) */
async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    // Delete oldest entries
    const excess = keys.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  }
}

function isStaticAsset(pathname) {
  return /\.(js|css|woff2?|ttf|eot|svg|png|jpe?g|gif|webp|ico)(\?.*)?$/i.test(pathname);
}

// ── Push: receive push notifications ──────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const {
      title,
      body,
      icon,
      badge,
      tag,
      url,
      requireInteraction,
      silent,
      data: extraData,
    } = data;

    const options = {
      body: body || '',
      icon: icon || '/favicon.png',
      badge: badge || '/favicon.png',
      tag: tag || 'default',
      data: {
        url: url || '/',
        ...(extraData || {}),
      },
      requireInteraction: requireInteraction || false,
      silent: silent || false,
      vibrate: [200, 100, 200],
      actions: [
        {
          action: 'open',
          title: 'Görüntüle',
        },
        {
          action: 'close',
          title: 'Kapat',
        },
      ],
    };

    event.waitUntil(self.registration.showNotification(title || 'FinancialCalcPro', options));
  } catch (err) {
    console.error('[SW] Failed to parse push data:', err);
    event.waitUntil(
      self.registration.showNotification('FinancialCalcPro', {
        body: 'Yeni bir bildirim var.',
        icon: '/favicon.png',
        badge: '/favicon.png',
      }),
    );
  }
});

// ── Notification Click: handle user interaction ──────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrlToOpen = event.notification.data?.url || '/';
  const urlToOpen = new URL(rawUrlToOpen, self.location.origin).href;

  if (event.action === 'close') {
    return;
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // If a window tab already has the URL focused, focus it
      for (const client of windowClients) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    }),
  );
});

// ── Notification Close: track when notification is dismissed ──────────
self.addEventListener('notificationclose', (event) => {
  // Could send analytics about dismissed notifications
  console.log('[SW] Notification dismissed:', event.notification.tag);
});

// ── Message: manual cache management ──────────────────────────────────
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data?.type === 'CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then((names) => Promise.all(names.map((name) => caches.delete(name)))),
    );
  }
});
