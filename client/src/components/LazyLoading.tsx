import React, { Suspense, lazy, ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Cpu, Zap } from 'lucide-react';

// Performance Loading Component
const PerformanceLoader = ({ message = "Yükleniyor..." }: { message?: string }) => (
  <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-br from-blue-50 to-purple-50">
    <motion.div 
      className="text-center p-8"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 mx-auto"
        >
          <Cpu className="w-16 h-16 text-blue-500" />
        </motion.div>
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute -top-1 -right-1"
        >
          <Zap className="w-6 h-6 text-yellow-500" />
        </motion.div>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        Performans Optimizasyonu Aktif
      </h3>
      <p className="text-sm text-gray-600 mb-4">{message}</p>
      
      <div className="flex items-center justify-center gap-2 text-xs text-blue-600">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Lazy Loading
        </motion.div>
        <span>•</span>
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
        >
          Code Splitting
        </motion.div>
        <span>•</span>
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
        >
          Önbellekleme
        </motion.div>
      </div>
    </motion.div>
  </div>
);

// Error Boundary for Lazy Components using Function Component
interface LazyErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

function LazyErrorBoundary({ children }: { children: React.ReactNode }) {
  const [hasError, setHasError] = React.useState<boolean>(false);

  React.useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('LazyLoading Error:', error.error);
      setHasError(true);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleReload = () => {
    // Guard against rapid repeated reloads to avoid reload storms
    const key = 'reload_guard_lazyloading';
    const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');
    
    if (reloadCount < 3) {
      sessionStorage.setItem(key + '_count', String(reloadCount + 1));
      window.location.reload();
    } else {
      // Too many reloads, clear the counter and show error
      console.error('Too many reload attempts, stopping reload cycle');
      sessionStorage.removeItem(key + '_count');
    }
  };

  if (hasError) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-red-50">
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">⚠</span>
          </div>
          <h3 className="text-lg font-semibold text-red-800 mb-2">
            Bileşen Yükleme Hatası
          </h3>
          <p className="text-sm text-red-600 mb-4">
            Bu sayfa yüklenirken bir hata oluştu.
          </p>
          <button 
            onClick={handleReload}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
          >
            Sayfayı Yenile
          </button>
        </div>
      </div>
    );
  }

  return children;
}

// Higher Order Component for Lazy Loading
export function withLazyLoading<P extends Record<string, unknown>>(
  importFunction: () => Promise<{ default: ComponentType<P> }>,
  loaderMessage?: string
) {
  const LazyComponent = lazy(importFunction);

  return function LazyWrapper(props: P) {
    return (
      <LazyErrorBoundary>
        <Suspense fallback={<PerformanceLoader message={loaderMessage} />}>
          <LazyComponent {...(props as any)} />
        </Suspense>
      </LazyErrorBoundary>
    );
  };
}

// Preload function for critical routes
export function preloadComponent(importFunction: () => Promise<{ default: ComponentType<any> }>) {
  // Preload after a delay to not block initial render
  setTimeout(() => {
    importFunction();
  }, 100);
}

// Progressive loading hook
export function useProgressiveLoading(dependencies: string[]) {
  const [loadingStates, setLoadingStates] = React.useState<Record<string, boolean>>({});

  const setLoading = React.useCallback((key: string, isLoading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: isLoading
    }));
  }, []);

  const isAnyLoading = React.useMemo(
    () => Object.values(loadingStates).some(Boolean),
    [loadingStates]
  );

  return {
    setLoading,
    isLoading: (key: string) => loadingStates[key] || false,
    isAnyLoading,
    allLoadingStates: loadingStates
  };
}

// Route-based lazy components
export const LazyPages = {
  Home: withLazyLoading(
    () => import('@/pages/Home'),
    'Ana sayfa yükleniyor...'
  ),
  
  Blog: withLazyLoading(
    () => import('@/pages/Blog'),
    'Blog sayfası yükleniyor...'
  ),
  
  BlogDetail: withLazyLoading(
    () => import('@/pages/BlogDetail'),
    'Blog detayı yükleniyor...'
  ),
  
  CalculationDetail: withLazyLoading(
    () => import('@/pages/CalculationDetail'),
    'Hesaplama detayı yükleniyor...'
  ),
  
  CategoryPage: withLazyLoading(
    () => import('@/pages/CategoryPage'),
    'Kategori sayfası yükleniyor...'
  ),
  
  Contact: withLazyLoading(
    () => import('@/pages/Contact'),
    'İletişim sayfası yükleniyor...'
  ),
  
  // Admin pages
  AdminDashboard: withLazyLoading(
    () => import('@/pages/admin/Dashboard'),
    'Yönetim paneli yükleniyor...'
  ),
  
  AdminLogin: withLazyLoading(
    () => import('@/pages/admin/Login'),
    'Giriş sayfası yükleniyor...'
  ),
  
  AdminBlogManagement: withLazyLoading(
    () => import('@/pages/admin/BlogManagement'),
    'Blog yönetimi yükleniyor...'
  ),
  
  AdminCalculations: withLazyLoading(
    () => import('@/pages/admin/Calculations'),
    'Hesaplama yönetimi yükleniyor...'
  ),
  
  AdminCategories: withLazyLoading(
    () => import('@/pages/admin/Categories'),
    'Kategori yönetimi yükleniyor...'
  ),
  
  AdminSettings: withLazyLoading(
    () => import('@/pages/admin/Settings'),
    'Ayarlar yükleniyor...'
  ),

  AdminAdvancedSettings: withLazyLoading(
    () => import('@/pages/admin/AdvancedSettings'),
    'Gelişmiş tema ayarları yükleniyor...'
  ),
};

// Prefetch critical routes on app start
export function initializeLazyPreloading() {
  // Preload most likely next pages
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      preloadComponent(() => import('@/pages/Blog'));
      preloadComponent(() => import('@/pages/CategoryPage'));
    });
  } else {
    setTimeout(() => {
      preloadComponent(() => import('@/pages/Blog'));
      preloadComponent(() => import('@/pages/CategoryPage'));
    }, 2000);
  }
}
