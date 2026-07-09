import { useEffect, useCallback, useState } from 'react';
import { useOffline } from '@/contexts/OfflineContext';
import { processQueue, getQueueSize } from '@/lib/backgroundSync';
import logger from '@/lib/logger';

export function useBackgroundSync() {
  const { isOnline } = useOffline();
  const [pendingCount, setPendingCount] = useState(getQueueSize);
  const [isProcessing, setIsProcessing] = useState(false);

  const sync = useCallback(async () => {
    if (isProcessing || !isOnline) return;
    setIsProcessing(true);
    try {
      const result = await processQueue();
      if (result.success > 0) {
        logger.log(`Background sync: ${result.success} istek senkronize edildi`);
      }
      if (result.failed > 0) {
        logger.warn(`Background sync: ${result.failed} istek başarısız`);
      }
    } catch (err) {
      logger.error('Background sync hatası:', err);
    } finally {
      setIsProcessing(false);
      setPendingCount(getQueueSize());
    }
  }, [isOnline, isProcessing]);

  useEffect(() => {
    if (isOnline && getQueueSize() > 0) {
      sync();
    }
    const interval = setInterval(() => {
      setPendingCount(getQueueSize());
    }, 5000);
    return () => clearInterval(interval);
  }, [isOnline, sync]);

  return {
    pendingCount,
    isProcessing,
    sync,
    hasPending: pendingCount > 0,
  };
}
