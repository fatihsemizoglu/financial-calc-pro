import { lazy, Suspense, LazyExoticComponent, ComponentType } from 'react';

/**
 * Lazy loaded component wrapper with loading fallback
 * 
 * @param importFn - Dynamic import function
 * @param fallback - Loading fallback component or JSX
 * @returns LazyExoticComponent
 * 
 * @example
 * ```tsx
 * const Dashboard = lazyLoad(() => import('./pages/admin/Dashboard'));
 * 
 * <Suspense fallback={<LoadingSpinner />}>
 *   <Dashboard />
 * </Suspense>
 * ```
 */
export function lazyLoad<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: React.ReactNode
): LazyExoticComponent<T> {
  return lazy(importFn);
}

/**
 * Preload component in background for faster subsequent loads
 * 
 * @param importFn - Dynamic import function to preload
 */
export function preloadComponent(importFn: () => Promise<any>): void {
  if (typeof window !== 'undefined') {
    // Preload after a short delay to avoid blocking initial render
    setTimeout(() => {
      importFn().catch(() => {
        // Silently fail - preloading is best effort
      });
    }, 2000);
  }
}

/**
 * Preload multiple components
 * 
 * @param importFns - Array of import functions
 */
export function preloadComponents(importFns: Array<() => Promise<any>>): void {
  importFns.forEach(preloadComponent);
}

/**
 * Loading spinner component for lazy loaded content
 */
export function LazyLoadingSpinner({ text = 'Yükleniyor...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-violet-200"></div>
          <div className="w-12 h-12 rounded-full border-4 border-violet-600 border-t-transparent animate-spin absolute inset-0"></div>
        </div>
        <p className="text-slate-500 text-sm">{text}</p>
      </div>
    </div>
  );
}

/**
 * Skeleton loader component for content placeholders
 */
export function SkeletonLoader({ count = 1, className = '' }: { count?: number; className?: string }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2 mt-2"></div>
        </div>
      ))}
    </div>
  );
}

/**
 * Card skeleton loader
 */
export function CardSkeleton() {
  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl shadow-purple-500/5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-slate-200 rounded-xl"></div>
        <div className="w-16 h-4 bg-slate-200 rounded"></div>
      </div>
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded w-1/3"></div>
        <div className="h-4 bg-slate-200 rounded w-1/2"></div>
      </div>
    </div>
  );
}

/**
 * Table skeleton loader
 */
export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="flex gap-3">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-6 bg-slate-200 rounded flex-1"></div>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-3">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="h-10 bg-slate-100 rounded flex-1"></div>
          ))}
        </div>
      ))}
    </div>
  );
}

// Preload critical admin pages
export function preloadAdminPages() {
  preloadComponents([
    () => import('@/pages/admin/Dashboard'),
    () => import('@/pages/admin/Calculations'),
    () => import('@/pages/admin/BlogManagement'),
  ]);
}

// Preload public pages
export function preloadPublicPages() {
  preloadComponents([
    () => import('@/pages/Home'),
    () => import('@/pages/Blog'),
    () => import('@/pages/BlogDetail'),
  ]);
}
