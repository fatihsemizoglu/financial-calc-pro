import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, RefreshCw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useOffline } from '@/contexts/OfflineContext';

export function OfflineBanner() {
  const { isOnline, wasOffline, offlineBannerDismissed, dismissOfflineBanner } = useOffline();
  const [showReconnected, setShowReconnected] = useState(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOnline && wasOffline) {
      setShowReconnected(true);
      reconnectTimerRef.current = setTimeout(() => setShowReconnected(false), 5000);
    }
    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [isOnline, wasOffline]);

  if (offlineBannerDismissed) return null;

  return (
    <AnimatePresence>
      {!isOnline && !offlineBannerDismissed && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-[9999]"
        >
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-center gap-2 text-amber-800 text-sm">
            <WifiOff className="h-4 w-4 flex-shrink-0" />
            <span>
              Şu anda çevrimdışısınız. Önceden ziyaret ettiğiniz sayfalar ve hesaplamalar hâlâ
              kullanılabilir.
            </span>
            <button
              onClick={() => window.location.reload()}
              className="p-1 hover:bg-amber-100 rounded transition-colors flex-shrink-0"
              aria-label="Yenile"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={dismissOfflineBanner}
              className="p-1 hover:bg-amber-100 rounded transition-colors flex-shrink-0"
              aria-label="Kapat"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {showReconnected && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-[9999]"
        >
          <div className="bg-green-50 border-b border-green-200 px-4 py-2.5 flex items-center justify-center gap-2 text-green-800 text-sm">
            <Wifi className="h-4 w-4 flex-shrink-0" />
            <span>İnternet bağlantınız geri geldi. Tüm özellikler kullanılabilir.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
