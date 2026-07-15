/**
 * Server-Side Cache Manager with TTL and LRU Eviction
 * Prevents memory leaks and ensures efficient caching
 */

import { logger } from './logger.js';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  size: number;
  hits: number;
}

export class CacheManager<T = unknown> {
  private cache = new Map<string, CacheEntry<T>>();
  private readonly maxSize: number;
  private readonly ttl: number; // milliseconds
  private readonly maxEntries: number;
  private totalSize = 0;

  constructor(
    options: {
      maxSize?: number; // Max cache size in MB (default: 50MB)
      ttl?: number; // Time-to-live in milliseconds (default: 5 min)
      maxEntries?: number; // Max number of entries (default: 10000)
    } = {},
  ) {
    this.maxSize = (options.maxSize || 50) * 1024 * 1024; // Convert MB to bytes
    this.ttl = options.ttl || 5 * 60 * 1000; // 5 minutes default
    this.maxEntries = options.maxEntries || 10000;
  }

  /**
   * Get a value from cache
   * Returns null if expired or not found
   */
  get(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (this.isExpired(entry)) {
      this.delete(key);
      return null;
    }

    // Update hit counter for LRU
    entry.hits++;
    return entry.data;
  }

  /**
   * Set a value in cache
   * Automatically evicts entries if size limits exceeded
   */
  set(key: string, data: T): void {
    // Remove old entry if exists
    if (this.cache.has(key)) {
      const oldEntry = this.cache.get(key)!;
      this.totalSize -= oldEntry.size;
    }

    // Calculate size (rough estimate)
    const size = this.estimateSize(data);

    // Check if entry is too large (> 10% of max size)
    if (size > this.maxSize * 0.1) {
      logger.warn(`Cache entry too large: ${size} bytes (${key})`);
      return;
    }

    // Enforce size limit with LRU eviction
    while (this.totalSize + size > this.maxSize || this.cache.size >= this.maxEntries) {
      this.evictLRU();
    }

    // Add new entry
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      size,
      hits: 0,
    });

    this.totalSize += size;
  }

  /**
   * Delete a specific key
   */
  delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    this.totalSize -= entry.size;
    this.cache.delete(key);
    return true;
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
    this.totalSize = 0;
  }

  /**
   * Check if entry is expired
   */
  private isExpired(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp > this.ttl;
  }

  /**
   * Estimate object size in bytes (rough estimate)
   */
  private estimateSize(data: T): number {
    if (data === null || data === undefined) return 0;

    if (typeof data === 'string') {
      return data.length * 2; // UTF-16 encoding
    }

    if (typeof data === 'number' || typeof data === 'boolean') {
      return 8;
    }

    if (typeof data === 'object') {
      try {
        return JSON.stringify(data).length * 2;
      } catch {
        return 1024; // Fallback estimate
      }
    }

    return 16; // Default estimate
  }

  /**
   * Evict least recently used entry
   */
  private evictLRU(): void {
    let lruKey: string | null = null;
    let lruHits = Infinity;

    // Find entry with least hits (LRU)
    for (const [key, entry] of this.cache.entries()) {
      if (entry.hits < lruHits) {
        lruHits = entry.hits;
        lruKey = key;
      }
    }

    if (lruKey) {
      this.delete(lruKey);
    }
  }

  /**
   * Clean expired entries
   */
  cleanExpired(): number {
    let cleaned = 0;
    const keysToDelete: string[] = [];

    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      this.delete(key);
      cleaned++;
    }

    return cleaned;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      entries: this.cache.size,
      totalSize: this.totalSize,
      maxSize: this.maxSize,
      maxEntries: this.maxEntries,
      ttl: this.ttl,
      utilizationPercent: Math.round((this.totalSize / this.maxSize) * 100),
      averageEntrySize: this.cache.size > 0 ? Math.round(this.totalSize / this.cache.size) : 0,
    };
  }

  /**
   * Get all keys in cache
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (this.isExpired(entry)) {
      this.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Get entry with metadata
   */
  getEntry(key: string): CacheEntry<T> | null {
    const entry = this.cache.get(key);
    if (!entry || this.isExpired(entry)) {
      return null;
    }
    return entry;
  }

  /**
   * Batch get multiple keys
   */
  getMultiple(keys: string[]): Map<string, T> {
    const result = new Map<string, T>();

    for (const key of keys) {
      const value = this.get(key);
      if (value !== null) {
        result.set(key, value);
      }
    }

    return result;
  }

  /**
   * Batch delete multiple keys
   */
  deleteMultiple(keys: string[]): number {
    let deleted = 0;
    for (const key of keys) {
      if (this.delete(key)) {
        deleted++;
      }
    }
    return deleted;
  }

  /**
   * Set cache entry with custom TTL
   */
  setWithTTL(key: string, data: T, ttl: number): void {
    this.set(key, data);
    const entry = this.cache.get(key);
    if (entry) {
      entry.timestamp = Date.now() - (this.ttl - ttl);
    }
  }

  /**
   * Periodic cleanup task
   * Run this periodically to remove expired entries
   */
  startCleanupInterval(interval: number = 60000): NodeJS.Timeout {
    return setInterval(() => {
      const cleaned = this.cleanExpired();
      if (cleaned > 0) {
        logger.info(`Cache cleanup: removed ${cleaned} expired entries`);
      }
    }, interval);
  }
}

// Default cache instances for common use cases
export const apiCache = new CacheManager({
  maxSize: 50, // 50MB
  ttl: 5 * 60 * 1000, // 5 minutes
  maxEntries: 5000,
});

export const queryCache = new CacheManager({
  maxSize: 100, // 100MB (larger for queries)
  ttl: 10 * 60 * 1000, // 10 minutes
  maxEntries: 10000,
});

export const sessionCache = new CacheManager({
  maxSize: 10, // 10MB (smaller for sessions)
  ttl: 24 * 60 * 60 * 1000, // 24 hours
  maxEntries: 1000,
});

// Start periodic cleanup for all caches
const _cleanupIntervals: NodeJS.Timeout[] = [];
_cleanupIntervals.push(apiCache.startCleanupInterval(5 * 60 * 1000)); // Every 5 minutes
_cleanupIntervals.push(queryCache.startCleanupInterval(10 * 60 * 1000)); // Every 10 minutes
_cleanupIntervals.push(sessionCache.startCleanupInterval(60 * 60 * 1000)); // Every 1 hour

export function stopAllCleanupIntervals(): void {
  for (const id of _cleanupIntervals) {
    clearInterval(id);
  }
  _cleanupIntervals.length = 0;
}

export default CacheManager;
