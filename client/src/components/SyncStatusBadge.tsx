import { motion, AnimatePresence } from 'framer-motion';
import { CloudOff, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';
import { useOfflineCalculationSync } from '@/hooks/useOfflineCalculationSync';
import { useEffect, useState } from 'react';

export function SyncStatusBadge() {
  const { isOnline, syncStats, isSyncing, syncPending, retryFailed } = useOfflineCalculationSync();
  const [visible, setVisible] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<{ synced: number; failed: number } | null>(
    null,
  );

  useEffect(() => {
    if (isOnline && syncStats.pending > 0 && !isSyncing) {
      syncPending().then((result) => {
        setLastSyncResult(result);
        setVisible(true);
        if (result.failed === 0) {
          setTimeout(() => setVisible(false), 4000);
        }
      });
    }
  }, [isOnline, syncStats.pending, isSyncing, syncPending]);

  if (syncStats.total === 0 && !lastSyncResult) return null;

  return (
    <AnimatePresence>
      {(visible || syncStats.pending > 0 || syncStats.failed > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-20 right-4 z-[9999]"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-3 max-w-xs">
            <div className="flex items-center gap-2 text-sm">
              {isSyncing ? (
                <>
                  <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />
                  <span className="text-slate-600">Senkronize ediliyor...</span>
                </>
              ) : !isOnline ? (
                <>
                  <CloudOff className="h-4 w-4 text-amber-500" />
                  <span className="text-slate-600">
                    {syncStats.pending > 0
                      ? `${syncStats.pending} hesaplama senkronizasyon bekliyor`
                      : 'Çevrimdışı'}
                  </span>
                </>
              ) : syncStats.failed > 0 ? (
                <>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="text-slate-600">
                    {syncStats.failed} hesaplama senkronize edilemedi
                  </span>
                  <button
                    onClick={() => retryFailed()}
                    className="ml-1 text-xs text-blue-600 hover:underline"
                  >
                    Tekrar dene
                  </button>
                </>
              ) : lastSyncResult ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-slate-600">
                    {lastSyncResult.synced} hesaplama senkronize edildi
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
