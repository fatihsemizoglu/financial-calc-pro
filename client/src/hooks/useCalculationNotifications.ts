import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';

/**
 * Polls for new calculations and shows a toast notification.
 * Uses polling (every 5 minutes) since WebSocket is not available on Vercel serverless.
 */
export function useCalculationNotifications() {
  const lastKnownIdRef = useRef<number | null>(null);
  const isFirstLoadRef = useRef(true);

  const { data } = useQuery<{ calculations: { id: number; title: string; slug: string }[] }>({
    queryKey: ['/api/calculations?limit=1&page=1'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Poll every 5 minutes
    refetchOnWindowFocus: true,
    enabled: typeof window !== 'undefined',
  });

  useEffect(() => {
    if (!data?.calculations || data.calculations.length === 0) return;

    const latestCalc = data.calculations[0];
    if (!latestCalc) return;

    // First load: just store the ID, don't notify
    if (isFirstLoadRef.current) {
      lastKnownIdRef.current = latestCalc.id;
      isFirstLoadRef.current = false;
      return;
    }

    // New calculation detected
    if (latestCalc.id !== lastKnownIdRef.current) {
      const previousId = lastKnownIdRef.current;
      lastKnownIdRef.current = latestCalc.id;

      toast({
        title: 'Yeni Hesaplama Eklendi!',
        description: `${latestCalc.title} — Hesaplamalar sayfasında inceleyin.`,
        duration: 6000,
      });
    }
  }, [data]);

  return {
    latestId: lastKnownIdRef.current,
    latestTitle: data?.calculations?.[0]?.title,
  };
}
