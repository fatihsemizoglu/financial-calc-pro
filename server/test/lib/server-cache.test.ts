import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  get,
  set,
  del,
  delPattern,
  flushAll,
  invalidateCategory,
  getStats,
  generateCacheKey,
  cacheUtils,
  shutdown,
} from '../../lib/server-cache';

describe('server-cache', () => {
  beforeEach(() => {
    flushAll();
  });

  afterEach(() => {
    flushAll();
    shutdown();
  });

  describe('basic get/set', () => {
    it('should return undefined for missing key', () => {
      expect(get('nonexistent')).toBeUndefined();
    });

    it('should set and get a value', () => {
      set('key1', 'value1');
      expect(get<string>('key1')).toBe('value1');
    });

    it('should support complex object values', () => {
      const obj = { a: 1, b: [1, 2, 3], c: { nested: true } };
      set('obj', obj);
      expect(get('obj')).toEqual(obj);
    });

    it('should overwrite existing key', () => {
      set('key', 'first');
      set('key', 'second');
      expect(get('key')).toBe('second');
    });

    it('should respect custom TTL', () => {
      vi.useFakeTimers();
      set('short', 'data', 1000);
      expect(get('short')).toBe('data');

      vi.advanceTimersByTime(500);
      expect(get('short')).toBe('data');

      vi.advanceTimersByTime(600);
      expect(get('short')).toBeUndefined();
      vi.useRealTimers();
    });
  });

  describe('del', () => {
    it('should delete a key', () => {
      set('key', 'value');
      expect(del('key')).toBe(true);
      expect(get('key')).toBeUndefined();
    });

    it('should return false for missing key', () => {
      expect(del('nonexistent')).toBe(false);
    });
  });

  describe('delPattern', () => {
    it('should delete keys matching a regex', () => {
      set('user:1', 'a');
      set('user:2', 'b');
      set('post:1', 'c');

      const deleted = delPattern(/^user:/);
      expect(deleted).toBe(2);
      expect(get('user:1')).toBeUndefined();
      expect(get('user:2')).toBeUndefined();
      expect(get('post:1')).toBe('c');
    });

    it('should return 0 when no match', () => {
      set('a', '1');
      expect(delPattern(/^nothing/)).toBe(0);
    });
  });

  describe('flushAll', () => {
    it('should clear all cache entries', () => {
      set('a', '1');
      set('b', '2');
      set('c', '3');
      flushAll();
      expect(get('a')).toBeUndefined();
      expect(get('b')).toBeUndefined();
      expect(get('c')).toBeUndefined();
    });
  });

  describe('invalidateCategory', () => {
    it('should invalidate categories cache', () => {
      set('categories:1', { id: 1 });
      set('calculations:1', { id: 1 });
      set('blog:1', { id: 1 });

      invalidateCategory('categories');
      // Only categories should be invalidated
      expect(get('categories:1')).toBeUndefined();
      expect(get('calculations:1')).not.toBeUndefined();
      expect(get('blog:1')).not.toBeUndefined();
    });

    it('should invalidate all when category is "all"', () => {
      set('categories:1', { id: 1 });
      set('calculations:1', { id: 1 });
      set('blog:1', { id: 1 });
      set('unrelated', 'data');

      invalidateCategory('all');
      expect(get('categories:1')).toBeUndefined();
      expect(get('calculations:1')).toBeUndefined();
      expect(get('blog:1')).toBeUndefined();
      expect(get('unrelated')).toBeUndefined();
    });
  });

  describe('getStats', () => {
    it('should track hits and misses', () => {
      set('key', 'value');
      get('key'); // hit
      get('key'); // hit
      get('missing'); // miss

      const stats = getStats();
      expect(stats.hits).toBeGreaterThanOrEqual(2);
      expect(stats.misses).toBeGreaterThanOrEqual(1);
    });

    it('should return stats object', () => {
      const stats = getStats();
      expect(typeof stats).toBe('object');
      expect(typeof stats.hits).toBe('number');
      expect(typeof stats.misses).toBe('number');
      expect(typeof stats.sets).toBe('number');
    });
  });

  describe('generateCacheKey', () => {
    it('should join parts with colon', () => {
      expect(generateCacheKey('users', 1, 'profile')).toBe('users:1:profile');
    });

    it('should handle single part', () => {
      expect(generateCacheKey('key')).toBe('key');
    });

    it('should handle mixed string and number', () => {
      expect(generateCacheKey('cat', 'kredi', 1)).toBe('cat:kredi:1');
    });
  });

  describe('cacheUtils', () => {
    it('should expose categories utilities', () => {
      expect(typeof cacheUtils.categories.getAll).toBe('function');
      expect(typeof cacheUtils.categories.setAll).toBe('function');
      expect(typeof cacheUtils.categories.invalidate).toBe('function');
    });

    it('should expose calculations utilities', () => {
      expect(typeof cacheUtils.calculations).toBe('object');
    });

    it('should set and get categories.all', () => {
      cacheUtils.categories.setAll([{ id: 1, name: 'Kredi' }]);
      const data = cacheUtils.categories.getAll();
      expect(data).toEqual([{ id: 1, name: 'Kredi' }]);
    });

    it('should invalidate categories cache', () => {
      cacheUtils.categories.setAll({ items: [] });
      cacheUtils.categories.invalidate();
      expect(cacheUtils.categories.getAll()).toBeUndefined();
    });
  });
});
