import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '../../lib/cache-manager';

describe('CacheManager', () => {
  let cache: CacheManager<string>;

  beforeEach(() => {
    cache = new CacheManager<string>({ ttl: 1000, maxEntries: 5 });
  });

  afterEach(() => {
    cache.clear();
  });

  describe('basic operations', () => {
    it('should return null for missing key', () => {
      expect(cache.get('missing')).toBeNull();
    });

    it('should set and get a value', () => {
      cache.set('key', 'value');
      expect(cache.get('key')).toBe('value');
    });

    it('should overwrite existing key', () => {
      cache.set('key', 'first');
      cache.set('key', 'second');
      expect(cache.get('key')).toBe('second');
    });

    it('should support complex objects', () => {
      const obj = { a: 1, b: [1, 2, 3] };
      const objCache = new CacheManager<typeof obj>();
      objCache.set('o', obj);
      expect(objCache.get('o')).toEqual(obj);
    });
  });

  describe('delete', () => {
    it('should delete a key', () => {
      cache.set('key', 'value');
      expect(cache.delete('key')).toBe(true);
      expect(cache.get('key')).toBeNull();
    });

    it('should return false for missing key', () => {
      expect(cache.delete('missing')).toBe(false);
    });
  });

  describe('clear', () => {
    it('should clear all entries', () => {
      cache.set('a', '1');
      cache.set('b', '2');
      cache.clear();
      expect(cache.size()).toBe(0);
    });
  });

  describe('TTL', () => {
    it('should expire entries after TTL', () => {
      vi.useFakeTimers();
      cache.set('short', 'data');
      expect(cache.get('short')).toBe('data');
      vi.advanceTimersByTime(1001);
      expect(cache.get('short')).toBeNull();
      vi.useRealTimers();
    });

    it('should support custom TTL via setWithTTL', () => {
      vi.useFakeTimers();
      cache.setWithTTL('custom', 'data', 100);
      expect(cache.get('custom')).toBe('data');
      vi.advanceTimersByTime(101);
      expect(cache.get('custom')).toBeNull();
      vi.useRealTimers();
    });
  });

  describe('LRU eviction', () => {
    it('should evict least-used when maxEntries exceeded', () => {
      const smallCache = new CacheManager<string>({ maxEntries: 2 });
      smallCache.set('a', '1');
      smallCache.set('b', '2');
      smallCache.set('c', '3'); // Should evict 'a'

      expect(smallCache.size()).toBe(2);
      expect(smallCache.get('a')).toBeNull();
      expect(smallCache.get('b')).toBe('2');
      expect(smallCache.get('c')).toBe('3');
    });

    it('should track hits for LRU', () => {
      cache.set('key', 'value');
      cache.get('key'); // hit
      cache.get('key'); // hit
      const entry = cache.getEntry('key');
      expect(entry?.hits).toBe(2);
    });
  });

  describe('size', () => {
    it('should report number of entries', () => {
      expect(cache.size()).toBe(0);
      cache.set('a', '1');
      cache.set('b', '2');
      expect(cache.size()).toBe(2);
    });
  });

  describe('has', () => {
    it('should return true for existing key', () => {
      cache.set('key', 'value');
      expect(cache.has('key')).toBe(true);
    });

    it('should return false for missing key', () => {
      expect(cache.has('missing')).toBe(false);
    });
  });

  describe('keys', () => {
    it('should return all keys', () => {
      cache.set('a', '1');
      cache.set('b', '2');
      cache.set('c', '3');
      const keys = cache.keys();
      expect(keys).toHaveLength(3);
      expect(keys).toContain('a');
      expect(keys).toContain('b');
      expect(keys).toContain('c');
    });
  });

  describe('getMultiple', () => {
    it('should return map with multiple values', () => {
      cache.set('a', '1');
      cache.set('b', '2');
      const result = cache.getMultiple(['a', 'b', 'missing']);
      expect(result.get('a')).toBe('1');
      expect(result.get('b')).toBe('2');
      expect(result.has('missing')).toBe(false);
    });
  });

  describe('deleteMultiple', () => {
    it('should delete multiple keys', () => {
      cache.set('a', '1');
      cache.set('b', '2');
      cache.set('c', '3');
      const deleted = cache.deleteMultiple(['a', 'b', 'missing']);
      expect(deleted).toBe(2);
      expect(cache.size()).toBe(1);
    });
  });

  describe('getStats', () => {
    it('should return cache stats with correct shape', () => {
      cache.set('a', '1');
      cache.get('a');
      cache.get('missing');
      const stats = cache.getStats();
      expect(stats).toBeDefined();
      expect(typeof stats.entries).toBe('number');
      expect(typeof stats.totalSize).toBe('number');
      expect(typeof stats.maxSize).toBe('number');
      expect(typeof stats.maxEntries).toBe('number');
      expect(typeof stats.ttl).toBe('number');
      expect(typeof stats.utilizationPercent).toBe('number');
      expect(typeof stats.averageEntrySize).toBe('number');
      expect(stats.entries).toBe(1);
    });
  });

  describe('cleanup interval', () => {
    it('should cleanup expired entries periodically (with Date.now mocked)', () => {
      vi.useFakeTimers({
        toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'],
      });
      const cleanupCache = new CacheManager<string>({ ttl: 100 });
      cleanupCache.set('a', '1');
      cleanupCache.set('b', '2');

      const interval = cleanupCache.startCleanupInterval(50);
      vi.advanceTimersByTime(200);

      expect(cleanupCache.size()).toBe(0);
      clearInterval(interval);
      vi.useRealTimers();
    });
  });

  describe('size limit', () => {
    it('should not cache entries larger than 10% of maxSize', () => {
      const smallCache = new CacheManager<string>({ maxSize: 0.01, maxEntries: 100 });
      const largeString = 'x'.repeat(2000); // ~2KB > 0.01MB
      smallCache.set('big', largeString);
      expect(smallCache.has('big')).toBe(false);
    });
  });
});
