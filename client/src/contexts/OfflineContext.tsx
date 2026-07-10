import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';

interface OfflineState {
  isOnline: boolean;
  isOffline: boolean;
  wasOffline: boolean;
  lastOnlineAt: Date | null;
  lastOfflineAt: Date | null;
}

interface OfflineContextValue extends OfflineState {
  dismissOfflineBanner: () => void;
  offlineBannerDismissed: boolean;
}

const OfflineContext = createContext<OfflineContextValue | null>(null);

const DISMISS_KEY = 'fc_offline_dismissed';

function getStoredDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const { ts } = JSON.parse(raw) as { ts: number };
    return Date.now() - ts < 5 * 60 * 1000;
  } catch {
    return false;
  }
}

function storeDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, JSON.stringify({ ts: Date.now() }));
  } catch {
    // localStorage may be unavailable or full; dismissal persistence is optional.
  }
}

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OfflineState>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    wasOffline: false,
    lastOnlineAt: null,
    lastOfflineAt: null,
  });
  const [offlineBannerDismissed, setOfflineBannerDismissed] = useState(getStoredDismissed);

  useEffect(() => {
    const handleOnline = () => {
      setState((prev) => ({
        ...prev,
        isOnline: true,
        isOffline: false,
        wasOffline: prev.isOffline || prev.wasOffline,
        lastOnlineAt: new Date(),
      }));
    };

    const handleOffline = () => {
      setState((prev) => ({
        ...prev,
        isOnline: false,
        isOffline: true,
        lastOfflineAt: new Date(),
      }));
      setOfflineBannerDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const dismissOfflineBanner = useCallback(() => {
    storeDismissed();
    setOfflineBannerDismissed(true);
  }, []);

  return (
    <OfflineContext.Provider value={{ ...state, dismissOfflineBanner, offlineBannerDismissed }}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline(): OfflineContextValue {
  const ctx = useContext(OfflineContext);
  if (!ctx) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return ctx;
}
