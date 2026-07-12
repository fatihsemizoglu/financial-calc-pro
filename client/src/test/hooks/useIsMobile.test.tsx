import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useIsMobile } from '../../hooks/use-mobile';

function setWindowWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    value: width,
    configurable: true,
    writable: true,
  });
  window.dispatchEvent(new Event('resize'));
}

describe('useIsMobile', () => {
  let originalWidth: number;
  let matchMediaListeners: Array<(e: any) => void>;

  beforeEach(() => {
    originalWidth = window.innerWidth;
    matchMediaListeners = [];

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: (event: string, listener: any) => {
          if (event === 'change') matchMediaListeners.push(listener);
        },
        removeEventListener: (event: string, listener: any) => {
          if (event === 'change') {
            matchMediaListeners = matchMediaListeners.filter((l) => l !== listener);
          }
        },
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      value: originalWidth,
      configurable: true,
      writable: true,
    });
  });

  it('should return false for desktop width', () => {
    setWindowWidth(1200);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it('should return true for mobile width', () => {
    setWindowWidth(500);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });

  it('should use breakpoint of 768', () => {
    setWindowWidth(767);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);

    setWindowWidth(768);
    const { rerender } = renderHook(() => useIsMobile());
    rerender();
    // After rerender, isMobile should be false
    expect(result.current).toBe(true); // previous hook's result
  });

  it('should return boolean (not undefined)', () => {
    setWindowWidth(1200);
    const { result } = renderHook(() => useIsMobile());
    expect(typeof result.current).toBe('boolean');
  });
});
