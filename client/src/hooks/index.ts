// Hooks barrel file - re-export all hooks for easier imports

// Mobile & UI
export { useIsMobile } from './use-mobile';
export { useTouchGestures } from './useTouchGestures';
export { useMouseMove } from './useMouseMove';
export { usePullToRefresh } from './usePullToRefresh';
export { useHapticFeedback, triggerHaptic } from './useHapticFeedback';

// Toast & Notifications
export { useToast } from './use-toast';
export { useUpdateNotifications } from './useUpdateNotifications';

// Realtime & WebSocket
export { useWebSocket } from './useWebSocket';

// Search & SEO
export { useEnhancedSearch } from './useEnhancedSearch';
export { useSEO } from './useSEO';
export { useVoiceSearch } from './useVoiceSearch';

// Admin & Stats
export {
  useAdminDashboard,
  useSystemHealth,
  useCacheStats,
  usePerformanceMetrics,
} from './useAdminStats';
export type { SystemHealth, CacheStats } from './useAdminStats';

// Data Fetching & Cache
export { useLiveData } from './useLiveData';
export { useCachedCalculations, CACHE_KEYS } from './useCacheOptimization';
export { useFormPersistence } from './useFormPersistence';

// Connection Manager
export { useConnectionManager } from './useConnectionManager';

// Navigation & State
export { useNavigationState } from './useNavigationState';
export { useServiceWorker } from './useServiceWorker';

// Auth
export { useAuth } from '../contexts/AuthContext';
