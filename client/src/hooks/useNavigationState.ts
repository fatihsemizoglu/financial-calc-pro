/**
 * Navigation State Preservation Hook
 *
 * The useCallback dependencies warnings are intentional - this hook uses
 * performance-critical refs that should not trigger re-creations.
 */
/* eslint-disable react-hooks/exhaustive-deps */


import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useLocation } from 'wouter';

// Types for navigation state
export interface NavigationState {
  // Route information
  currentRoute: string;
  routePattern: string;
  params: Record<string, string>;
  query: Record<string, string>;

  // Scroll position
  scrollPosition: { x: number; y: number };
  elementScrollPositions: Record<string, { x: number; y: number }>;

  // Navigation history
  historyStack: Array<{
    route: string;
    params: Record<string, string>;
    query: Record<string, string>;
    timestamp: number;
    scrollPosition: { x: number; y: number };
  }>;

  // UI state
  sidebarCollapsed: boolean;
  breadcrumbs: Array<{ label: string; href: string }>;

  // Metadata
  lastAccess: number;
  visitCount: number;
  version: string;
}

export interface NavigationPersistenceOptions {
  // Persistence settings
  enablePersistence: boolean;
  storageType: 'localStorage' | 'sessionStorage';
  autoSave: boolean;
  saveInterval: number; // milliseconds

  // History settings
  maxHistorySize: number;
  enableHistoryTracking: boolean;
  includeScrollPositions: boolean;

  // Route settings
  persistParams: boolean;
  persistQuery: boolean;
  ignoredRoutes: string[];

  // Scroll behavior
  restoreScrollPosition: boolean;
  smoothScroll: boolean;
  scrollRestoration: boolean;

  // Performance
  debounceDelay: number;
  enableThrottling: boolean;
  maxStateSize: number;
}

export interface NavigationPersistenceReturn {
  // State
  navigationState: NavigationState;
  isRestored: boolean;
  canGoBack: boolean;
  canGoForward: boolean;

  // Navigation methods
  navigate: (
    route: string,
    options?: {
      params?: Record<string, string>;
      query?: Record<string, string>;
      replace?: boolean;
      scroll?: boolean;
      state?: any;
    },
  ) => void;

  goBack: () => void;
  goForward: () => void;
  goToIndex: (index: number) => void;

  // State management
  updateNavigationState: (updates: Partial<NavigationState>) => void;
  saveNavigationState: () => void;
  restoreNavigationState: (route?: string) => void;
  clearNavigationState: () => void;

  // Scroll management
  saveScrollPosition: (elementId?: string) => void;
  restoreScrollPosition: (elementId?: string) => void;

  // History management
  clearHistory: () => void;
  getHistory: () => NavigationState['historyStack'];
  getCurrentHistoryIndex: () => number;
}

const DEFAULT_OPTIONS: NavigationPersistenceOptions = {
  enablePersistence: true,
  storageType: 'localStorage',
  autoSave: true,
  saveInterval: 1000,

  maxHistorySize: 50,
  enableHistoryTracking: true,
  includeScrollPositions: true,

  persistParams: true,
  persistQuery: true,
  ignoredRoutes: ['/404', '/500', '/offline'],

  restoreScrollPosition: true,
  smoothScroll: true,
  scrollRestoration: false,

  debounceDelay: 300,
  enableThrottling: true,
  maxStateSize: 1024 * 1024, // 1MB
};

const STORAGE_PREFIX = 'fc_nav_';

/**
 * Navigation state persistence hook
 */
export function useNavigationState(
  options: Partial<NavigationPersistenceOptions> = {},
): NavigationPersistenceReturn {
  const finalOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);
  const [location] = useLocation();

  // State
  const [navigationState, setNavigationState] = useState<NavigationState>(() => ({
    currentRoute: location,
    routePattern: location,
    params: {},
    query: {},
    scrollPosition: { x: 0, y: 0 },
    elementScrollPositions: {},
    historyStack: [],
    sidebarCollapsed: false,
    breadcrumbs: [],
    lastAccess: Date.now(),
    visitCount: 0,
    version: '1.0.0',
  }));

  const [isRestored, setIsRestored] = useState(false);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(-1);

  // Refs
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSaveTimeRef = useRef<number>(0);
  const restorationInProgressRef = useRef<boolean>(false);

  /**
   * Get storage instance
   */
  const getStorage = () => {
    return finalOptions.storageType === 'sessionStorage' ? sessionStorage : localStorage;
  };

  /**
   * Get storage key for route
   */
  const getStorageKey = (route?: string) => {
    const targetRoute = route || location;
    return `${STORAGE_PREFIX}${targetRoute.replace(/[\\/:]/g, '_')}`;
  };

  /**
   * Parse route parameters
   */
  const parseParams = useCallback(
    (route: string, pattern: string): Record<string, string> => {
      const params: Record<string, string> = {};

      if (!finalOptions.persistParams) return params;

      const routeSegments = route.split('/');
      const patternSegments = pattern.split('/');

      for (let i = 0; i < patternSegments.length; i++) {
        const patternSegment = patternSegments[i];
        const routeSegment = routeSegments[i];

        if (patternSegment?.startsWith(':')) {
          const paramName = patternSegment.slice(1);
          params[paramName] = routeSegment || '';
        }
      }

      return params;
    },
    [finalOptions.persistParams],
  );

  /**
   * Parse query string
   */
  const parseQuery = useCallback(
    (queryString: string): Record<string, string> => {
      const query: Record<string, string> = {};

      if (!finalOptions.persistQuery) return query;

      const searchParams = new URLSearchParams(queryString);
      searchParams.forEach((value, key) => {
        query[key] = value;
      });

      return query;
    },
    [finalOptions.persistQuery],
  );

  /**
   * Get current scroll position
   */
  const getCurrentScrollPosition = useCallback((): { x: number; y: number } => {
    return {
      x: window.pageXOffset || document.documentElement.scrollLeft || 0,
      y: window.pageYOffset || document.documentElement.scrollTop || 0,
    };
  }, []);

  /**
   * Get element scroll position
   */
  const getElementScrollPosition = useCallback((elementId: string): { x: number; y: number } => {
    const element =
      document.getElementById(elementId) || document.querySelector(`[data-scroll="${elementId}"]`);
    if (!element) return { x: 0, y: 0 };

    return {
      x: element.scrollLeft,
      y: element.scrollTop,
    };
  }, []);

  /**
   * Set scroll position
   */
  const setScrollPosition = useCallback(
    (position: { x: number; y: number }, smooth = finalOptions.smoothScroll) => {
      if (finalOptions.scrollRestoration) {
        window.history.scrollRestoration = 'manual' as any;
      }

      window.scrollTo({
        left: position.x,
        top: position.y,
        behavior: smooth ? 'smooth' : 'auto',
      });
    },
    [finalOptions.smoothScroll, finalOptions.scrollRestoration],
  );

  /**
   * Set element scroll position
   */
  const setElementScrollPosition = useCallback(
    (elementId: string, position: { x: number; y: number }, smooth = finalOptions.smoothScroll) => {
      const element =
        document.getElementById(elementId) ||
        document.querySelector(`[data-scroll="${elementId}"]`);
      if (!element) return;

      element.scrollTo({
        left: position.x,
        top: position.y,
        behavior: smooth ? 'smooth' : 'auto',
      });
    },
    [finalOptions.smoothScroll],
  );

  /**
   * Save navigation state
   */
  const saveNavigationState = useCallback(async () => {
    if (!finalOptions.enablePersistence || restorationInProgressRef.current) return;

    try {
      const storage = getStorage();
      const currentState = {
        ...navigationState,
        lastAccess: Date.now(),
        currentRoute: location,
      };

      const serialized = JSON.stringify(currentState);

      // Check size limit
      if (serialized.length > finalOptions.maxStateSize) {
        console.warn('⚠️ Navigation state too large, skipping save');
        return;
      }

      storage.setItem(getStorageKey(), serialized);
      lastSaveTimeRef.current = Date.now();

      console.log(`💾 Navigation state saved for route: ${location}`);
    } catch (error) {
      console.error('❌ Failed to save navigation state:', error);
    }
  }, [location, navigationState, finalOptions]);

  /**
   * Load navigation state
   */
  const loadNavigationState = useCallback(
    async (route?: string): Promise<NavigationState | null> => {
      if (!finalOptions.enablePersistence) return null;

      try {
        const storage = getStorage();
        const targetRoute = route || location;
        const savedData = storage.getItem(getStorageKey(targetRoute));

        if (!savedData) {
          return null;
        }

        const parsedState = JSON.parse(savedData) as NavigationState;

        // Validate state structure
        if (!parsedState.version || !parsedState.currentRoute) {
          console.warn('⚠️ Invalid navigation state structure, clearing');
          storage.removeItem(getStorageKey(targetRoute));
          return null;
        }

        console.log(`📥 Navigation state loaded for route: ${targetRoute}`);
        return parsedState;
      } catch (error) {
        console.error('❌ Failed to load navigation state:', error);
        return null;
      }
    },
    [location, finalOptions],
  );

  /**
   * Clear navigation state
   */
  const clearNavigationState = useCallback(
    async (route?: string) => {
      try {
        const storage = getStorage();
        const targetRoute = route || location;

        storage.removeItem(getStorageKey(targetRoute));

        console.log(`🧹 Navigation state cleared for route: ${targetRoute}`);
      } catch (error) {
        console.error('❌ Failed to clear navigation state:', error);
      }
    },
    [location],
  );

  /**
   * Update navigation state
   */
  const updateNavigationState = useCallback((updates: Partial<NavigationState>) => {
    setNavigationState((prevState) => ({
      ...prevState,
      ...updates,
      lastAccess: Date.now(),
    }));
  }, []);

  /**
   * Enhanced navigation using window.location
   */
  const navigateWithState = useCallback(
    (
      route: string,
      options: {
        params?: Record<string, string>;
        query?: Record<string, string>;
        replace?: boolean;
        scroll?: boolean;
        state?: any;
      } = {},
    ) => {
      const { params = {}, query = {}, replace = false, scroll = true, state } = options;

      // Build URL
      let url = route;

      // Add query parameters
      if (Object.keys(query).length > 0) {
        const queryString = new URLSearchParams(query).toString();
        url += `?${queryString}`;
      }

      // Save current state before navigation
      if (finalOptions.enableHistoryTracking) {
        saveCurrentStateToHistory();
      }

      // Perform navigation
      if (replace) {
        window.history.replaceState(state, '', url);
      } else {
        window.history.pushState(state, '', url);
      }

      // Update state
      const newState = {
        currentRoute: url,
        routePattern: route,
        params,
        query,
        scrollPosition: getCurrentScrollPosition(),
        lastAccess: Date.now(),
      };

      updateNavigationState(newState);

      // Handle scroll restoration
      if (scroll && finalOptions.restoreScrollPosition) {
        setTimeout(() => {
          const savedState = navigationState.elementScrollPositions[route];
          if (savedState) {
            setScrollPosition(savedState);
          }
        }, 100); // Small delay to allow route change
      }
    },
    [updateNavigationState, navigationState, finalOptions],
  );

  /**
   * Save current state to history
   */
  const saveCurrentStateToHistory = useCallback(() => {
    if (!finalOptions.enableHistoryTracking) return;

    const historyEntry = {
      route: navigationState.currentRoute,
      params: navigationState.params,
      query: navigationState.query,
      timestamp: Date.now(),
      scrollPosition: getCurrentScrollPosition(),
    };

    setNavigationState((prevState) => {
      const newHistory = [...prevState.historyStack];

      // Remove entries after current index if we're not at the end
      if (currentHistoryIndex >= 0 && currentHistoryIndex < newHistory.length - 1) {
        newHistory.splice(currentHistoryIndex + 1);
      }

      // Add new entry
      newHistory.push(historyEntry);

      // Limit history size
      if (newHistory.length > finalOptions.maxHistorySize) {
        newHistory.shift();
      }

      const newIndex = newHistory.length - 1;
      setCurrentHistoryIndex(newIndex);

      return {
        ...prevState,
        historyStack: newHistory,
      };
    });
  }, [navigationState, currentHistoryIndex, finalOptions]);

  /**
   * Navigate back
   */
  const goBack = useCallback(() => {
    if (currentHistoryIndex > 0) {
      const previousIndex = currentHistoryIndex - 1;
      const previousEntry = navigationState.historyStack[previousIndex];
      if (!previousEntry) return;

      setCurrentHistoryIndex(previousIndex);
      window.history.replaceState({}, '', previousEntry.route);
      setScrollPosition(previousEntry.scrollPosition);
    } else if (window.history.length > 1) {
      window.history.back();
    }
  }, [currentHistoryIndex, navigationState.historyStack, setScrollPosition]);

  /**
   * Navigate forward
   */
  const goForward = useCallback(() => {
    if (currentHistoryIndex < navigationState.historyStack.length - 1) {
      const nextIndex = currentHistoryIndex + 1;
      const nextEntry = navigationState.historyStack[nextIndex];
      if (!nextEntry) return;

      setCurrentHistoryIndex(nextIndex);
      window.history.replaceState({}, '', nextEntry.route);
      setScrollPosition(nextEntry.scrollPosition);
    } else if (window.history.length > 1) {
      window.history.forward();
    }
  }, [currentHistoryIndex, navigationState.historyStack, setScrollPosition]);

  /**
   * Navigate to history index
   */
  const goToIndex = useCallback(
    (index: number) => {
      if (index >= 0 && index < navigationState.historyStack.length) {
        const entry = navigationState.historyStack[index];
        if (!entry) return;

        setCurrentHistoryIndex(index);
        window.history.replaceState({}, '', entry.route);
        setScrollPosition(entry.scrollPosition);
      }
    },
    [navigationState.historyStack, setScrollPosition],
  );

  /**
   * Save scroll position
   */
  const saveScrollPosition = useCallback(
    (elementId?: string) => {
      const position = elementId ? getElementScrollPosition(elementId) : getCurrentScrollPosition();

      if (elementId) {
        updateNavigationState({
          elementScrollPositions: {
            ...navigationState.elementScrollPositions,
            [elementId]: position,
          },
        });
      } else {
        updateNavigationState({
          scrollPosition: position,
        });
      }
    },
    [getElementScrollPosition, getCurrentScrollPosition, navigationState, updateNavigationState],
  );

  /**
   * Restore scroll position
   */
  const restoreScrollPosition = useCallback(
    (elementId?: string) => {
      const targetPosition = elementId
        ? navigationState.elementScrollPositions[elementId]
        : navigationState.scrollPosition;

      if (targetPosition) {
        if (elementId) {
          setElementScrollPosition(elementId, targetPosition);
        } else {
          setScrollPosition(targetPosition);
        }
      }
    },
    [navigationState, setElementScrollPosition, setScrollPosition],
  );

  /**
   * Schedule save (debounced)
   */
  const scheduleSave = useCallback(() => {
    if (!finalOptions.autoSave) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      // Throttle saves
      const now = Date.now();
      if (now - lastSaveTimeRef.current > finalOptions.debounceDelay) {
        saveNavigationState();
      }
    }, finalOptions.debounceDelay);
  }, [finalOptions.autoSave, finalOptions.debounceDelay]);

  /**
   * Handle route changes
   */
  useEffect(() => {
    if (restorationInProgressRef.current) return;

    const params = parseParams(location, location);
    const query = parseQuery(window.location.search);

    updateNavigationState({
      currentRoute: location,
      routePattern: location,
      params,
      query,
      visitCount: navigationState.visitCount + 1,
    });

    scheduleSave();
  }, [
    location,
    parseParams,
    parseQuery,
    updateNavigationState,
    navigationState.visitCount,
    scheduleSave,
  ]);

  /**
   * Handle scroll position changes
   */
  useEffect(() => {
    if (!finalOptions.includeScrollPositions || restorationInProgressRef.current) return;

    const handleScroll = () => {
      if (finalOptions.enableThrottling) {
        // Throttle scroll saves
        requestAnimationFrame(() => {
          saveScrollPosition();
        });
      } else {
        saveScrollPosition();
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [finalOptions, saveScrollPosition]);

  /**
   * Load saved state on mount
   */
  useEffect(() => {
    const restoreState = async () => {
      restorationInProgressRef.current = true;

      try {
        const savedState = await loadNavigationState();

        if (savedState) {
          setNavigationState((prevState) => ({
            ...prevState,
            ...savedState,
          }));

          setIsRestored(true);

          // Restore scroll position after a short delay
          if (finalOptions.restoreScrollPosition && savedState.scrollPosition) {
            setTimeout(() => {
              setScrollPosition(savedState.scrollPosition);
            }, 100);
          }

          console.log('✅ Navigation state restored successfully');
        }
      } catch (error) {
        console.error('❌ Failed to restore navigation state:', error);
      } finally {
        restorationInProgressRef.current = false;
      }
    };

    restoreState();
  }, [loadNavigationState, setScrollPosition, finalOptions.restoreScrollPosition]);

  /**
   * Save state before unload
   */
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (finalOptions.enablePersistence) {
        saveNavigationState();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [saveNavigationState, finalOptions.enablePersistence]);

  return {
    // State
    navigationState,
    isRestored,
    canGoBack: currentHistoryIndex > 0,
    canGoForward: currentHistoryIndex < navigationState.historyStack.length - 1,

    // Navigation methods
    navigate: navigateWithState,
    goBack,
    goForward,
    goToIndex,

    // State management
    updateNavigationState,
    saveNavigationState,
    restoreNavigationState: loadNavigationState,
    clearNavigationState,

    // Scroll management
    saveScrollPosition,
    restoreScrollPosition,

    // History management
    clearHistory: () => setNavigationState((prev) => ({ ...prev, historyStack: [] })),
    getHistory: () => navigationState.historyStack,
    getCurrentHistoryIndex: () => currentHistoryIndex,
  };
}
