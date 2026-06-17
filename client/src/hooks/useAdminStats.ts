import { useQuery } from '@tanstack/react-query';

/**
 * System Health interface from server
 */
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    memory: boolean;
    uptime: boolean;
    recentErrors: boolean;
  };
  stats: {
    requests: {
      total: number;
      successful: number;
      failed: number;
      averageDuration: number;
    };
    memory: {
      heapUsed: number;
      heapTotal: number;
      external: number;
      unit: string;
    };
    uptime: {
      seconds: number;
      formatted: string;
    };
    endpoints: Record<
      string,
      {
        requests: number;
        avgDuration: number;
        errorRate: number;
      }
    >;
  };
}

/**
 * Cache statistics interface
 */
export interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  errors: number;
  hitRate: number;
  size: number;
}

/**
 * Hook for fetching system health
 */
export function useSystemHealth() {
  return useQuery<SystemHealth>({
    queryKey: ['/api/admin/health'],
    staleTime: 1000 * 30, // 30 seconds
    refetchInterval: 1000 * 60, // Refresh every minute
    retry: 2,
  });
}

/**
 * Hook for fetching cache statistics
 */
export function useCacheStats() {
  return useQuery<CacheStats>({
    queryKey: ['/api/admin/cache/stats'],
    staleTime: 1000 * 60, // 1 minute
    refetchInterval: 1000 * 60 * 2, // Refresh every 2 minutes
    retry: 1,
  });
}

/**
 * Hook for fetching performance metrics
 */
export function usePerformanceMetrics() {
  return useQuery({
    queryKey: ['/api/admin/performance'],
    staleTime: 1000 * 15, // 15 seconds
    refetchInterval: 1000 * 30, // Refresh every 30 seconds
    retry: 1,
    select: (data: SystemHealth) => ({
      uptime: data.stats.uptime,
      memory: data.stats.memory,
      requests: data.stats.requests,
      topEndpoints: Object.entries(data.stats.endpoints)
        .sort((a, b) => b[1].requests - a[1].requests)
        .slice(0, 5),
    }),
  });
}

/**
 * Hook for admin dashboard data
 */
export function useAdminDashboard() {
  const health = useSystemHealth();
  const cache = useCacheStats();
  const performance = usePerformanceMetrics();

  return {
    health,
    cache,
    performance,
    isLoading: health.isLoading || cache.isLoading || performance.isLoading,
    isError: health.isError || cache.isError || performance.isError,
  };
}

/**
 * Calculate health status color
 */
export function getHealthStatusColor(status: SystemHealth['status']): {
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case 'healthy':
      return {
        bg: 'bg-green-50',
        text: 'text-green-700',
        border: 'border-green-200',
      };
    case 'degraded':
      return {
        bg: 'bg-yellow-50',
        text: 'text-yellow-700',
        border: 'border-yellow-200',
      };
    case 'unhealthy':
      return {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
      };
    default:
      return {
        bg: 'bg-gray-50',
        text: 'text-gray-700',
        border: 'border-gray-200',
      };
  }
}

/**
 * Format memory usage for display
 */
export function formatMemoryUsage(memory: SystemHealth['stats']['memory']): string {
  return `${memory.heapUsed}${memory.unit} / ${memory.heapTotal}${memory.unit}`;
}

/**
 * Get performance grade based on metrics
 */
export function getPerformanceGrade(
  responseTime: number,
  errorRate: number,
): { grade: string; color: string; description: string } {
  if (responseTime < 100 && errorRate < 1) {
    return { grade: 'A+', color: 'text-green-600', description: 'Mükemmel' };
  }
  if (responseTime < 200 && errorRate < 2) {
    return { grade: 'A', color: 'text-green-500', description: 'Çok İyi' };
  }
  if (responseTime < 500 && errorRate < 5) {
    return { grade: 'B', color: 'text-blue-500', description: 'İyi' };
  }
  if (responseTime < 1000 && errorRate < 10) {
    return { grade: 'C', color: 'text-yellow-500', description: 'Orta' };
  }
  return { grade: 'D', color: 'text-red-500', description: 'Yavaş' };
}
