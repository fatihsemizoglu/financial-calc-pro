import { useState, useRef, useCallback, useEffect } from 'react';

interface UsePullToRefreshOptions {
  onRefresh: () => Promise<void> | void;
  threshold?: number;
  maxDistance?: number;
}

interface PullToRefreshState {
  pullDistance: number;
  isRefreshing: boolean;
  isReadyToRefresh: boolean;
}

export function usePullToRefresh({
  onRefresh,
  threshold = 80,
  maxDistance = 120,
}: UsePullToRefreshOptions) {
  const [state, setState] = useState<PullToRefreshState>({
    pullDistance: 0,
    isRefreshing: false,
    isReadyToRefresh: false,
  });

  const startY = useRef(0);
  const isDragging = useRef(false);
  const isRefreshingRef = useRef(false);
  const isReadyRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const setContainerRef = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
  }, []);

  const updateIndicator = useCallback((distance: number) => {
    if (indicatorRef.current) {
      indicatorRef.current.style.transform = `translateY(${distance * 0.5}px)`;
    }
    if (contentRef.current) {
      contentRef.current.style.transform = `translateY(${distance * 0.5}px)`;
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (window.scrollY > 0) return;

    const touch = e.touches[0];
    if (touch) {
      startY.current = touch.clientY;
      isDragging.current = true;
    }
  }, []);

  const handleTouchEnd = useCallback(async () => {
    if (!isDragging.current) return;

    isDragging.current = false;

    if (isReadyRef.current && !isRefreshingRef.current) {
      isRefreshingRef.current = true;
      setState((prev) => ({ ...prev, isRefreshing: true }));

      if ('vibrate' in navigator) {
        navigator.vibrate([20]);
      }

      try {
        await onRefresh();
      } catch {
        // Silently ignore refresh errors
      } finally {
        setTimeout(() => {
          isRefreshingRef.current = false;
          isReadyRef.current = false;
          updateIndicator(0);
          setState({ pullDistance: 0, isRefreshing: false, isReadyToRefresh: false });
        }, 300);
      }
    } else {
      isReadyRef.current = false;
      updateIndicator(0);
      setState({ pullDistance: 0, isRefreshing: false, isReadyToRefresh: false });
    }
  }, [onRefresh, updateIndicator]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.style.touchAction = 'pan-y';

    const onTouchStart = (e: TouchEvent) => {
      if (window.scrollY > 0) return;
      const touch = e.touches[0];
      if (touch) {
        startY.current = touch.clientY;
        isDragging.current = true;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current || isRefreshingRef.current) return;

      const touch = e.touches[0];
      if (!touch) return;

      const distance = Math.max(0, touch.clientY - startY.current);
      const clamped = Math.min(distance, maxDistance);

      const wasReady = isReadyRef.current;
      isReadyRef.current = clamped >= threshold;

      if (distance > 0) {
        e.preventDefault();
      }

      updateIndicator(clamped);

      if (wasReady !== isReadyRef.current) {
        setState((prev) => ({ ...prev, isReadyToRefresh: isReadyRef.current }));
      }
    };

    const onTouchEnd = () => {
      if (!isDragging.current) return;
      isDragging.current = false;

      if (isReadyRef.current && !isRefreshingRef.current) {
        isRefreshingRef.current = true;
        setState((prev) => ({ ...prev, isRefreshing: true }));

        if ('vibrate' in navigator) {
          navigator.vibrate([20]);
        }

        Promise.resolve(onRefresh())
          .catch(() => {})
          .finally(() => {
            setTimeout(() => {
              isRefreshingRef.current = false;
              isReadyRef.current = false;
              updateIndicator(0);
              setState({ pullDistance: 0, isRefreshing: false, isReadyToRefresh: false });
            }, 300);
          });
      } else {
        isReadyRef.current = false;
        updateIndicator(0);
        setState({ pullDistance: 0, isRefreshing: false, isReadyToRefresh: false });
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [threshold, maxDistance, onRefresh, updateIndicator]);

  return {
    containerRef: setContainerRef,
    indicatorRef,
    contentRef,
    pullDistance: state.pullDistance,
    isRefreshing: state.isRefreshing,
    isReadyToRefresh: state.isReadyToRefresh,
    pullProgress: Math.min(state.pullDistance / threshold, 1),
    onTouchStart: handleTouchStart,
    onTouchEnd: handleTouchEnd,
  };
}
