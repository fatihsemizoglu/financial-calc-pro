/**
 * Memory management hooks with intentional useEffect patterns.
 * The exhaustive-deps warnings are accepted for refs and performance-critical callbacks.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useCallback, useRef, useState } from 'react';
import logger from '@/lib/logger';

// Memory monitoring hook
export function useMemoryMonitoring() {
  const [memoryInfo, setMemoryInfo] = useState<{
    used: number;
    total: number;
    percentage: number;
  } | null>(null);

  useEffect(() => {
    const checkMemory = () => {
      // performance.memory exists in Chrome but is not in TypeScript types
      const perf = performance as Performance & {
        memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
      };
      if (perf.memory) {
        const memory = (performance as any).memory;
        const used = memory.usedJSHeapSize;
        const total = memory.totalJSHeapSize;
        const percentage = Math.round((used / total) * 100);

        setMemoryInfo({ used, total, percentage });

        // Warning if memory usage is high
        if (percentage > 80) {
          console.warn(`Yüksek bellek kullanımı: ${percentage}%`);
        }
      }
    };

    // Check memory every 30 seconds
    const interval = setInterval(checkMemory, 30000);
    checkMemory(); // Initial check

    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return {
    memoryInfo,
    formattedMemoryInfo: memoryInfo
      ? {
          used: formatBytes(memoryInfo.used),
          total: formatBytes(memoryInfo.total),
          percentage: memoryInfo.percentage,
        }
      : null,
  };
}

// Cleanup hook for preventing memory leaks
export function useCleanup(cleanupFn: () => void, deps: React.DependencyList = []) {
  const cleanupRef = useRef(cleanupFn);
  cleanupRef.current = cleanupFn;

  useEffect(() => {
    return () => cleanupRef.current();
  }, deps);
}

// Event listener cleanup hook
export function useEventListener<T extends keyof WindowEventMap>(
  eventType: T,
  handler: (event: WindowEventMap[T]) => void,
  element: EventTarget = window,
  options: AddEventListenerOptions = {},
) {
  const savedHandler = useRef<(event: WindowEventMap[T]) => void>();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!element?.addEventListener) return;

    const eventListener = (event: Event) => {
      savedHandler.current?.(event as WindowEventMap[T]);
    };

    element.addEventListener(eventType, eventListener, options);

    return () => {
      element.removeEventListener(eventType, eventListener, options);
    };
  }, [eventType, element, options]);
}

// Intersection Observer cleanup hook
export function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: IntersectionObserverInit = {},
) {
  const observerRef = useRef<IntersectionObserver>();
  // Stabilize callback via ref so the observer is not torn down/rebuilt on
  // every parent render (avoids a leak when callers pass inline callbacks).
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!elementRef.current) return;

    observerRef.current = new IntersectionObserver((entries) => callbackRef.current(entries), {
      threshold: 0.1,
      rootMargin: '0px',
      ...options,
    });

    observerRef.current.observe(elementRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [elementRef, options]);

  return observerRef.current;
}

// Mutation Observer cleanup hook
export function useMutationObserver(
  elementRef: React.RefObject<Element>,
  callback: (mutations: MutationRecord[]) => void,
  options: MutationObserverInit = {},
) {
  const observerRef = useRef<MutationObserver>();
  // Stabilize callback via ref so the observer is not torn down/rebuilt on
  // every parent render (avoids a leak when callers pass inline callbacks).
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!elementRef.current) return;

    observerRef.current = new MutationObserver((mutations) => callbackRef.current(mutations));
    observerRef.current.observe(elementRef.current, {
      childList: true,
      subtree: true,
      ...options,
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [elementRef, options]);

  return observerRef.current;
}

// Debounced value hook with cleanup
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Throttled callback hook
export function useThrottle<T extends (...args: any[]) => any>(callback: T, delay: number): T {
  const throttledCallback = useRef<T>();
  const lastExecuted = useRef<number>(0);

  const throttled = useCallback(
    (...args: any[]) => {
      const now = Date.now();

      if (now - lastExecuted.current >= delay) {
        lastExecuted.current = now;
        return callback(...args);
      }
    },
    [callback, delay],
  ) as T;

  throttledCallback.current = throttled;

  return throttled;
}

// Resource preloading hook with cleanup
export function usePreloadResources(
  resources: Array<{
    href: string;
    as: string;
    type?: string;
    condition?: boolean;
  }>,
) {
  const linksRef = useRef<HTMLLinkElement[]>([]);
  // Stabilize the resources array so inline literals don't trigger teardown
  // and rebuild of <link> elements on every parent render, while still
  // rebuilding when the actual resource set changes.
  const resourcesKey = JSON.stringify(resources);
  const resourcesRef = useRef(resources);
  resourcesRef.current = resources;

  useEffect(() => {
    // Clear existing preload links
    linksRef.current.forEach((link) => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    });
    linksRef.current = [];

    // Add new preload links
    resourcesRef.current.forEach((resource) => {
      if (resource.condition !== false) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource.href;
        link.as = resource.as;
        if (resource.type) link.type = resource.type;

        document.head.appendChild(link);
        linksRef.current.push(link);
      }
    });

    return () => {
      // Cleanup on unmount
      linksRef.current.forEach((link) => {
        if (document.head.contains(link)) {
          document.head.removeChild(link);
        }
      });
      linksRef.current = [];
    };
  }, [resourcesKey]); // eslint-disable-line react-hooks/exhaustive-deps
}

// Component mount/unmount tracking
export function useComponentLifecycle(
  componentName: string,
  onMount?: () => void,
  onUnmount?: () => void,
) {
  useEffect(() => {
    logger.debug(`🟢 ${componentName} monte edildi`);
    onMount?.();

    return () => {
      logger.debug(`🔴 ${componentName} unmount edildi`);
      onUnmount?.();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

// Automatic garbage collection trigger
export function useGarbageCollection(intervalMs: number = 60000) {
  useEffect(() => {
    const interval = setInterval(() => {
      if ('gc' in window && typeof (window as any).gc === 'function') {
        try {
          (window as any).gc();
          logger.debug('🧹 Manual garbage collection triggered');
        } catch {
          // Garbage collection not available or failed
        }
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intervalMs]);
}

// Hook to detect memory leaks
export function useMemoryLeakDetector(threshold: number = 50) {
  const mountCount = useRef(0);
  const unmountCount = useRef(0);
  const [counts, setCounts] = useState({ mount: 0, unmount: 0 });

  useEffect(() => {
    mountCount.current++;
    setCounts({ mount: mountCount.current, unmount: unmountCount.current });

    return () => {
      unmountCount.current++;

      const difference = mountCount.current - unmountCount.current;

      if (difference > threshold) {
        console.warn(
          `⚠️ Potansiyel memory leak tespit edildi! Mount: ${mountCount.current}, Unmount: ${unmountCount.current}`,
        );
      }
    };
  }, [threshold]);

  return {
    mountCount: counts.mount,
    unmountCount: counts.unmount,
    difference: counts.mount - counts.unmount,
  };
}

// WeakMap based cache with automatic cleanup
export function useWeakMapCache<K extends object, V>() {
  const cache = useRef(new WeakMap<K, V>());

  const set = useCallback((key: K, value: V) => {
    cache.current.set(key, value);
  }, []);

  const get = useCallback((key: K): V | undefined => {
    return cache.current.get(key);
  }, []);

  const has = useCallback((key: K): boolean => {
    return cache.current.has(key);
  }, []);

  const remove = useCallback((key: K): boolean => {
    return cache.current.delete(key);
  }, []);

  const clear = useCallback(() => {
    cache.current = new WeakMap();
  }, []);

  return { set, get, has, remove, clear };
}

// Performance observer hook
export function usePerformanceObserver(
  entryTypes: string[],
  callback: (entries: PerformanceObserverEntryList) => void,
) {
  const observerRef = useRef<PerformanceObserver>();
  // Stabilize callback via ref so the observer is not torn down/rebuilt on
  // every parent render (avoids a leak when callers pass inline callbacks).
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if ('PerformanceObserver' in window) {
      observerRef.current = new PerformanceObserver((entries) => callbackRef.current(entries));

      try {
        observerRef.current.observe({ entryTypes });
      } catch (error) {
        console.warn('PerformanceObserver desteklenmiyor:', error);
      }
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
    // entryTypes intentionally captured once; updates require a new mount.
  }, [entryTypes]);

  return observerRef.current;
}
