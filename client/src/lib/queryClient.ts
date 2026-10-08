import { QueryClient, QueryFunction } from '@tanstack/react-query';
import { getAccessToken } from './api';
import { NetworkError } from './error-handler';

/**
 * Normalize raw fetch rejections (TypeError: Failed to fetch, AbortError,
 * DNS failures, CORS) into a typed NetworkError so callers and React Query's
 * retry logic can distinguish recoverable network issues from server errors.
 * HTTP error responses (res.ok === false) are left for the caller to handle.
 */
async function fetchOrNetworkError(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (err: unknown) {
    // AbortError is intentional (e.g. React Query cancellation) — rethrow as-is
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;
    }
    const detail = err instanceof Error ? err.message : String(err);
    throw new NetworkError(`Ağ hatası: sunucuya ulaşılamadı${detail ? ` (${detail})` : ''}`);
  }
}

async function checkResOk(res: Response): Promise<Response> {
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<any> {
  const rawBase = import.meta.env.VITE_API_URL || '';
  const envBase =
    rawBase === '' || rawBase === 'http://localhost:5555' || rawBase === '/api'
      ? '/api'
      : rawBase.replace(/\/+$/, '');
  const queryPathRaw = url;
  const queryPath = queryPathRaw.startsWith('/') ? queryPathRaw : `/${queryPathRaw}`;

  let constructedUrl: string;
  if (!envBase || envBase === '/api') {
    constructedUrl = queryPath;
  } else if (envBase.startsWith('http')) {
    const pathSuffix = queryPath.startsWith('/api') ? queryPath.slice(4) : queryPath;
    constructedUrl = `${envBase}${pathSuffix || '/'}`;
  } else {
    constructedUrl = `${envBase}${queryPath}`;
  }

  const headers: Record<string, string> = {};
  if (data && !(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Defensive: send Authorization header if we have a token in memory.
  // The server sets an HttpOnly cookie, but some environments strip it.
  const token = getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const csrfToken = getCookie('_csrf');
  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetchOrNetworkError(constructedUrl, {
    method,
    headers,
    body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    credentials: 'include',
  });

  if (!res.ok) {
    let errorMessage = `${res.status}: `;
    try {
      const errorData = await res.json();
      errorMessage += errorData.error || errorData.message || JSON.stringify(errorData);
    } catch {
      try {
        const text = await res.text();
        errorMessage += text || res.statusText;
      } catch {
        errorMessage += res.statusText;
      }
    }
    throw new Error(errorMessage);
  }

  if (res.status === 204) {
    return null;
  }
  return res.json();
}

type UnauthorizedBehavior = 'returnNull' | 'throw';
export const getQueryFn =
  (options: { on401: UnauthorizedBehavior }): QueryFunction =>
  async ({ queryKey }) => {
    const rawBase = import.meta.env.VITE_API_URL || '';
    const envBase =
      rawBase === '' || rawBase === 'http://localhost:5555' || rawBase === '/api'
        ? '/api'
        : rawBase.replace(/\/+$/, '');
    const queryPathRaw = queryKey.join('/');
    const queryPath = queryPathRaw.startsWith('/') ? queryPathRaw : `/${queryPathRaw}`;

    let url: string;
    if (!envBase || envBase === '/api') {
      url = queryPath;
    } else if (envBase.startsWith('http')) {
      const pathSuffix = queryPath.startsWith('/api') ? queryPath.slice(4) : queryPath;
      url = `${envBase}${pathSuffix || '/'}`;
    } else {
      url = `${envBase}${queryPath}`;
    }

    const headers: Record<string, string> = {};
    const token = getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetchOrNetworkError(url, {
      credentials: 'include',
      headers,
    });

    if (options.on401 === 'returnNull' && res.status === 401) {
      return null;
    }

    await checkResOk(res);
    const data = await res.json();
    return data;
  };

// QueryClient with enhanced cache persistence and performance optimization
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: 'throw' }),
      // Data is considered fresh for 5 minutes, eliminating redundant API refetches
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes in memory cache
      // Prevent aggressive refetch storms on every tab/window switch
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchInterval: false,
      // Retry only recoverable errors (network failures, 5xx) and skip
      // client errors (4xx) which won't succeed by repeating.
      retry: (failureCount, error) => {
        if (error instanceof NetworkError) return failureCount < 3;
        const msg = error instanceof Error ? error.message : '';
        // HTTP error messages are formatted as "<status>: ..."
        const match = msg.match(/^(\d{3}):/);
        if (match && match[1]) {
          const status = parseInt(match[1], 10);
          // 4xx: do not retry; 5xx: retry up to 3 times
          if (status >= 400 && status < 500) return false;
          return failureCount < 3;
        }
        return failureCount < 3;
      },
      // Exponential backoff: 1s, 2s, 4s (capped)
      retryDelay: (attempt) => Math.min(1000 * Math.pow(2, attempt), 4000),
      networkMode: 'online',
      structuralSharing: true,
    },
    mutations: {
      // Mutations are non-idempotent (comment create, blog create, user delete,
      // settings update). Retrying on a network error risks duplicating a
      // write if the request actually reached the server but the response was
      // lost. Keep retry off for safety; idempotency-key dedup would be
      // required to retry safely.
      retry: false,
      networkMode: 'online',
    },
  },
});

// Enhanced query cache persistence
export class QueryCacheManager {
  private static instance: QueryCacheManager;
  private readonly CACHE_KEY = 'fc_query_cache';
  private readonly BACKUP_KEY = 'fc_query_cache_backup';
  private readonly MAX_BACKUPS = 3;
  private readonly CACHE_TTL = 1000 * 60 * 60; // 1 hour
  private readonly MAX_CACHE_CHARS = 1_500_000; // Keep well below browser localStorage quota
  private readonly MAX_QUERY_CACHE_ITEMS = 30;

  static getInstance(): QueryCacheManager {
    if (!QueryCacheManager.instance) {
      QueryCacheManager.instance = new QueryCacheManager();
    }
    return QueryCacheManager.instance;
  }

  /**
   * Save query cache with backup rotation
   */
  async saveCache(cacheData: any): Promise<void> {
    try {
      const safeCacheData = this.compactCacheData(cacheData);
      const timestamp = Date.now();
      const cacheRecord = {
        data: safeCacheData,
        timestamp,
        version: '1.0.0',
        checksum: this.calculateChecksum(JSON.stringify(safeCacheData)),
      };

      // Create backup of existing cache
      await this.createBackup();

      // Save new cache as raw JSON (base64 increased size by ~33%)
      const serialized = this.stripDataUrls(JSON.stringify(cacheRecord));

      try {
        localStorage.setItem(this.CACHE_KEY, serialized);
      } catch (quotaError) {
        if (!this.isQuotaExceededError(quotaError)) {
          throw quotaError;
        }

        // Cache persistence is optional. If quota is exceeded, drop backups and
        // retry with a smaller cache. Never surface this as an app error.
        localStorage.removeItem(this.BACKUP_KEY);
        const smallerRecord = {
          ...cacheRecord,
          data: this.compactCacheData(safeCacheData, 10),
          checksum: this.calculateChecksum(
            JSON.stringify(this.compactCacheData(safeCacheData, 10)),
          ),
        };

        try {
          const smallerSerialized = this.stripDataUrls(JSON.stringify(smallerRecord));
          localStorage.setItem(this.CACHE_KEY, smallerSerialized);
        } catch {
          localStorage.removeItem(this.CACHE_KEY);
          console.warn('⚠️ Query cache skipped: localStorage quota exceeded');
          return;
        }
      }

      console.log('💾 Query cache saved with backup');
    } catch (error) {
      // Persistent cache is a performance optimization; it must not break the app.
      console.warn('⚠️ Query cache save skipped:', error);
    }
  }

  /**
   * Load query cache with validation
   */
  async loadCache(): Promise<any> {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) {
        return null;
      }

      const cacheRecord = JSON.parse(cached);

      // Validate cache record
      if (!this.validateCacheRecord(cacheRecord)) {
        console.warn('⚠️ Invalid cache record, clearing');
        await this.clearCache();
        return null;
      }

      // Check TTL
      if (Date.now() - cacheRecord.timestamp > this.CACHE_TTL) {
        console.log('⏰ Cache expired, clearing');
        await this.clearCache();
        return null;
      }

      console.log('📥 Query cache loaded successfully');
      return cacheRecord.data;
    } catch (error) {
      console.error('❌ Failed to load query cache:', error);
      await this.clearCache();
      return null;
    }
  }

  /**
   * Clear all cache data
   */
  async clearCache(): Promise<void> {
    try {
      localStorage.removeItem(this.CACHE_KEY);
      localStorage.removeItem(this.BACKUP_KEY);
      console.log('🧹 Query cache cleared');
    } catch (error) {
      console.error('❌ Failed to clear query cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    size: number;
    lastModified: number;
    isValid: boolean;
    backupCount: number;
  } {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) {
        return {
          size: 0,
          lastModified: 0,
          isValid: false,
          backupCount: 0,
        };
      }

      const backupData = localStorage.getItem(this.BACKUP_KEY);
      const backups = backupData ? JSON.parse(backupData) : [];

      return {
        size: cached.length,
        lastModified: cached ? Date.now() : 0,
        isValid: true,
        backupCount: Array.isArray(backups) ? backups.length : 0,
      };
    } catch (error) {
      console.error('❌ Failed to get cache stats:', error);
      return {
        size: 0,
        lastModified: 0,
        isValid: false,
        backupCount: 0,
      };
    }
  }

  /**
   * Create backup of current cache
   */
  private async createBackup(): Promise<void> {
    try {
      let currentCache = localStorage.getItem(this.CACHE_KEY);
      if (!currentCache) return;

      // Strip large data URLs (e.g. uploaded images) from the backup to avoid
      // exceeding the localStorage quota. Data URLs are still in React state
      // and will be re-sent on save.
      currentCache = this.stripDataUrls(currentCache);

      const backupData = localStorage.getItem(this.BACKUP_KEY);
      const backups = backupData ? JSON.parse(backupData) : [];

      backups.unshift({
        data: currentCache,
        timestamp: Date.now(),
      });

      const limitedBackups = backups.slice(0, this.MAX_BACKUPS);

      try {
        localStorage.setItem(this.BACKUP_KEY, JSON.stringify(limitedBackups));
      } catch {
        // Quota exceeded: drop oldest backups and retry once
        if (limitedBackups.length > 1) {
          try {
            localStorage.setItem(this.BACKUP_KEY, JSON.stringify(limitedBackups.slice(0, 1)));
          } catch {
            // Still too large: clear backup silently
            localStorage.removeItem(this.BACKUP_KEY);
          }
        } else {
          localStorage.removeItem(this.BACKUP_KEY);
        }
      }
    } catch {
      // Silently ignore: backup is best-effort
    }
  }

  /**
   * Replace data: URLs with empty strings to keep cache backup size small.
   * Format: data:<mediatype>;base64,<data>
   */
  private stripDataUrls(input: string): string {
    return input.replace(/data:[a-zA-Z0-9+/.-]+;base64,[A-Za-z0-9+/=]+/g, 'data:');
  }

  /**
   * Keep only cache entries that are safe and useful to persist. This prevents
   * large responses, uploaded images, report payloads, and admin/private data
   * from exhausting localStorage.
   */
  private compactCacheData(cacheData: any, maxItems = this.MAX_QUERY_CACHE_ITEMS): any[] {
    if (!Array.isArray(cacheData)) return [];

    const compacted: any[] = [];
    for (const entry of cacheData) {
      if (!entry?.queryKey || !entry?.state) continue;

      const queryKeyText = JSON.stringify(entry.queryKey);
      if (
        queryKeyText.includes('/api/admin') ||
        queryKeyText.includes('/api/media') ||
        queryKeyText.includes('/api/comments') ||
        queryKeyText.includes('/api/feedback')
      ) {
        continue;
      }

      const serializedEntry = this.stripDataUrls(JSON.stringify(entry));
      if (serializedEntry.length > this.MAX_CACHE_CHARS / 5) {
        continue;
      }

      compacted.push(JSON.parse(serializedEntry));
      if (compacted.length >= maxItems) break;
    }

    let serialized = JSON.stringify(compacted);
    while (serialized.length > this.MAX_CACHE_CHARS && compacted.length > 0) {
      compacted.pop();
      serialized = JSON.stringify(compacted);
    }

    return compacted;
  }

  private isQuotaExceededError(error: unknown): boolean {
    return (
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    );
  }

  /**
   * Validate cache record structure
   */
  private validateCacheRecord(record: any): boolean {
    return (
      record &&
      typeof record === 'object' &&
      record.data &&
      typeof record.timestamp === 'number' &&
      record.version &&
      record.checksum
    );
  }

  /**
   * Calculate simple checksum for data integrity
   */
  private calculateChecksum(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }
}

// Export cache manager instance
export const queryCacheManager = QueryCacheManager.getInstance();

// Auto-persist query cache on change and hydrate on load
//
// Performance strategy: query cache subscribe only marks a "dirty" flag
// (cheap). The expensive serialization + localStorage write happens on
// visibilitychange (tab hidden / page blur) and beforeunload, plus a
// debounced fallback so long-running sessions still persist periodically.
if (typeof window !== 'undefined') {
  let cacheDirty = false;
  let debouncedSaveTimer: any = null;

  const flushCache = async () => {
    if (!cacheDirty) return;
    cacheDirty = false;
    if (debouncedSaveTimer) {
      clearTimeout(debouncedSaveTimer);
      debouncedSaveTimer = null;
    }
    try {
      const queries = queryClient.getQueryCache().getAll();
      const cacheData = queries
        .filter((q) => q.state.status === 'success' && q.queryKey[0] !== '/api/admin')
        .map((q) => ({
          queryKey: q.queryKey,
          state: {
            data: q.state.data,
            dataUpdatedAt: q.state.dataUpdatedAt,
          },
        }));
      await queryCacheManager.saveCache(cacheData);
    } catch (err) {
      console.warn('Failed to auto-save query cache:', err);
    }
  };

  // Mark dirty on success — cheap, no serialization here
  queryClient.getQueryCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'success') {
      cacheDirty = true;
      // Debounced fallback (30s) so active sessions persist even without
      // tab visibility changes. Cleared on manual flush.
      if (!debouncedSaveTimer) {
        debouncedSaveTimer = setTimeout(flushCache, 30000);
      }
    }
  });

  // Persist when tab is hidden or user switches away — best moment to write
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushCache();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', flushCache);

  // Load and hydrate cache on startup
  (async () => {
    try {
      // Delay slightly to let components mount
      await new Promise((resolve) => setTimeout(resolve, 100));
      const cacheData = await queryCacheManager.loadCache();
      if (cacheData && Array.isArray(cacheData)) {
        cacheData.forEach((q: any) => {
          queryClient.setQueryData(q.queryKey, q.state.data, {
            updatedAt: q.state.dataUpdatedAt,
          });
        });
        console.log(`🚀 Hydrated ${cacheData.length} queries from persistent cache`);
      }
    } catch (err) {
      console.warn('Failed to hydrate query cache:', err);
    }
  })();
}
