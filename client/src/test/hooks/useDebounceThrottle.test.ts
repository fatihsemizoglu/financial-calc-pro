import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce, useThrottle } from '../../hooks/useMemoryManagement';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('should return updated value after delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: 'initial' },
    });

    rerender({ value: 'updated' });
    expect(result.current).toBe('initial'); // not yet updated

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current).toBe('updated');
  });

  it('should debounce rapid value changes', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'b' });
    act(() => vi.advanceTimersByTime(200));

    rerender({ value: 'c' });
    act(() => vi.advanceTimersByTime(200));

    rerender({ value: 'd' });
    // After the last change, advance full delay (500ms)
    act(() => vi.advanceTimersByTime(500));

    // The last value 'd' should be reflected after the delay
    expect(result.current).toBe('d');
  });

  it('should not update before delay completes', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 1000), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'b' });
    act(() => vi.advanceTimersByTime(999));
    expect(result.current).toBe('a');

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('b');
  });

  it('should work with different types (numbers)', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 100), {
      initialProps: { value: 0 },
    });

    rerender({ value: 42 });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe(42);
  });

  it('should work with object references', () => {
    const obj1 = { a: 1 };
    const obj2 = { a: 2 };

    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 100), {
      initialProps: { value: obj1 },
    });

    rerender({ value: obj2 });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe(obj2);
  });

  it('should cleanup timeout on unmount', () => {
    const { unmount, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'b' });
    unmount();

    // No error should occur when advancing timers after unmount
    act(() => vi.advanceTimersByTime(500));
  });
});

describe('useThrottle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-22'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call callback on first call', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottle(callback, 1000));

    act(() => {
      result.current('arg1');
    });
    expect(callback).toHaveBeenCalledWith('arg1');
  });

  it('should throttle subsequent calls within delay', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottle(callback, 1000));

    act(() => {
      result.current('first');
    });
    act(() => {
      result.current('second');
    });
    act(() => {
      result.current('third');
    });

    // Only first call should execute
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('first');
  });

  it('should allow next call after delay', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottle(callback, 1000));

    act(() => {
      result.current('first');
    });

    // Advance past delay
    act(() => {
      vi.setSystemTime(new Date(Date.now() + 1001));
    });

    act(() => {
      result.current('second');
    });

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenNthCalledWith(1, 'first');
    expect(callback).toHaveBeenNthCalledWith(2, 'second');
  });

  it('should pass through multiple arguments', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useThrottle(callback, 1000));

    act(() => {
      result.current('a', 1, true);
    });

    expect(callback).toHaveBeenCalledWith('a', 1, true);
  });

  it('should return a stable function reference across renders', () => {
    const callback = vi.fn();
    const { result, rerender } = renderHook(
      ({ cb }) => useThrottle(cb, 1000),
      { initialProps: { cb: callback } },
    );

    const firstRef = result.current;
    rerender({ cb: callback });
    expect(result.current).toBe(firstRef);
  });
});
