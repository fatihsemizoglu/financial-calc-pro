/**
 * Unit Tests for Utils
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cn } from './utils';

// Mock process.env
vi.stubEnv('NODE_ENV', 'development');

describe('utils', () => {
  describe('cn', () => {
    it('should combine class names correctly', () => {
      const result = cn('base-class', 'additional-class');
      expect(result).toBe('base-class additional-class');
    });

    it('should handle conditional classes', () => {
      const result = cn('base', true && 'conditional', false && 'hidden');
      expect(result).toBe('base conditional');
    });

    it('should handle objects', () => {
      const result = cn('base', {
        active: true,
        disabled: false,
      });
      expect(result).toBe('base active');
    });

    it('should handle mixed inputs', () => {
      const result = cn(
        'a',
        ['b', 'c'],
        {
          d: true,
          e: false,
        },
        'f',
      );
      expect(result).toBe('a b c d f');
    });

    it('should filter out falsy values', () => {
      const result = cn('a', null, undefined, false, 0, '');
      expect(result).toBe('a');
    });
  });
});
