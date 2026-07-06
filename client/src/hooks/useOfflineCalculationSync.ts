import { useState, useEffect, useCallback, useRef } from 'react';
import {
  saveOfflineCalculation,
  getPendingCalculations,
  getAllOfflineCalculations,
  updateSyncStatus,
  clearSyncedCalculations,
  type OfflineCalculation,
} from '@/lib/db';
import logger from '@/lib/logger';

interface SyncStats {
  pending: number;
  synced: number;
  failed: number;
  total: number;
}

interface UseOfflineCalculationSyncReturn {
  isOnline: boolean;
  syncStats: SyncStats;
  offlineCalculations: OfflineCalculation[];
  saveCalculation: (calc: Omit<OfflineCalculation, 'id' | 'syncStatus'>) => Promise<void>;
  syncPending: () => Promise<{ synced: number; failed: number }>;
  clearSynced: () => Promise<void>;
  retryFailed: () => Promise<{ synced: number; failed: number }>;
  isSyncing: boolean;
}

function nanoid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function useOfflineCalculationSync(): UseOfflineCalculationSyncReturn {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [offlineCalculations, setOfflineCalculations] = useState<OfflineCalculation[]>([]);
  const [syncStats, setSyncStats] = useState<SyncStats>({
    pending: 0,
    synced: 0,
    failed: 0,
    total: 0,
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const mountedRef = useRef(true);
  const onlineRef = useRef(isOnline);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    onlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      const all = await getAllOfflineCalculations();
      const pending = all.filter((c) => c.syncStatus === 'pending').length;
      const synced = all.filter((c) => c.syncStatus === 'synced').length;
      const failed = all.filter((c) => c.syncStatus === 'failed').length;
      if (mountedRef.current) {
        setOfflineCalculations(all);
        setSyncStats({ pending, synced, failed, total: all.length });
      }
    } catch {
      // IndexedDB not available
    }
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats, isOnline]);

  const saveCalculation = useCallback(
    async (calc: Omit<OfflineCalculation, 'id' | 'syncStatus'>) => {
      const entry: OfflineCalculation = {
        ...calc,
        id: nanoid(),
        syncStatus: isOnline ? 'synced' : 'pending',
      };

      try {
        await saveOfflineCalculation(entry);

        if (isOnline) {
          try {
            const resp = await fetch('/api/calculation-results', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(entry),
            });
            if (resp.ok) {
              await updateSyncStatus(entry.id, 'synced');
            } else {
              await updateSyncStatus(entry.id, 'failed');
            }
          } catch {
            await updateSyncStatus(entry.id, 'pending');
          }
        }

        await refreshStats();
      } catch (err) {
        logger.error('[OfflineSync] Save failed:', err);
      }
    },
    [isOnline, refreshStats],
  );

  const syncPending = useCallback(async (): Promise<{ synced: number; failed: number }> => {
    if (!navigator.onLine) return { synced: 0, failed: 0 };

    setIsSyncing(true);
    let synced = 0;
    let failed = 0;

    try {
      const pending = await getPendingCalculations();
      for (const calc of pending) {
        try {
          const resp = await fetch('/api/calculation-results', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(calc),
          });
          if (resp.ok) {
            await updateSyncStatus(calc.id, 'synced');
            synced++;
          } else {
            await updateSyncStatus(calc.id, 'failed');
            failed++;
          }
        } catch {
          await updateSyncStatus(calc.id, 'failed');
          failed++;
        }
      }
      await refreshStats();
    } catch (err) {
      logger.error('[OfflineSync] Sync failed:', err);
    } finally {
      if (mountedRef.current) setIsSyncing(false);
    }

    return { synced, failed };
  }, [refreshStats]);

  const clearSynced = useCallback(async () => {
    await clearSyncedCalculations();
    await refreshStats();
  }, [refreshStats]);

  const retryFailed = useCallback(async () => {
    setIsSyncing(true);
    let synced = 0;
    let failed = 0;

    try {
      const all = await getAllOfflineCalculations();
      const failedItems = all.filter((c) => c.syncStatus === 'failed');
      for (const calc of failedItems) {
        try {
          await updateSyncStatus(calc.id, 'pending');
          const resp = await fetch('/api/calculation-results', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(calc),
          });
          if (resp.ok) {
            await updateSyncStatus(calc.id, 'synced');
            synced++;
          } else {
            await updateSyncStatus(calc.id, 'failed');
            failed++;
          }
        } catch {
          await updateSyncStatus(calc.id, 'failed');
          failed++;
        }
      }
      await refreshStats();
    } catch (err) {
      logger.error('[OfflineSync] Retry failed:', err);
    } finally {
      if (mountedRef.current) setIsSyncing(false);
    }

    return { synced, failed };
  }, [refreshStats]);

  useEffect(() => {
    if (isOnline && !isSyncing) {
      syncPending();
    }
  }, [isOnline, isSyncing, syncPending]);

  return {
    isOnline,
    syncStats,
    offlineCalculations,
    saveCalculation,
    syncPending,
    clearSynced,
    retryFailed,
    isSyncing,
  };
}
