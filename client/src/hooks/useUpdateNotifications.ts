/**
 * React hook for update notifications system
 *
 * Ref-in-cleanup warning is intentional - we want the latest callback map.
 */
/* eslint-disable react-hooks/exhaustive-deps */


import { useState, useEffect, useCallback, useRef } from 'react';
import {
  updateManager,
  UpdateNotification,
  UpdateProgress,
  UpdatePreferences,
} from '../lib/update-notifications';

// Types for the hook state
interface UseUpdateNotificationsReturn {
  // State
  activeUpdates: UpdateNotification[];
  updateProgress: Map<string, UpdateProgress>;
  preferences: UpdatePreferences;
  isInitialized: boolean;

  // Actions
  checkForUpdates: () => Promise<UpdateNotification[]>;
  dismissUpdate: (updateId: string) => void;
  executeUpdate: (
    updateId: string,
    mode: 'immediate' | 'background' | 'scheduled',
  ) => Promise<void>;
  updatePreferences: (preferences: Partial<UpdatePreferences>) => void;

  // Utility
  clearAllUpdates: () => void;
  getActiveUpdate: (updateId: string) => UpdateNotification | undefined;
  hasActiveUpdates: () => boolean;
  getCriticalUpdates: () => UpdateNotification[];
  getUpdatesByType: (type: UpdateNotification['type']) => UpdateNotification[];
}

export function useUpdateNotifications(): UseUpdateNotificationsReturn {
  const [activeUpdates, setActiveUpdates] = useState<UpdateNotification[]>([]);
  const [updateProgress, setUpdateProgress] = useState<Map<string, UpdateProgress>>(new Map());
  const [preferences, setPreferences] = useState<UpdatePreferences>(updateManager.getPreferences());
  const [isInitialized, setIsInitialized] = useState(false);

  const progressCallbacks = useRef<Map<string, Set<(progress: UpdateProgress) => void>>>(new Map());

  // Initialize the update manager
  useEffect(() => {
    updateManager.initializeRealtime();
    setIsInitialized(true);
  }, []);

  // Load active updates
  useEffect(() => {
    const updates = updateManager.getActiveUpdates();
    setActiveUpdates(updates);

    // Set up progress tracking for active updates
    updates.forEach((update) => {
      const handleProgress = (progress: UpdateProgress) => {
        if (progress.updateId === update.id) {
          setUpdateProgress((prev) => new Map(prev.set(update.id, progress)));

          // Remove completed/failed updates after delay
          if (progress.phase === 'completed' || progress.phase === 'failed') {
            setTimeout(() => {
              setActiveUpdates((current) => current.filter((u) => u.id !== update.id));
              setUpdateProgress((current) => {
                const newMap = new Map(current);
                newMap.delete(update.id);
                return newMap;
              });
            }, 5000);
          }
        }
      };

      if (!progressCallbacks.current.has(update.id)) {
        progressCallbacks.current.set(update.id, new Set());
      }
      progressCallbacks.current.get(update.id)!.add(handleProgress);
      updateManager.registerProgressCallback(update.id, handleProgress);
    });

    // Cleanup function
    return () => {
      updates.forEach((update) => {
        const callbacks = progressCallbacks.current.get(update.id);
        if (callbacks) {
          callbacks.forEach((callback) => {
            updateManager.unregisterProgressCallback(update.id, callback);
          });
          progressCallbacks.current.delete(update.id);
        }
      });
    };
  }, [isInitialized]);

  // Check for updates
  const checkForUpdates = useCallback(async (): Promise<UpdateNotification[]> => {
    try {
      const updates = await updateManager.checkForUpdates();
      return updates;
    } catch (error) {
      console.error('Failed to check for updates:', error);
      return [];
    }
  }, []);

  // Dismiss update
  const dismissUpdate = useCallback((updateId: string) => {
    updateManager.dismissUpdate(updateId);
    setActiveUpdates((current) => current.filter((update) => update.id !== updateId));
    setUpdateProgress((current) => {
      const newMap = new Map(current);
      newMap.delete(updateId);
      return newMap;
    });
  }, []);

  // Execute update
  const executeUpdate = useCallback(
    async (updateId: string, mode: 'immediate' | 'background' | 'scheduled') => {
      try {
        await updateManager.executeUpdate(updateId, mode);
      } catch (error) {
        console.error('Failed to execute update:', error);
        throw error;
      }
    },
    [],
  );

  // Update preferences
  const updatePreferences = useCallback(
    (newPreferences: Partial<UpdatePreferences>) => {
      const updated = { ...preferences, ...newPreferences };
      setPreferences(updated);
      updateManager.updatePreferences(newPreferences);
    },
    [preferences],
  );

  // Clear all updates
  const clearAllUpdates = useCallback(() => {
    updateManager.clearAllUpdates();
    setActiveUpdates([]);
    setUpdateProgress(new Map());
  }, []);

  // Get active update by ID
  const getActiveUpdate = useCallback(
    (updateId: string): UpdateNotification | undefined => {
      return activeUpdates.find((update) => update.id === updateId);
    },
    [activeUpdates],
  );

  // Check if there are active updates
  const hasActiveUpdates = useCallback((): boolean => {
    return activeUpdates.length > 0;
  }, [activeUpdates]);

  // Get critical updates
  const getCriticalUpdates = useCallback((): UpdateNotification[] => {
    return activeUpdates.filter(
      (update) => update.type === 'critical' || update.priority === 'critical',
    );
  }, [activeUpdates]);

  // Get updates by type
  const getUpdatesByType = useCallback(
    (type: UpdateNotification['type']): UpdateNotification[] => {
      return activeUpdates.filter((update) => update.type === type);
    },
    [activeUpdates],
  );

  return {
    // State
    activeUpdates,
    updateProgress,
    preferences,
    isInitialized,

    // Actions
    checkForUpdates,
    dismissUpdate,
    executeUpdate,
    updatePreferences,

    // Utility
    clearAllUpdates,
    getActiveUpdate,
    hasActiveUpdates,
    getCriticalUpdates,
    getUpdatesByType,
  };
}

export default useUpdateNotifications;
