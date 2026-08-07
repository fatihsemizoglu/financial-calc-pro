/**
 * Server-side caching system
 * Provides in-memory caching for API responses and computed values
 * Built-in implementation - no external dependencies
 */

import { logger } from './logger.js';

// Cache entry interface
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

// Cache configuration
const CACHE_CONFIG = {
  DEFAULT_TTL: 300000, // 5 minutes in ms
  CATEGORIES_TTL: 600000, // 10 minutes
  CALCULATIONS_TTL: 300000, // 5 minutes
  BLOG_POSTS_TTL: 900000, // 15 minutes
  METADATA_TTL: 1800000, // 30 minutes
  MAX_ENTRIES: 1000,
  CLEANUP_INTERVAL: 60000, // 1 minute
};

// In-memory cache store
const cacheStore = new Map<string, CacheEntry<unknown>>();

// Statistics tracking
let cacheStats = {
  hits: 0,
  misses: 0,
  sets: 0,
  deletes: 0,
  errors: 0,
};

// Periodic cleanup timer
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

/**
 * Initialize cache cleanup timer
 */
function startCleanupTimer(): void {
  if (cleanupTimer) return;

  cleanupTimer = setInterval(() => {
    const now = Date.now();
    let deleted = 0;

    // Use iterator instead of Array.from for O(1) memory efficiency
    for (const [key, entry] of cacheStore) {
      if (entry.expiresAt < now) {
        cacheStore.delete(key);
        deleted++;
      }
    }

    if (deleted > 0) {
      logger.info(`🧹 Cache cleanup: removed ${deleted} expired entries`);
    }
  }, CACHE_CONFIG.CLEANUP_INTERVAL);
}

/**
 * Stop cleanup timer
 */
function stopCleanupTimer(): void {
  if (cleanupTimer) {
    clearInterval(cleanupTimer);
    cleanupTimer = null;
  }
}

/**
 * Get value from cache
 */
export function get<T>(key: string): T | undefined {
  try {
    const entry = cacheStore.get(key);

    if (!entry) {
      cacheStats.misses++;
      return undefined;
    }

    if (entry.expiresAt < Date.now()) {
      cacheStore.delete(key);
      cacheStats.misses++;
      return undefined;
    }

    cacheStats.hits++;
    return entry.value as T;
  } catch (error) {
    cacheStats.errors++;
    logger.error('Cache get error:', { error });
    return undefined;
  }
}

/**
 * Set value in cache
 */
export function set<T>(key: string, value: T, ttl?: number): boolean {
  try {
    // Enforce max entries limit
    if (cacheStore.size >= CACHE_CONFIG.MAX_ENTRIES) {
      // Remove oldest entry
      const firstKey = cacheStore.keys().next().value;
      if (firstKey) {
        cacheStore.delete(firstKey);
      }
    }

    const effectiveTTL = ttl || CACHE_CONFIG.DEFAULT_TTL;
    const entry: CacheEntry<T> = {
      value,
      expiresAt: Date.now() + effectiveTTL,
    };

    cacheStore.set(key, entry);
    cacheStats.sets++;

    // Start cleanup timer on first set
    startCleanupTimer();

    return true;
  } catch (error) {
    cacheStats.errors++;
    logger.error('Cache set error:', { error });
    return false;
  }
}

/**
 * Delete value from cache
 */
export function del(key: string): boolean {
  try {
    const success = cacheStore.delete(key);
    if (success) {
      cacheStats.deletes++;
    }
    return success;
  } catch (error) {
    cacheStats.errors++;
    logger.error('Cache delete error:', { error });
    return false;
  }
}

/**
 * Get or set pattern - fetch from source if not cached
 */
export async function getOrSet<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttl?: number,
): Promise<T> {
  const cached = get<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  const value = await fetchFn();
  set(key, value, ttl);
  return value;
}

/**
 * Delete multiple keys matching a pattern
 */
export function delPattern(pattern: RegExp): number {
  try {
    let deleted = 0;
    const keysToDelete: string[] = [];

    // Use iterator instead of Array.from for O(1) memory efficiency
    for (const key of cacheStore.keys()) {
      if (pattern.test(key)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      if (cacheStore.delete(key)) {
        deleted++;
      }
    }

    cacheStats.deletes += deleted;
    return deleted;
  } catch (error) {
    cacheStats.errors++;
    logger.error('Cache pattern delete error:', { error });
    return 0;
  }
}

/**
 * Invalidate all cache entries
 */
export function flushAll(): void {
  cacheStore.clear();
  cacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    errors: 0,
  };
}

/**
 * Invalidate specific cache categories
 */
export function invalidateCategory(category: 'categories' | 'calculations' | 'blog' | 'all'): void {
  switch (category) {
    case 'categories':
      delPattern(/^(categories|category):/);
      delPattern(/^botmeta:category:/);
      break;
    case 'calculations':
      delPattern(/^(calculations|calculation):/);
      delPattern(/^botmeta:calculation:/);
      break;
    case 'blog':
      delPattern(/^(blog|blog-posts):/);
      delPattern(/^botmeta:blog:/);
      break;
    case 'all':
      flushAll();
      break;
  }
}

/**
 * Get cache statistics
 */
export function getStats(): {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  errors: number;
  hitRate: number;
  size: number;
} {
  const total = cacheStats.hits + cacheStats.misses;
  const hitRate = total > 0 ? (cacheStats.hits / total) * 100 : 0;

  return {
    ...cacheStats,
    hitRate: Math.round(hitRate * 100) / 100,
    size: cacheStore.size,
  };
}

/**
 * Pre-warm cache with common queries
 */
export async function preWarmCache(
  queries: Array<{
    key: string;
    fetch: () => Promise<unknown>;
    ttl?: number;
  }>,
): Promise<void> {
  logger.info('🚀 Pre-warming cache...');

  for (const query of queries) {
    try {
      const value = await query.fetch();
      set(query.key, value, query.ttl);
    } catch (error) {
      logger.error(`Failed to pre-warm cache for ${query.key}:`, { error });
    }
  }

  logger.info('✅ Cache pre-warming complete');
}

/**
 * Utility function for generating cache keys
 */
export function generateCacheKey(prefix: string, ...parts: (string | number)[]): string {
  return [prefix, ...parts.map((p) => String(p))].join(':');
}

/**
 * Specialized cache functions for common operations
 */
export const cacheUtils = {
  categories: {
    getAll: () => get('categories:all'),
    setAll: (data: unknown) => set('categories:all', data, CACHE_CONFIG.CATEGORIES_TTL),
    getBySlug: (slug: string) => get(`category:slug:${slug}`),
    setBySlug: (slug: string, data: unknown) =>
      set(`category:slug:${slug}`, data, CACHE_CONFIG.CATEGORIES_TTL),
    invalidate: () => invalidateCategory('categories'),
  },

  calculations: {
    getAll: () => get('calculations:all'),
    setAll: (data: unknown) => set('calculations:all', data, CACHE_CONFIG.CALCULATIONS_TTL),
    getBySlug: (slug: string) => get(`calculation:slug:${slug}`),
    setBySlug: (slug: string, data: unknown) =>
      set(`calculation:slug:${slug}`, data, CACHE_CONFIG.CALCULATIONS_TTL),
    getByCategory: (categoryId: string) => get(`calculations:category:${categoryId}`),
    setByCategory: (categoryId: string, data: unknown) =>
      set(`calculations:category:${categoryId}`, data, CACHE_CONFIG.CALCULATIONS_TTL),
    invalidate: () => invalidateCategory('calculations'),
  },

  blog: {
    getAll: () => get('blog-posts:all'),
    setAll: (data: unknown) => set('blog-posts:all', data, CACHE_CONFIG.BLOG_POSTS_TTL),
    getBySlug: (slug: string) => get(`blog:slug:${slug}`),
    setBySlug: (slug: string, data: unknown) =>
      set(`blog:slug:${slug}`, data, CACHE_CONFIG.BLOG_POSTS_TTL),
    getPublished: () => get('blog-posts:published'),
    setPublished: (data: unknown) => set('blog-posts:published', data, CACHE_CONFIG.BLOG_POSTS_TTL),
    invalidate: () => invalidateCategory('blog'),
  },

  metadata: {
    get: (key: string) => get(`meta:${key}`),
    set: (key: string, data: unknown) => set(`meta:${key}`, data, CACHE_CONFIG.METADATA_TTL),
    invalidate: () => delPattern(/^meta:/),
  },
};

/**
 * Shutdown cache system
 */
export function shutdown(): void {
  stopCleanupTimer();
  flushAll();
  logger.info('🛑 Cache system shutdown');
}

export default {
  get,
  set,
  del,
  getOrSet,
  delPattern,
  flushAll,
  invalidateCategory,
  getStats,
  preWarmCache,
  generateCacheKey,
  utils: cacheUtils,
  shutdown,
};
