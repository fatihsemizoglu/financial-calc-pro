import { useState, useRef, useCallback, useEffect } from 'react';
import { useHapticFeedback } from './useHapticFeedback';

interface PullToRefreshOptions {
  onRefresh: () => Promise<void>;
  threshold?: number;
  maxPullDistance?: number;
  disabled?: boolean;
}

function getTouchY(e: TouchEvent | React.TouchEvent): number {
  return e.touches[0]!.clientY;
}

export function usePullToRefresh({
  onRefresh,
  threshold = 80,
  maxPullDistance = 120,
  disabled = false,
}: PullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef(0);
  const isPulling = useRef(false);
  const { light } = useHapticFeedback();

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (disabled || isRefreshing) return;
      if (window.scrollY > 0) return;
      startY.current = getTouchY(e);
      isPulling.current = true;
    },
    [disabled, isRefreshing],
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isPulling.current || disabled || isRefreshing) return;
      const dy = getTouchY(e) - startY.current;
      if (dy <= 0) {
        setPullDistance(0);
        return;
      }
      setPullDistance(Math.min(dy * 0.5, maxPullDistance));
    },
    [disabled, isRefreshing, maxPullDistance],
  );

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    isPulling.current = false;

    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      light();
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, threshold, isRefreshing, onRefresh, light]);

  useEffect(() => {
    return () => {
      isPulling.current = false;
    };
  }, []);

  const pullProgress = Math.min(pullDistance / threshold, 1);

  return {
    pullDistance,
    pullProgress,
    isRefreshing,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}
