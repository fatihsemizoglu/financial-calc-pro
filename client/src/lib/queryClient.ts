import { QueryClient, QueryFunction, QueryKey } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

async function checkResOk(res: Response): Promise<Response> {
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res;
}

async function tryRefreshToken(): Promise<boolean> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const { error } = await supabase.auth.refreshSession();
      return !error;
    } catch {
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function getAuthToken(): Promise<string | null> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch {
    return null;
  }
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

  const csrfToken = getCookie('_csrf');
  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const token = await getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const doFetch = () =>
    fetch(constructedUrl, {
      method,
      headers,
      body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
      credentials: 'include',
    });

  let res = await doFetch();

  if (res.status === 401) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      const newToken = await getAuthToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
      }
      res = await doFetch();
    }
  }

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

    const token = await getAuthToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, {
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
      // Data is considered fresh for 30 seconds, then stale
      staleTime: 1000 * 30, // 30 seconds
      gcTime: 1000 * 60 * 5, // 5 minutes
      // Enable automatic refetching for better data freshness
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchInterval: false,
      retry: 3,
      retryDelay: 1000,
      networkMode: 'online',
      structuralSharing: true,
    },
    mutations: {
      retry: false,
      networkMode: 'online',
    },
  },
});

// Clear any legacy cached data on app load
if (typeof window !== 'undefined') {
  localStorage.removeItem('fc_query_cache');
  localStorage.removeItem('fc_query_cache_backup');
}

// Enhanced query cache persistence
export class QueryCacheManager {
  private static instance: QueryCacheManager;
  private readonly CACHE_KEY = 'fc_query_cache';
  private readonly BACKUP_KEY = 'fc_query_cache_backup';
  private readonly MAX_BACKUPS = 3;
  private readonly CACHE_TTL = 1000 * 60 * 60; // 1 hour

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
      const timestamp = Date.now();
      const cacheRecord = {
        data: cacheData,
        timestamp,
        version: '1.0.0',
        checksum: this.calculateChecksum(JSON.stringify(cacheData)),
      };

      // Create backup of existing cache
      await this.createBackup();

      // Save new cache as raw JSON (base64 increased size by ~33%)
      const serialized = JSON.stringify(cacheRecord);
      localStorage.setItem(this.CACHE_KEY, serialized);

      console.log('💾 Query cache saved with backup');
    } catch (error) {
      console.error('❌ Failed to save query cache:', error);
      throw error;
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
      const currentCache = localStorage.getItem(this.CACHE_KEY);
      if (!currentCache) return;

      const backupData = localStorage.getItem(this.BACKUP_KEY);
      const backups = backupData ? JSON.parse(backupData) : [];

      // Add current cache to backup
      backups.unshift({
        data: currentCache,
        timestamp: Date.now(),
      });

      // Keep only the most recent backups
      const limitedBackups = backups.slice(0, this.MAX_BACKUPS);

      localStorage.setItem(this.BACKUP_KEY, JSON.stringify(limitedBackups));
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
    }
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
