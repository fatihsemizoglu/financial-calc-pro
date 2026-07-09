import * as React from 'react';
import logger from '@/lib/logger';

interface ServiceWorkerState {
  isSupported: boolean;
  isRegistered: boolean;
  isUpdateAvailable: boolean;
  registration: ServiceWorkerRegistration | null;
  error: string | null;
}

export function useServiceWorker() {
  const [state, setState] = React.useState<ServiceWorkerState>({
    isSupported: typeof window !== 'undefined' && 'serviceWorker' in navigator,
    isRegistered: false,
    isUpdateAvailable: false,
    registration: null,
    error: null,
  });

  // Development ortamında Service Worker'ı devre dışı bırak
  const isDevelopment = import.meta.env.DEV;

  React.useEffect(() => {
    if (!state.isSupported) {
      logger.log('Service Worker desteklenmiyor');
      return;
    }

    // Development ortamında Service Worker'ı tamamen devre dışı bırak
    if (isDevelopment) {
      logger.log('Service Worker: Development ortamında devre dışı');
      const devCleanupKey = 'fc_sw_dev_cleanup_done';
      if (sessionStorage.getItem(devCleanupKey)) {
        logger.log('Service Worker: Development temizliği zaten yapıldı');
        return;
      }
      sessionStorage.setItem(devCleanupKey, '1');

      // Unregister all existing service workers
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          const unregisterPromises = registrations.map((registration) => {
            logger.log('Service Worker: Kayıt kaldırılıyor:', registration.scope);
            return registration.unregister();
          });

          return Promise.all(unregisterPromises);
        })
        .then(() => {
          // Clear all caches in development
          if ('caches' in window) {
            return caches.keys().then((cacheNames) => {
              return Promise.all(
                cacheNames.map((cacheName) => {
                  logger.log('Service Worker: Cache siliniyor:', cacheName);
                  return caches.delete(cacheName);
                }),
              );
            }) as Promise<void>;
          }
          return;
        })
        .then(() => {
          logger.log('Service Worker: Development temizliği tamamlandı');
        })
        .catch((error) => {
          logger.error('Service Worker temizliği hatası:', error);
        });

      return;
    }

    registerServiceWorker();
  }, [state.isSupported, isDevelopment]);

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        type: 'module',
        updateViaCache: 'none',
      });

      logger.log('Service Worker kayıt edildi:', registration);

      setState((prev) => ({
        ...prev,
        isRegistered: true,
        registration,
      }));

      // Listen for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;

        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setState((prev) => ({ ...prev, isUpdateAvailable: true }));
              logger.log('Service Worker güncellemesi mevcut');
            }
          });
        }
      });

      // Listen for controller changes were previously triggering an automatic reload.
      // Auto-reloading the page on SW controller changes can cause reload loops
      // in development or during rapid updates. We intentionally avoid an
      // automatic reload here and let the application update flow be triggered
      // explicitly (via updateServiceWorker and a user-initiated reload).

      // Check for waiting service worker
      if (registration.waiting) {
        setState((prev) => ({ ...prev, isUpdateAvailable: true }));
      }
    } catch (error) {
      console.error('Service Worker kayıt hatası:', error);
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Bilinmeyen hata',
      }));
    }
  };

  const updateServiceWorker = () => {
    if (state.registration?.waiting) {
      state.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  };

  const unregisterServiceWorker = async () => {
    if (state.registration) {
      const result = await state.registration.unregister();
      logger.log('Service Worker kaydı silindi:', result);
      setState((prev) => ({
        ...prev,
        isRegistered: false,
        registration: null,
        isUpdateAvailable: false,
      }));
    }
  };

  return {
    ...state,
    updateServiceWorker,
    unregisterServiceWorker,
    registerServiceWorker,
  };
}

// Cache management hook
export function useCacheManagement() {
  const [cacheSize, setCacheSize] = React.useState<number>(0);
  const [caches, setCaches] = React.useState<string[]>([]);

  React.useEffect(() => {
    getCacheInfo();
  }, []);

  const getCacheInfo = async () => {
    if (!('caches' in window)) {
      return;
    }

    try {
      const cacheNames = await window.caches.keys();
      setCaches(cacheNames);

      let totalSize = 0;
      for (const cacheName of cacheNames) {
        try {
          const cache = await window.caches.open(cacheName);
          if (!cache) continue;

          const requests = await cache.keys();

          for (const request of requests) {
            try {
              const response = await cache.match(request);
              if (response) {
                const blob = await response.blob();
                totalSize += blob.size;
              }
            } catch (error) {
              // Skip individual cache entry errors
              console.warn('Cache entry error:', error);
            }
          }
        } catch (error) {
          // Skip individual cache errors
          console.warn('Cache error:', cacheName, error);
        }
      }

      setCacheSize(totalSize);
    } catch (error) {
      console.error('Cache bilgisi alınamadı:', error);
    }
  };

  const clearCache = async (cacheName?: string): Promise<void> => {
    if (!('caches' in window)) {
      return;
    }

    try {
      if (cacheName) {
        await window.caches.delete(cacheName);
        logger.log(`Cache silindi: ${cacheName}`);
      } else {
        const cacheNames = await window.caches.keys();
        await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
        logger.log("Tüm cache'ler silindi");
      }

      await getCacheInfo(); // Refresh cache info
    } catch (error) {
      console.error('Cache silme hatası:', error);
    }
  };

  const formatCacheSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return {
    cacheSize: formatCacheSize(cacheSize),
    cacheCount: caches.length,
    caches,
    clearCache,
    refreshCacheInfo: getCacheInfo,
  };
}

// Offline detection hook
export function useOfflineStatus() {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [wasOffline, setWasOffline] = React.useState(false);

  React.useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        logger.log('İnternet bağlantısı geri geldi');
        // Could trigger cache sync here
        setWasOffline(false);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      logger.log('İnternet bağlantısı kesildi - offline mode aktif');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  return {
    isOnline,
    isOffline: !isOnline,
    wasOffline,
  };
}

// Performance monitoring hook
export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = React.useState<{
    loadTime: number;
    domContentLoaded: number;
    firstContentfulPaint: number;
    largestContentfulPaint: number;
  } | null>(null);

  React.useEffect(() => {
    // Wait for page load to complete
    const measurePerformance = (): void => {
      if ('performance' in window) {
        const navigation = performance.getEntriesByType(
          'navigation',
        )[0] as PerformanceNavigationTiming;

        if (!navigation) {
          console.warn('Navigation timing not available');
          return;
        }

        const paint = performance.getEntriesByType('paint');

        const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
        const domContentLoaded =
          navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart;

        let firstContentfulPaint = 0;
        let largestContentfulPaint = 0;

        paint.forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            firstContentfulPaint = entry.startTime;
          }
        });

        // Get LCP from PerformanceObserver if available
        if ('PerformanceObserver' in window) {
          try {
            const observer = new PerformanceObserver((entryList) => {
              const entries = entryList.getEntries();
              if (entries.length > 0) {
                largestContentfulPaint = entries[entries.length - 1]!.startTime;
              }
            });

            observer.observe({ entryTypes: ['largest-contentful-paint'] });

            // Stop observing after 10 seconds
            setTimeout(() => observer.disconnect(), 10000);
          } catch (error) {
            console.warn('LCP observation not supported:', error);
          }
        }

        const performanceMetrics = {
          loadTime,
          domContentLoaded,
          firstContentfulPaint,
          largestContentfulPaint,
        };

        setMetrics(performanceMetrics);

        // Send to Service Worker for potential analytics
        if ('serviceWorker' in navigator && navigator.serviceWorker?.controller) {
          navigator.serviceWorker.controller.postMessage({
            type: 'PERFORMANCE_REPORT',
            metrics: performanceMetrics,
          });
        }
      }
    };

    if (document.readyState === 'complete') {
      measurePerformance();
      return;
    } else {
      window.addEventListener('load', measurePerformance);
      return () => window.removeEventListener('load', measurePerformance);
    }
  }, []);

  return metrics;
}

// Preload resource hook
export function useResourcePreload() {
  const preloadResource = (href: string, as: string, type?: string) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    if (type) link.type = type;

    document.head.appendChild(link);

    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    };
  };

  const prefetchResource = (href: string) => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;

    document.head.appendChild(link);

    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    };
  };

  const preconnectOrigin = (origin: string) => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;

    document.head.appendChild(link);

    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    };
  };

  return {
    preloadResource,
    prefetchResource,
    preconnectOrigin,
  };
}
