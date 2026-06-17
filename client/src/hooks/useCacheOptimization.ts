import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

// Akıllı cache stratejileri
export const CACHE_KEYS = {
  CALCULATIONS: '/api/calculations',
  CATEGORIES: '/api/categories',
  BLOG_POSTS: '/api/blog-posts',
  USER_PROFILE: '/api/user',
} as const;

// Kritik veriler için aggressive caching
export function useCachedCalculations() {
  return useQuery({
    queryKey: [CACHE_KEYS.CALCULATIONS],
    staleTime: 1000 * 60 * 15, // 15 dakika fresh
    gcTime: 1000 * 60 * 60, // 1 saat cache
    refetchOnMount: false, // Mount'da refetch yapma
    refetchOnWindowFocus: false,
  });
}

// Sık değişen veriler için normal caching
export function useCachedBlogPosts() {
  return useQuery({
    queryKey: [CACHE_KEYS.BLOG_POSTS],
    staleTime: 1000 * 60 * 5, // 5 dakika fresh
    gcTime: 1000 * 60 * 15, // 15 dakika cache
  });
}

// Az değişen veriler için long-term caching
export function useCachedCategories() {
  return useQuery({
    queryKey: [CACHE_KEYS.CATEGORIES],
    staleTime: 1000 * 60 * 30, // 30 dakika fresh
    gcTime: 1000 * 60 * 60 * 2, // 2 saat cache
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

// Background prefetch için hook
export function usePrefetchStrategy() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Sayfa yüklendiğinde kritik verileri prefetch et
    const prefetchCriticalData = async () => {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: [CACHE_KEYS.CATEGORIES],
          staleTime: 1000 * 60 * 30,
        }),
        queryClient.prefetchQuery({
          queryKey: [CACHE_KEYS.CALCULATIONS],
          staleTime: 1000 * 60 * 15,
        }),
      ]);
    };

    // 2 saniye sonra prefetch başlat (initial render'ı bloke etme)
    const timeoutId = setTimeout(prefetchCriticalData, 2000);
    return () => clearTimeout(timeoutId);
  }, [queryClient]);
}

// Cache invalidation helper
export function useOptimizedInvalidation() {
  const queryClient = useQueryClient();

  return {
    invalidateCalculations: () => {
      queryClient.invalidateQueries({
        queryKey: [CACHE_KEYS.CALCULATIONS],
        exact: false,
        refetchType: 'active', // Sadece aktif queryleri refetch et
      });
    },

    invalidateCategories: () => {
      queryClient.invalidateQueries({
        queryKey: [CACHE_KEYS.CATEGORIES],
        exact: false,
        refetchType: 'active',
      });
    },

    invalidateBlogPosts: () => {
      queryClient.invalidateQueries({
        queryKey: [CACHE_KEYS.BLOG_POSTS],
        exact: false,
        refetchType: 'active',
      });
    },

    // Selective invalidation - sadece gerekli cache'i temizle
    invalidateSpecific: (id: string, type: 'calculation' | 'category' | 'blog') => {
      const queryKey =
        type === 'calculation'
          ? CACHE_KEYS.CALCULATIONS
          : type === 'category'
            ? CACHE_KEYS.CATEGORIES
            : CACHE_KEYS.BLOG_POSTS;

      queryClient.invalidateQueries({
        queryKey: [queryKey, id],
        exact: true,
      });
    },
  };
}

// Memory cleanup hook
export function useMemoryCleanup() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Component unmount'da garbage collect
    return () => {
      queryClient.getQueryCache().clear();
    };
  }, [queryClient]);
}

// Optimistic updates helper
export function useOptimisticMutations() {
  const queryClient = useQueryClient();

  return {
    // Optimistic calculation update
    updateCalculationOptimistic: (id: string, newData: any) => {
      queryClient.setQueryData([CACHE_KEYS.CALCULATIONS, id], newData);
    },

    // Rollback on error
    rollbackCalculation: (id: string, previousData: any) => {
      queryClient.setQueryData([CACHE_KEYS.CALCULATIONS, id], previousData);
    },
  };
}
