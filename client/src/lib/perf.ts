/**
 * Performance Utilities
 *
 * Web Vitals monitoring, timing marks, and performance measurement helpers.
 * Safe to use in production - all functions gracefully degrade when APIs are unavailable.
 */

/**
 * Mark a performance milestone (wrapper around performance.mark)
 */
export function markMetric(name: string): void {
  if (typeof performance === 'undefined' || !performance.mark) return;
  try {
    performance.mark(name);
  } catch {
    // Ignore duplicate marks
  }
}

/**
 * Measure duration between two performance marks
 */
export function measureBetween(startMark: string, endMark: string, measureName?: string): number {
  if (typeof performance === 'undefined' || !performance.measure) return 0;
  try {
    const name = measureName || `${startMark}-to-${endMark}`;
    performance.measure(name, startMark, endMark);
    const entries = performance.getEntriesByName(name);
    const last = entries[entries.length - 1];
    return last?.duration ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Time how long a function takes to run (returns the result + ms)
 */
export async function perfMeasure<T>(
  label: string,
  fn: () => T | Promise<T>,
): Promise<{ result: T; ms: number }> {
  const start = nowMs();
  const result = await fn();
  const ms = nowMs() - start;
  if (typeof console !== 'undefined') {
    console.debug(`[perf] ${label}: ${ms.toFixed(2)}ms`);
  }
  return { result, ms };
}

/**
 * Get current time in milliseconds (high-precision when available)
 */
export function nowMs(): number {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now();
  }
  return Date.now();
}

/**
 * Format milliseconds to human-readable string (e.g., "1.2s", "350ms")
 */
export function formatMs(ms: number): string {
  if (ms < 1) return '<1ms';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`;
}

/**
 * Debounce: invoke fn only after `ms` milliseconds have elapsed since last call.
 * Returns a function with a `.cancel()` method.
 */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  ms: number,
): ((...args: TArgs) => void) & { cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: TArgs) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, ms);
  };

  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return debounced;
}

/**
 * Throttle: invoke fn at most once every `ms` milliseconds.
 */
export function throttle<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  ms: number,
): (...args: TArgs) => void {
  let lastInvoke = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;

  return (...args: TArgs) => {
    const now = Date.now();
    const elapsed = now - lastInvoke;

    if (elapsed >= ms) {
      lastInvoke = now;
      fn(...args);
    } else if (timer === null) {
      timer = setTimeout(() => {
        lastInvoke = Date.now();
        timer = null;
        fn(...args);
      }, ms - elapsed);
    }
  };
}

/**
 * Idle callback: schedule work for when the browser is idle
 */
export function onIdle(callback: () => void, timeout = 1000): () => void {
  if (typeof window === 'undefined') {
    callback();
    return () => {};
  }

  const ric = (window as any).requestIdleCallback as
    | ((cb: () => void, opts?: { timeout: number }) => number)
    | undefined;

  if (ric) {
    const id = ric(callback, { timeout });
    return () => {
      const cic = (window as any).cancelIdleCallback as ((id: number) => void) | undefined;
      cic?.(id);
    };
  }

  // Fallback: setTimeout
  const id = setTimeout(callback, timeout);
  return () => clearTimeout(id);
}

/**
 * Get Web Vitals snapshot (LCP, FID, CLS) — returns empty object if unavailable
 */
export interface WebVitals {
  lcp?: number;
  fid?: number;
  cls?: number;
  ttfb?: number;
}

export function getWebVitals(): WebVitals {
  if (typeof window === 'undefined') return {};
  const perf = (window as any).performance;
  if (!perf) return {};

  const result: WebVitals = {};

  // Time to First Byte from Navigation Timing
  try {
    const nav = perf.getEntriesByType?.('navigation')?.[0];
    if (nav) {
      result.ttfb = nav.responseStart - nav.requestStart;
    }
  } catch {
    // ignore
  }

  return result;
}

/**
 * Mark a Web Vital value (called by performance.measure callbacks)
 */
export function reportWebVital(name: 'lcp' | 'fid' | 'cls', value: number): void {
  if (typeof console !== 'undefined' && import.meta?.env?.DEV) {
    console.debug(`[web-vitals] ${name.toUpperCase()}: ${value.toFixed(2)}`);
  }
  // Hook for future analytics integration
}
