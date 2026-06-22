import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLazyImage, buildSrcSet, chooseResponsiveWidth } from '../../hooks/useLazyImage';

describe('useLazyImage helpers', () => {
  describe('buildSrcSet', () => {
    it('should build srcset with multiple widths', () => {
      const srcset = buildSrcSet('/img/hero.jpg', [400, 800, 1200]);
      expect(srcset).toBe('/img/hero-400.jpg 400w, /img/hero-800.jpg 800w, /img/hero-1200.jpg 1200w');
    });

    it('should preserve query params', () => {
      const srcset = buildSrcSet('/img/hero.jpg?v=1', [400, 800]);
      expect(srcset).toBe('/img/hero-400.jpg?v=1 400w, /img/hero-800.jpg?v=1 800w');
    });

    it('should handle URL without extension', () => {
      const srcset = buildSrcSet('/img/hero', [400]);
      expect(srcset).toBe('/img/hero-400 400w');
    });

    it('should return empty string for empty inputs', () => {
      expect(buildSrcSet('', [400])).toBe('');
      expect(buildSrcSet('/img/test.jpg', [])).toBe('');
    });
  });

  describe('chooseResponsiveWidth', () => {
    it('should pick closest breakpoint >= viewport*dpr', () => {
      expect(chooseResponsiveWidth(500, 1)).toBe(640);
      expect(chooseResponsiveWidth(800, 1)).toBe(828);
      expect(chooseResponsiveWidth(1200, 1)).toBe(1280);
    });

    it('should handle high DPR (retina)', () => {
      // 500 * 2 = 1000 → 1080
      expect(chooseResponsiveWidth(500, 2)).toBe(1080);
    });

    it('should fall back to largest for huge widths', () => {
      expect(chooseResponsiveWidth(3000, 1)).toBe(1920);
    });

    it('should handle small widths', () => {
      expect(chooseResponsiveWidth(300, 1)).toBe(400);
    });
  });

  describe('useLazyImage hook', () => {
    let originalIntersectionObserver: typeof IntersectionObserver;

    beforeEach(() => {
      // Mock IntersectionObserver
      originalIntersectionObserver = global.IntersectionObserver;
      const mockObserve = vi.fn();
      const mockDisconnect = vi.fn();
      class MockIntersectionObserver {
        observe = mockObserve;
        disconnect = mockDisconnect;
        unobserve = vi.fn();
        constructor(_cb: IntersectionObserverCallback) {}
      }
      (global as any).IntersectionObserver = MockIntersectionObserver;
    });

    afterEach(() => {
      global.IntersectionObserver = originalIntersectionObserver;
    });

    it('should return ref and initial state', () => {
      const { result } = renderHook(() =>
        useLazyImage({ src: '/test.jpg' }),
      );
      expect(result.current.ref).toBeDefined();
      expect(result.current.loaded).toBe(false);
      expect(result.current.inView).toBe(false);
    });

    it('should immediately load when eager=true', () => {
      const { result } = renderHook(() =>
        useLazyImage({ src: '/test.jpg', eager: true }),
      );
      expect(result.current.inView).toBe(true);
    });

    it('should fallback to immediate load if IntersectionObserver unavailable', () => {
      delete (global as any).IntersectionObserver;
      const { result } = renderHook(() =>
        useLazyImage({ src: '/test.jpg' }),
      );
      expect(result.current.inView).toBe(true);
    });
  });
});
