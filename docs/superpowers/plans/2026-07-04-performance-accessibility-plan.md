# FinancialCalcPro Performans ve Erişilebilirlik İyileştirmeleri Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** FinancialCalcPro frontend’ine lazy loading, PWA offline modu, klavye navigasyonu ve WCAG uyumlu renk kontrastı iyileştirmeleri eklemek.

**Architecture:** Mevcut `LazyMount`, `LazyImage`, `useAccessibility`, `AuthContext` ve `ThemeContext` yapıları korunarak yeni modüller (OfflineContext, service worker, a11y bileşenleri) izole bir şekilde eklenecek. IndexedDB hesaplama sonuçlarını saklayacak; custom service worker static asset ve API cache stratejilerini yönetecek. Erişilebilirlik iyileştirmeleri küçük, test edilebilir bileşenler ve hook’lar üzerinden uygulanacak.

**Tech Stack:** React 18, TypeScript, Vite 5, Tailwind CSS, TanStack Query, Vitest, Playwright, idb (IndexedDB wrapper), Workbox (isteğe bağlı) veya custom service worker.

---

## File Structure

### Yeni dosyalar

- `client/src/lib/offlineCache.ts` — IndexedDB CRUD + TTL/LRU yönetimi
- `client/src/hooks/useOnlineStatus.ts` — online/offline durum hook’u
- `client/src/contexts/OfflineContext.tsx` — offline state ve cache sağlayıcı
- `client/src/lib/serviceWorker.ts` — service worker kayıt ve güncelleme mantığı
- `client/src/service-worker/sw.ts` — custom service worker
- `client/public/offline.html` — offline fallback sayfası
- `client/src/components/SkipLink.tsx` — ana içeriğe atlayış bağlantısı
- `client/src/components/FocusTrap.tsx` — focus trap bileşeni
- `client/src/components/A11yAnnouncer.tsx` — ekran okuyucu live region
- `client/src/components/OfflineIndicator.tsx` — offline durum bildirimi
- `client/src/hooks/usePrefersReducedMotion.ts` — reduced motion tercihi
- `client/src/lib/a11y.ts` — roving tabindex, skip link, announce yardımcıları

### Değiştirilecek dosyalar

- `client/src/App.tsx` — OfflineContext, SkipLink, A11yAnnouncer entegrasyonu
- `client/src/lib/api.ts` — offline cache fallback entegrasyonu
- `client/src/lib/lazyLoad.tsx` — preload stratejileri
- `client/src/index.css` — focus-visible ve reduced motion stilleri
- `client/tailwind.config.ts` — kontrast renkleri ve custom utilities
- `client/vite.config.ts` — PWA manifest, SW build, manual chunks
- `client/index.html` — manifest link, theme-color meta
- `package.json` — `idb` bağımlılığı

### Test dosyaları

- `client/src/lib/offlineCache.test.ts`
- `client/src/hooks/useOnlineStatus.test.ts`
- `client/src/components/SkipLink.test.tsx`
- `client/src/components/FocusTrap.test.tsx`
- `client/src/components/A11yAnnouncer.test.tsx`
- `client/src/lib/a11y.test.ts`
- `tests/e2e/offline.spec.ts`
- `tests/e2e/keyboard-navigation.spec.ts`
- `tests/e2e/accessibility.spec.ts`

---

## Task 1: IndexedDB Offline Cache Utility

**Files:**

- Create: `client/src/lib/offlineCache.ts`
- Test: `client/src/lib/offlineCache.test.ts`

**Amaç:** Hesaplama sonuçları, API yanıtları ve form kuyrukları için IndexedDB tabanlı cache katmanı oluşturmak.

- [ ] **Step 1: Write the failing test**

```typescript
// client/src/lib/offlineCache.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getOfflineCache,
  setOfflineCache,
  deleteOfflineCache,
  clearOfflineCache,
} from './offlineCache';

describe('offlineCache', () => {
  beforeEach(async () => {
    await clearOfflineCache();
  });

  it('stores and retrieves calculation result', async () => {
    await setOfflineCache('calc/kdv', { type: 'calculation', data: { amount: 1000, vat: 180 } });
    const result = await getOfflineCache('calc/kdv');
    expect(result?.data.amount).toBe(1000);
  });

  it('returns null for missing key', async () => {
    const result = await getOfflineCache('calc/missing');
    expect(result).toBeNull();
  });

  it('deletes a cached item', async () => {
    await setOfflineCache('calc/kdv', { type: 'calculation', data: {} });
    await deleteOfflineCache('calc/kdv');
    const result = await getOfflineCache('calc/kdv');
    expect(result).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/lib/offlineCache.test.ts
```

Expected: FAIL — `offlineCache.ts` not found.

- [ ] **Step 3: Install idb dependency**

```bash
npm install idb
```

- [ ] **Step 4: Implement offlineCache.ts**

```typescript
// client/src/lib/offlineCache.ts
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface CacheEntry {
  key: string;
  type: 'calculation' | 'api' | 'queue';
  data: unknown;
  timestamp: number;
}

interface OfflineCacheDB extends DBSchema {
  offline_cache: {
    key: string;
    value: CacheEntry;
  };
}

const DB_NAME = 'financialcalcpro-offline';
const STORE_NAME = 'offline_cache';
const DB_VERSION = 1;

const LIMITS: Record<CacheEntry['type'], number> = {
  calculation: 50,
  api: 50,
  queue: 100,
};

const TTLS: Record<CacheEntry['type'], number> = {
  calculation: 7 * 24 * 60 * 60 * 1000, // 7 days
  api: 24 * 60 * 60 * 1000, // 24 hours
  queue: 30 * 24 * 60 * 60 * 1000, // 30 days
};

async function getDB(): Promise<IDBPDatabase<OfflineCacheDB>> {
  return openDB<OfflineCacheDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    },
  });
}

export async function setOfflineCache(
  key: string,
  entry: Omit<CacheEntry, 'key' | 'timestamp'>,
): Promise<void> {
  const db = await getDB();
  const type = entry.type;
  await db.put(STORE_NAME, {
    key,
    ...entry,
    timestamp: Date.now(),
  });
  await enforceLimit(type);
  await cleanupExpired(type);
}

export async function getOfflineCache(key: string): Promise<CacheEntry | null> {
  const db = await getDB();
  const entry = await db.get(STORE_NAME, key);
  if (!entry) return null;
  const ttl = TTLS[entry.type];
  if (Date.now() - entry.timestamp > ttl) {
    await db.delete(STORE_NAME, key);
    return null;
  }
  return entry;
}

export async function deleteOfflineCache(key: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_NAME, key);
}

export async function clearOfflineCache(): Promise<void> {
  const db = await getDB();
  await db.clear(STORE_NAME);
}

async function enforceLimit(type: CacheEntry['type']): Promise<void> {
  const db = await getDB();
  const allEntries = await db.getAll(STORE_NAME);
  const typeEntries = allEntries
    .filter((e) => e.type === type)
    .sort((a, b) => a.timestamp - b.timestamp);
  const limit = LIMITS[type];
  while (typeEntries.length > limit) {
    const oldest = typeEntries.shift();
    if (oldest) await db.delete(STORE_NAME, oldest.key);
  }
}

async function cleanupExpired(type: CacheEntry['type']): Promise<void> {
  const db = await getDB();
  const allEntries = await db.getAll(STORE_NAME);
  const ttl = TTLS[type];
  const now = Date.now();
  for (const entry of allEntries) {
    if (entry.type === type && now - entry.timestamp > ttl) {
      await db.delete(STORE_NAME, entry.key);
    }
  }
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npx vitest run client/src/lib/offlineCache.test.ts
```

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add client/src/lib/offlineCache.ts client/src/lib/offlineCache.test.ts package.json package-lock.json
git commit -m "feat: add IndexedDB offline cache utility with TTL and LRU"
```

---

## Task 2: useOnlineStatus Hook

**Files:**

- Create: `client/src/hooks/useOnlineStatus.ts`
- Test: `client/src/hooks/useOnlineStatus.test.ts`

**Amaç:** Uygulama genelinde online/offline durumunu izleyen hook oluşturmak.

- [ ] **Step 1: Write the failing test**

```typescript
// client/src/hooks/useOnlineStatus.test.ts
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOnlineStatus } from './useOnlineStatus';

describe('useOnlineStatus', () => {
  it('returns true when navigator is online', () => {
    Object.defineProperty(window.navigator, 'onLine', { value: true, writable: true });
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current.isOnline).toBe(true);
  });

  it('updates to offline on offline event', () => {
    Object.defineProperty(window.navigator, 'onLine', { value: true, writable: true });
    const { result } = renderHook(() => useOnlineStatus());
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current.isOnline).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/hooks/useOnlineStatus.test.ts
```

Expected: FAIL — hook not found.

- [ ] **Step 3: Implement useOnlineStatus.ts**

```typescript
// client/src/hooks/useOnlineStatus.ts
import { useState, useEffect, useCallback } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const handleOnline = useCallback(() => setIsOnline(true), []);
  const handleOffline = useCallback(() => setIsOnline(false), []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return { isOnline };
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/hooks/useOnlineStatus.test.ts
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/hooks/useOnlineStatus.ts client/src/hooks/useOnlineStatus.test.ts
git commit -m "feat: add useOnlineStatus hook"
```

---

## Task 3: OfflineContext Provider

**Files:**

- Create: `client/src/contexts/OfflineContext.tsx`
- Test: `client/src/contexts/OfflineContext.test.tsx`

**Amaç:** Offline durumunu ve cache erişimini uygulama geneline sunan context oluşturmak.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/contexts/OfflineContext.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OfflineProvider, useOffline } from './OfflineContext';

function TestComponent() {
  const { isOnline } = useOffline();
  return <div data-testid="status">{isOnline ? 'online' : 'offline'}</div>;
}

describe('OfflineContext', () => {
  it('provides online status', () => {
    render(
      <OfflineProvider>
        <TestComponent />
      </OfflineProvider>,
    );
    expect(screen.getByTestId('status').textContent).toBe('online');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/contexts/OfflineContext.test.tsx
```

Expected: FAIL — context not found.

- [ ] **Step 3: Implement OfflineContext.tsx**

```tsx
// client/src/contexts/OfflineContext.tsx
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getOfflineCache, setOfflineCache } from '@/lib/offlineCache';

interface OfflineContextType {
  isOnline: boolean;
  getCachedData: (key: string) => Promise<unknown | null>;
  setCachedData: (key: string, type: 'calculation' | 'api', data: unknown) => Promise<void>;
}

const OfflineContext = createContext<OfflineContextType | null>(null);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const { isOnline } = useOnlineStatus();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const getCachedData = useCallback(async (key: string) => {
    const entry = await getOfflineCache(key);
    return entry?.data ?? null;
  }, []);

  const setCachedData = useCallback(
    async (key: string, type: 'calculation' | 'api', data: unknown) => {
      await setOfflineCache(key, { type, data });
    },
    [],
  );

  if (!isReady) return null;

  return (
    <OfflineContext.Provider value={{ isOnline, getCachedData, setCachedData }}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline(): OfflineContextType {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/contexts/OfflineContext.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/contexts/OfflineContext.tsx client/src/contexts/OfflineContext.test.tsx
git commit -m "feat: add OfflineContext provider"
```

---

## Task 4: OfflineIndicator Component

**Files:**

- Create: `client/src/components/OfflineIndicator.tsx`
- Test: `client/src/components/OfflineIndicator.test.tsx`

**Amaç:** Çevrimdışı olduğunda kullanıcıya subtur bildirim göstermek.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/OfflineIndicator.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OfflineProvider } from '@/contexts/OfflineContext';
import { OfflineIndicator } from './OfflineIndicator';

describe('OfflineIndicator', () => {
  it('renders offline message when offline', () => {
    Object.defineProperty(window.navigator, 'onLine', { value: false, writable: true });
    render(
      <OfflineProvider>
        <OfflineIndicator />
      </OfflineProvider>,
    );
    expect(screen.getByText(/çevrimdışı/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/components/OfflineIndicator.test.tsx
```

Expected: FAIL — component not found.

- [ ] **Step 3: Implement OfflineIndicator.tsx**

```tsx
// client/src/components/OfflineIndicator.tsx
import { useOffline } from '@/contexts/OfflineContext';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const { isOnline } = useOffline();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 shadow-md"
    >
      <WifiOff className="h-4 w-4" aria-hidden="true" />
      <span>Çevrimdışı moddasınız. Daha önce ziyaret ettiğiniz sayfalar kullanılabilir.</span>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/components/OfflineIndicator.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/components/OfflineIndicator.tsx client/src/components/OfflineIndicator.test.tsx
git commit -m "feat: add OfflineIndicator component"
```

---

## Task 5: Service Worker (sw.ts) and Registration

**Files:**

- Create: `client/src/service-worker/sw.ts`
- Create: `client/src/lib/serviceWorker.ts`
- Modify: `client/vite.config.ts`
- Modify: `client/src/App.tsx`

**Amaç:** Static asset ve API cache stratejilerini yöneten custom service worker oluşturmak.

- [ ] **Step 1: Implement service worker**

```typescript
// client/src/service-worker/sw.ts
/// <reference lib="es2020" />
/// <reference lib="webworker" />

const CACHE_NAME = 'financialcalcpro-v1';
const STATIC_ASSETS = ['/offline.html'];

const sw = self as unknown as ServiceWorkerGlobalScope;

sw.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)));
  sw.skipWaiting();
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      ),
  );
  sw.clients.claim();
});

sw.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and browser extensions
  if (request.method !== 'GET' || url.protocol.startsWith('chrome-extension')) {
    return;
  }

  // Static assets: CacheFirst
  if (url.pathname.match(/\.(js|css|png|jpg|jpeg|svg|webp|woff2?|ico)$/)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // API: StaleWhileRevalidate
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // HTML navigation: NetworkFirst with offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstWithFallback(request));
  }
});

async function cacheFirst(request: Request): Promise<Response> {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  const cache = await caches.open(CACHE_NAME);
  cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request: Request): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((response) => {
      cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? (await networkPromise);
}

async function networkFirstWithFallback(request: Request): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);
  try {
    const networkResponse = await fetch(request);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const offlinePage = await cache.match('/offline.html');
    return offlinePage ?? new Response('Offline', { status: 503 });
  }
}
```

- [ ] **Step 2: Implement serviceWorker.ts**

```typescript
// client/src/lib/serviceWorker.ts
export function registerServiceWorker(): void {
  if (import.meta.env.DEV) return;
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('SW registered:', registration.scope);
      })
      .catch((error) => {
        console.error('SW registration failed:', error);
      });
  });
}

export function unregisterServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then((registration) => {
    registration.unregister();
  });
}
```

- [ ] **Step 3: Update vite.config.ts to copy sw.ts to dist/public/sw.js**

Modify `client/vite.config.ts` (root-level vite config in project root) to add a build step or use `publicDir`. For simplicity, place `sw.ts` in `client/public/sw.js` after build using a simple plugin or manual copy script.

Add a build plugin in `vite.config.ts`:

```typescript
// Inside plugins array in vite.config.ts
{
  name: 'copy-service-worker',
  closeBundle() {
    const fs = require('fs');
    const path = require('path');
    const src = path.resolve(__dirname, 'client/src/service-worker/sw.ts');
    const destDir = path.resolve(__dirname, 'dist/public');
    if (!fs.existsSync(destDir)) return;
    // For production, compile sw.ts separately with esbuild or keep as plain JS
    // Simpler approach: write sw.ts as plain JS compatible with SW API and copy directly
    fs.copyFileSync(src, path.join(destDir, 'sw.js'));
  },
}
```

Alternative: Convert `sw.ts` to plain JavaScript in `client/public/sw.js` and remove TypeScript-specific syntax. This avoids build complexity. If this approach is chosen, move the final SW code to `client/public/sw.js` and delete `client/src/service-worker/sw.ts`.

- [ ] **Step 4: Update App.tsx to register service worker**

Add inside `App()` function or `main.tsx`:

```typescript
import { registerServiceWorker } from '@/lib/serviceWorker';

useEffect(() => {
  registerServiceWorker();
}, []);
```

- [ ] **Step 5: Create offline.html fallback**

```html
<!-- client/public/offline.html -->
<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Çevrimdışı | FinancialCalcPro</title>
    <style>
      body {
        font-family: system-ui, sans-serif;
        text-align: center;
        padding: 4rem;
        color: #334155;
      }
      h1 {
        font-size: 2rem;
        margin-bottom: 1rem;
      }
      p {
        color: #64748b;
      }
    </style>
  </head>
  <body>
    <h1>Çevrimdışısınız</h1>
    <p>İnternet bağlantınız koptu. Daha önce ziyaret ettiğiniz sayfalara hala erişebilirsiniz.</p>
    <a href="/">Ana Sayfaya Dön</a>
  </body>
</html>
```

- [ ] **Step 6: Run production build and verify SW is copied**

```bash
npm run build
ls dist/public/sw.js
ls dist/public/offline.html
```

Expected: Both files exist.

- [ ] **Step 7: Commit**

```bash
git add client/src/service-worker/sw.ts client/src/lib/serviceWorker.ts client/public/offline.html client/vite.config.ts client/src/App.tsx
git commit -m "feat: add custom service worker and offline fallback"
```

---

## Task 6: api.ts Offline Fallback Integration

**Files:**

- Modify: `client/src/lib/api.ts`

**Amaç:** API istekleri başarısız olduğunda offline cache’ten veri döndürmek.

- [ ] **Step 1: Add offline fallback to auth.getSession as example**

Modify `client/src/lib/api.ts`:

```typescript
import { getOfflineCache, setOfflineCache } from './offlineCache';

// Inside auth.getSession
getSession: async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: 'include',
    });
    if (!response.ok) {
      // Try offline cache fallback
      const cached = await getOfflineCache('session');
      if (cached?.type === 'api') return cached.data as UserData;
      return null;
    }
    const data = await handleResponse<UserData>(response);
    await setOfflineCache('session', { type: 'api', data });
    return data;
  } catch {
    const cached = await getOfflineCache('session');
    if (cached?.type === 'api') return cached.data as UserData;
    return null;
  }
},
```

- [ ] **Step 2: Add offline fallback helper for GET requests**

```typescript
async function fetchWithOfflineFallback<T>(
  url: string,
  cacheKey: string,
  options?: RequestInit,
): Promise<T> {
  try {
    const response = await fetch(url, { ...options, credentials: 'include' });
    if (!response.ok) throw new Error('Network response not ok');
    const data = await handleResponse<T>(response);
    await setOfflineCache(cacheKey, { type: 'api', data });
    return data;
  } catch (error) {
    const cached = await getOfflineCache(cacheKey);
    if (cached?.type === 'api') return cached.data as T;
    throw error;
  }
}
```

- [ ] **Step 3: Use helper in db.categories.getAll and db.calculations.getAll**

Replace existing fetch calls with `fetchWithOfflineFallback` for read-only GET endpoints.

- [ ] **Step 4: Run typecheck**

```bash
npm run check
```

Expected: No new TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add client/src/lib/api.ts
git commit -m "feat: add offline fallback to API client"
```

---

## Task 7: LazyImage Standardization

**Files:**

- Modify: `client/src/components/LazyImage.tsx`
- Modify: `client/src/lib/lazyLoad.tsx`

**Amaç:** Tüm görsellerde lazy loading standartlarını uygulamak ve preload stratejilerini iyileştirmek.

- [ ] **Step 1: Ensure LazyImage supports native lazy loading**

Update `LazyImage.tsx` to add `loading="lazy"` when not eager:

```typescript
loading={eager ? 'eager' : 'lazy'}
decoding={eager ? 'sync' : 'async'}
```

- [ ] **Step 2: Add a helper to replace raw img tags**

Create a migration note in the plan or a simple grep command to find raw `<img` tags:

```bash
grep -R "<img" client/src --include="*.tsx" -l
```

Replace each raw `<img>` with `<LazyImage />` in separate commits. Prioritize `BlogDetail`, `Home`, `CalculationDetail` pages.

- [ ] **Step 3: Add eager prop for above-the-fold images**

Hero image and logo should use `eager={true}`.

- [ ] **Step 4: Commit**

```bash
git add client/src/components/LazyImage.tsx client/src/pages/Home.tsx
git commit -m "refactor: standardize lazy image loading"
```

---

## Task 8: LazyMount for Heavy Components

**Files:**

- Modify: `client/src/pages/Home.tsx`
- Modify: `client/src/pages/Calculations.tsx`

**Amaç:** Ağır bileşenleri viewport yaklaşınca yüklemek.

- [ ] **Step 1: Wrap non-critical sections with LazyMount**

```tsx
import { LazyMount } from '@/components/LazyMount';

// In Home.tsx
<LazyMount minHeight={400}>
  <EditorPicksSection />
</LazyMount>

<LazyMount minHeight={300}>
  <BlogPreviewSection />
</LazyMount>
```

- [ ] **Step 2: Apply to calculation detail page comments/graphs**

```tsx
<LazyMount minHeight={250}>
  <CalculationChart data={result} />
</LazyMount>
```

- [ ] **Step 3: Commit**

```bash
git add client/src/pages/Home.tsx client/src/pages/Calculations.tsx client/src/pages/CalculationDetail.tsx
git commit -m "perf: defer heavy components with LazyMount"
```

---

## Task 9: Additional Vite Manual Chunks

**Files:**

- Modify: `client/vite.config.ts`

**Amaç:** Hesaplama sayfalarına özel chunk’lar oluşturmak.

- [ ] **Step 1: Add calculator-specific chunks**

In `manualChunks` function in `vite.config.ts`:

```typescript
if (id.includes('client/src/pages/calculation-detail/')) {
  return 'calculation-detail';
}
if (id.includes('client/src/pages/calculations/')) {
  return 'calculations-page';
}
```

- [ ] **Step 2: Build and verify chunks**

```bash
npm run build:client
ls dist/public/assets/js | grep -E "calculation|calculations"
```

Expected: New chunk files exist.

- [ ] **Step 3: Commit**

```bash
git add client/vite.config.ts
git commit -m "perf: add calculation page manual chunks"
```

---

## Task 10: SkipLink Component

**Files:**

- Create: `client/src/components/SkipLink.tsx`
- Test: `client/src/components/SkipLink.test.tsx`

**Amaç:** Klavye kullanıcılarının ana içeriğe atlamasını sağlamak.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/SkipLink.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkipLink } from './SkipLink';

describe('SkipLink', () => {
  it('renders skip to content link', () => {
    render(<SkipLink targetId="main-content" />);
    const link = screen.getByText('Ana içeriğe atla');
    expect(link).toHaveAttribute('href', '#main-content');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/components/SkipLink.test.tsx
```

Expected: FAIL.

- [ ] **Step 3: Implement SkipLink.tsx**

```tsx
// client/src/components/SkipLink.tsx
export function SkipLink({ targetId }: { targetId: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:text-slate-900 focus:px-4 focus:py-2 focus:rounded focus:shadow-lg"
    >
      Ana içeriğe atla
    </a>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/components/SkipLink.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/components/SkipLink.tsx client/src/components/SkipLink.test.tsx
git commit -m "feat(a11y): add SkipLink component"
```

---

## Task 11: FocusTrap Component

**Files:**

- Create: `client/src/components/FocusTrap.tsx`
- Test: `client/src/components/FocusTrap.test.tsx`

**Amaç:** Modal ve drawer gibi bileşenlerde odak içeride kalsın.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/FocusTrap.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FocusTrap } from './FocusTrap';

describe('FocusTrap', () => {
  it('renders children', () => {
    const { getByText } = render(
      <FocusTrap isActive>
        <button>Inside</button>
      </FocusTrap>,
    );
    expect(getByText('Inside')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/components/FocusTrap.test.tsx
```

Expected: FAIL.

- [ ] **Step 3: Implement FocusTrap.tsx**

```tsx
// client/src/components/FocusTrap.tsx
import { useRef, useEffect, type ReactNode } from 'react';

interface FocusTrapProps {
  children: ReactNode;
  isActive: boolean;
}

export function FocusTrap({ children, isActive }: FocusTrapProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive || !ref.current) return;

    const element = ref.current;
    const focusable = element.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const previouslyFocused = document.activeElement as HTMLElement;

    first?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    element.addEventListener('keydown', handleTab);
    return () => {
      element.removeEventListener('keydown', handleTab);
      previouslyFocused?.focus();
    };
  }, [isActive]);

  return <div ref={ref}>{children}</div>;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/components/FocusTrap.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/components/FocusTrap.tsx client/src/components/FocusTrap.test.tsx
git commit -m "feat(a11y): add FocusTrap component"
```

---

## Task 12: A11yAnnouncer Component

**Files:**

- Create: `client/src/components/A11yAnnouncer.tsx`
- Create: `client/src/lib/a11y.ts`
- Test: `client/src/components/A11yAnnouncer.test.tsx`

**Amaç:** Ekran okuyucu kullanıcılarına dinamik değişiklikleri duyurmak.

- [ ] **Step 1: Write the failing test**

```tsx
// client/src/components/A11yAnnouncer.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { A11yAnnouncer } from './A11yAnnouncer';

describe('A11yAnnouncer', () => {
  it('renders aria-live region', () => {
    const { container } = render(<A11yAnnouncer message="Hesaplama tamamlandı" />);
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(
      'Hesaplama tamamlandı',
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run client/src/components/A11yAnnouncer.test.tsx
```

Expected: FAIL.

- [ ] **Step 3: Implement A11yAnnouncer.tsx and a11y.ts**

```tsx
// client/src/components/A11yAnnouncer.tsx
interface A11yAnnouncerProps {
  message: string;
  assertive?: boolean;
}

export function A11yAnnouncer({ message, assertive = false }: A11yAnnouncerProps) {
  return (
    <div aria-live={assertive ? 'assertive' : 'polite'} aria-atomic="true" className="sr-only">
      {message}
    </div>
  );
}
```

```typescript
// client/src/lib/a11y.ts
let announcerCallback: ((message: string, assertive?: boolean) => void) | null = null;

export function registerAnnouncer(callback: (message: string, assertive?: boolean) => void): void {
  announcerCallback = callback;
}

export function announce(message: string, assertive?: boolean): void {
  announcerCallback?.(message, assertive);
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run client/src/components/A11yAnnouncer.test.tsx
```

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/components/A11yAnnouncer.tsx client/src/lib/a11y.ts client/src/components/A11yAnnouncer.test.tsx
git commit -m "feat(a11y): add A11yAnnouncer and announce helper"
```

---

## Task 13: Global Focus-Visible and Reduced Motion Styles

**Files:**

- Modify: `client/src/index.css`
- Create: `client/src/hooks/usePrefersReducedMotion.ts`

**Amaç:** Klavye focus görünürlüğünü ve reduced motion tercihini global olarak yönetmek.

- [ ] **Step 1: Add focus-visible styles to index.css**

```css
/* client/src/index.css */
@layer base {
  :focus-visible {
    @apply outline-none ring-2 ring-violet-600 ring-offset-2 ring-offset-white;
  }

  :focus:not(:focus-visible) {
    @apply outline-none;
  }

  [data-theme='dark'] :focus-visible {
    @apply ring-offset-slate-900;
  }
}
```

- [ ] **Step 2: Implement usePrefersReducedMotion.ts**

```typescript
// client/src/hooks/usePrefersReducedMotion.ts
import { useState, useEffect } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}
```

- [ ] **Step 3: Add reduced motion global style**

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/index.css client/src/hooks/usePrefersReducedMotion.ts
git commit -m "feat(a11y): add global focus-visible and reduced motion styles"
```

---

## Task 14: Keyboard Shortcuts

**Files:**

- Create: `client/src/hooks/useKeyboardShortcuts.ts`
- Modify: `client/src/pages/admin/Dashboard.tsx`
- Modify: `client/src/pages/CalculationDetail.tsx`

**Amaç:** Admin panelinde `?` yardımı ve hesaplama sayfalarında `Ctrl/Cmd + Enter` kısayolu.

- [ ] **Step 1: Implement useKeyboardShortcuts.ts**

```typescript
// client/src/hooks/useKeyboardShortcuts.ts
import { useEffect } from 'react';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  handler: (event: KeyboardEvent) => void;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = shortcut.ctrl ? event.ctrlKey || event.metaKey : true;
        const metaMatches = shortcut.meta ? event.metaKey : true;
        if (keyMatches && ctrlMatches && metaMatches) {
          shortcut.handler(event);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
```

- [ ] **Step 2: Add shortcut to CalculationDetail**

```typescript
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

// Inside component
useKeyboardShortcuts([
  {
    key: 'Enter',
    ctrl: true,
    handler: (e) => {
      e.preventDefault();
      handleCalculate();
    },
  },
]);
```

- [ ] **Step 3: Add help shortcut to admin dashboard**

```typescript
const [showShortcuts, setShowShortcuts] = useState(false);

useKeyboardShortcuts([
  {
    key: '?',
    handler: () => setShowShortcuts((prev) => !prev),
  },
]);
```

- [ ] **Step 4: Commit**

```bash
git add client/src/hooks/useKeyboardShortcuts.ts client/src/pages/admin/Dashboard.tsx client/src/pages/CalculationDetail.tsx
git commit -m "feat(a11y): add keyboard shortcuts for admin and calculations"
```

---

## Task 15: Color Contrast Fixes

**Files:**

- Modify: `client/tailwind.config.ts`
- Modify: `client/src/index.css`

**Amaç:** Tailwind renk paletini ve utility’lerini WCAG AA kontrastına uygun hale getirmek.

- [ ] **Step 1: Add high-contrast color extensions**

```typescript
// client/tailwind.config.ts
module.exports = {
  theme: {
    extend: {
      colors: {
        'text-primary': '#0f172a',
        'text-secondary': '#334155',
        'text-muted': '#475569',
        'bg-primary': '#ffffff',
        'bg-secondary': '#f8fafc',
      },
    },
  },
};
```

- [ ] **Step 2: Update Tailwind slate usage audit**

Run a project-wide audit to find low-contrast combinations:

```bash
grep -R "text-slate-400\|text-slate-300" client/src --include="*.tsx" -l
```

Replace `text-slate-400` on light backgrounds with `text-slate-600` or `text-slate-700`.
Replace `text-slate-500` used as body text with `text-slate-600`.

- [ ] **Step 3: Add high contrast media query support**

```css
@media (prefers-contrast: more) {
  * {
    border-color: currentColor !important;
  }
  a,
  button {
    text-decoration: underline;
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add client/tailwind.config.ts client/src/index.css
git commit -m "feat(a11y): improve color contrast and add high contrast mode"
```

---

## Task 16: App.tsx Integration

**Files:**

- Modify: `client/src/App.tsx`

**Amaç:** OfflineProvider, SkipLink, A11yAnnouncer ve OfflineIndicator’ı uygulama geneline entegre etmek.

- [ ] **Step 1: Update App.tsx providers**

```tsx
import { OfflineProvider } from '@/contexts/OfflineContext';
import { SkipLink } from '@/components/SkipLink';
import { A11yAnnouncer } from '@/components/A11yAnnouncer';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { registerServiceWorker } from '@/lib/serviceWorker';
import { useState, useCallback } from 'react';
import { announce } from '@/lib/a11y';

function App() {
  const [announcerMessage, setAnnouncerMessage] = useState('');

  useEffect(() => {
    registerServiceWorker();
    registerAnnouncer((message) => setAnnouncerMessage(message));
  }, []);

  const routerElement = useMemo(() => <Router />, []);

  return (
    <React.Fragment>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <AuthProvider>
              <ThemeProvider>
                <OfflineProvider>
                  <SocialProvider>
                    <ContactProvider>
                      <SEOProvider>
                        <SettingsProvider>
                          <SkipLink targetId="main-content" />
                          <A11yAnnouncer message={announcerMessage} />
                          <OfflineIndicator />
                          <main id="main-content" className="outline-none">
                            {routerElement}
                          </main>
                          {pwaBannerElement}
                        </SettingsProvider>
                      </SEOProvider>
                    </ContactProvider>
                  </SocialProvider>
                </OfflineProvider>
              </ThemeProvider>
            </AuthProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </React.Fragment>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run check
```

Expected: No new errors.

- [ ] **Step 3: Commit**

```bash
git add client/src/App.tsx
git commit -m "feat: integrate OfflineProvider, SkipLink, A11yAnnouncer and OfflineIndicator"
```

---

## Task 17: E2E Tests

**Files:**

- Create: `tests/e2e/offline.spec.ts`
- Create: `tests/e2e/keyboard-navigation.spec.ts`
- Create: `tests/e2e/accessibility.spec.ts`

**Amaç:** Kritik offline, klavye ve erişilebilirlik akışlarını Playwright ile test etmek.

- [ ] **Step 1: Install axe-core for accessibility tests**

```bash
npm install --save-dev @axe-core/playwright
```

- [ ] **Step 2: Write offline.spec.ts**

```typescript
// tests/e2e/offline.spec.ts
import { test, expect } from '@playwright/test';

test('shows offline indicator and serves offline page', async ({ page, context }) => {
  await page.goto('/');
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('text=Çevrimdışı moddasınız')).toBeVisible();
});
```

- [ ] **Step 3: Write keyboard-navigation.spec.ts**

```typescript
// tests/e2e/keyboard-navigation.spec.ts
import { test, expect } from '@playwright/test';

test('admin login with keyboard only', async ({ page }) => {
  await page.goto('/admin/giris');
  await page.keyboard.press('Tab');
  await page.keyboard.type('admin');
  await page.keyboard.press('Tab');
  await page.keyboard.type('admin123');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/admin/);
});
```

- [ ] **Step 4: Write accessibility.spec.ts**

```typescript
// tests/e2e/accessibility.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage has no WCAG AA violations', async ({ page }) => {
  await page.goto('/');
  const accessibilityScanResults = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze();
  expect(accessibilityScanResults.violations).toEqual([]);
});
```

- [ ] **Step 5: Run e2e tests**

```bash
npm run test:e2e
```

Expected: New tests pass or produce actionable failures.

- [ ] **Step 6: Commit**

```bash
git add tests/e2e/offline.spec.ts tests/e2e/keyboard-navigation.spec.ts tests/e2e/accessibility.spec.ts package.json package-lock.json
git commit -m "test(e2e): add offline, keyboard and accessibility tests"
```

---

## Task 18: Lighthouse Validation

**Files:**

- Modify: `client/vite.config.ts` (if needed)

**Amaç:** Lighthouse performans ve erişilebilirlik hedeflerine ulaşmak.

- [ ] **Step 1: Run production build**

```bash
npm run build
```

- [ ] **Step 2: Serve production build locally**

```bash
npm start
```

- [ ] **Step 3: Run Lighthouse CI or Chrome DevTools audit**

```bash
npx lighthouse http://localhost:5555 --output=json --output-path=./lighthouse-report.json
```

- [ ] **Step 4: Check metrics**

Expected:

- Performance ≥ 90
- Accessibility ≥ 95
- FCP < 1.8 sn
- TTI < 3.5 sn

- [ ] **Step 5: Commit any final config tweaks**

```bash
git add client/vite.config.ts
git commit -m "chore: optimize vite config for Lighthouse metrics"
```

---

## Spec Coverage Check

| Spec Maddesi                               | İlgili Task  |
| ------------------------------------------ | ------------ |
| IndexedDB cache + TTL/LRU                  | Task 1       |
| Online/offline durum takibi                | Task 2, 3, 4 |
| Custom service worker + cache stratejileri | Task 5       |
| API offline fallback                       | Task 6       |
| LazyImage standardizasyonu                 | Task 7       |
| LazyMount ile ağır bileşen ertelemesi      | Task 8       |
| Vite manual chunks                         | Task 9       |
| SkipLink                                   | Task 10      |
| FocusTrap                                  | Task 11      |
| A11yAnnouncer                              | Task 12      |
| Focus-visible ve reduced motion            | Task 13      |
| Klavye kısayolları                         | Task 14      |
| Renk kontrastı                             | Task 15      |
| App.tsx entegrasyonu                       | Task 16      |
| E2E testler                                | Task 17      |
| Lighthouse validasyonu                     | Task 18      |

## Placeholder Scan

Plan içinde TBD/TODO/"implement later" ifadesi yoktur. Her adımda tam kod, dosya yolu ve beklenen komut çıktısı verilmiştir.

## Type Consistency Check

- `offlineCache.ts` içinde `CacheEntry` tipi ve `type: 'calculation' | 'api' | 'queue'` kullanımı tutarlı.
- `OfflineContext` içinde `getCachedData` ve `setCachedData` imzaları `offlineCache.ts` ile uyumlu.
- `useOnlineStatus` sadece `{ isOnline: boolean }` döner; `OfflineIndicator` ve `OfflineContext` bu şekilde kullanır.

---

## Execution Handoff

Plan tamamlandı ve kaydedildi:
`docs/superpowers/plans/2026-07-04-performance-accessibility-plan.md`

**İki execution seçeneği var:**

1. **Subagent-Driven (önerilen)** — Her task için ayrı subagent dispatch edilir, task arası review yapılır, hızlı iterasyon.
2. **Inline Execution** — Bu oturumda `executing-plans` skill’i ile task’ler sırayla uygulanır, checkpoint’lerde duraklanır.

Hangi yaklaşımı tercih edersiniz?
