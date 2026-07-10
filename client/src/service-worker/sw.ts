/// <reference lib="webworker" />
/// <reference types="vite-plugin-pwa/client" />

declare const self: ServiceWorkerGlobalScope;

const CACHE_VERSION = 'fcp-v6';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-${CACHE_VERSION}`;
const API_CACHE = `api-${CACHE_VERSION}`;

const MAX_DYNAMIC = 50;
const MAX_API = 100;

const PRECACHE_ENTRIES = self.__WB_MANIFEST;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then(async (cache) => {
        const urls = PRECACHE_ENTRIES.map((entry) => {
          if (typeof entry === 'string') return entry;
          return entry.url;
        });
        const results = await Promise.allSettled(
          urls.map((url) =>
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

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstWithCache(request, API_CACHE, MAX_API));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithCache(request, DYNAMIC_CACHE, MAX_DYNAMIC));
    return;
  }

  event.respondWith(networkFirstWithCache(request, DYNAMIC_CACHE, MAX_DYNAMIC));
});

async function staleWhileRevalidate(request: Request, cacheName: string): Promise<Response> {
  const cached = await caches.match(request);

  const fetchPromise = fetch(request)
    .then(async (response) => {
      if (response.ok) {
        const cache = await caches.open(cacheName);
        cache.put(request, response.clone());
        trimCache(cacheName, 200);
      }
      return response;
    })
    .catch(() => undefined as Response | undefined);

  if (cached) {
    fetchPromise.catch(() => {});
    return cached;
  }

  const networkResponse = await fetchPromise;
  if (networkResponse) return networkResponse;

  const offlinePage = await caches.match('/offline.html');
  if (offlinePage) return offlinePage;
  return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
}

async function networkFirstWithCache(
  request: Request,
  cacheName: string,
  maxEntries: number,
): Promise<Response> {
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

    if (request.headers.get('accept')?.includes('text/html')) {
      const shell = await caches.match('/');
      if (shell) return shell;
    }

    const offlinePage = await caches.match('/offline.html');
    if (offlinePage) return offlinePage;
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

async function trimCache(cacheName: string, maxEntries: number) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  }
}

function isStaticAsset(pathname: string): boolean {
  return /\.(js|css|woff2?|ttf|eot|svg|png|jpe?g|gif|webp|ico)(\?.*)?$/i.test(pathname);
}

self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json() as {
      title?: string;
      body?: string;
      icon?: string;
      badge?: string;
      tag?: string;
      url?: string;
      requireInteraction?: boolean;
      silent?: boolean;
      data?: Record<string, unknown>;
    };

    const options: NotificationOptions = {
      body: data.body || '',
      icon: data.icon || '/favicon.png',
      badge: data.badge || '/favicon.png',
      tag: data.tag || 'default',
      data: {
        url: data.url || '/',
        ...(data.data || {}),
      },
      requireInteraction: data.requireInteraction || false,
      silent: data.silent || false,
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

    event.waitUntil(self.registration.showNotification(data.title || 'FinancialCalcPro', options));
  } catch {
    event.waitUntil(
      self.registration.showNotification('FinancialCalcPro', {
        body: 'Yeni bir bildirim var.',
        icon: '/favicon.png',
        badge: '/favicon.png',
      }),
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrlToOpen = (event.notification.data as { url?: string })?.url || '/';
  const urlToOpen = new URL(rawUrlToOpen, self.location.origin).href;

  if (event.action === 'close') return;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    }),
  );
});

self.addEventListener('notificationclose', () => {});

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
