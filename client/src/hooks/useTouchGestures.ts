import { useState, useCallback, useRef, useEffect } from 'react';

export function useTouchGestures(
  options: {
    minSwipeDistance?: number;
    maxSwipeTime?: number;
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
    onPinch?: (scale: number) => void;
    onDoubleTap?: () => void;
  } = {},
) {
  const {
    minSwipeDistance = 50,
    maxSwipeTime = 500,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onPinch,
    onDoubleTap,
  } = options;

  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const touchStartDist = useRef<number | null>(null);
  const lastTap = useRef<number>(0);
  const [swipeDirection, setSwipeDirection] = useState<'none' | 'left' | 'right' | 'up' | 'down'>(
    'none',
  );
  const [isDragging, setIsDragging] = useState(false);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent | TouchEvent) => {
      const touch = e instanceof TouchEvent ? e.touches[0] : e.touches[0];
      touchStart.current = {
        x: touch!.clientX,
        y: touch!.clientY,
        time: Date.now(),
      };
      touchStartDist.current = null;
      setIsDragging(true);

      // Double tap detection
      const now = Date.now();
      if (now - lastTap.current < 300) {
        onDoubleTap?.();
        touchStart.current = null;
      }
      lastTap.current = now;
    },
    [onDoubleTap],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent | TouchEvent) => {
      if (!touchStart.current) return;

      const touch = e instanceof TouchEvent ? e.touches[0] : e.touches[0];
      const deltaX = touch!.clientX - touchStart.current.x;
      const deltaY = touch!.clientY - touchStart.current.y;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Pinch detection
      if (e instanceof TouchEvent && e.touches.length === 2) {
        const dist = Math.sqrt(
          Math.pow(e.touches[0]!.clientX - e.touches[1]!.clientX, 2) +
            Math.pow(e.touches[0]!.clientY - e.touches[1]!.clientY, 2),
        );

        if (touchStartDist.current !== null) {
          const scale = dist / touchStartDist.current;
          onPinch?.(scale);
        }
        touchStartDist.current = dist;
        e.preventDefault();
      }

      // Determine swipe direction if beyond threshold
      if (distance > minSwipeDistance) {
        const timeElapsed = Date.now() - touchStart.current.time;

        if (timeElapsed <= maxSwipeTime) {
          if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 0) {
              setSwipeDirection('right');
              onSwipeRight?.();
            } else {
              setSwipeDirection('left');
              onSwipeLeft?.();
            }
          } else {
            if (deltaY > 0) {
              setSwipeDirection('down');
              onSwipeDown?.();
            } else {
              setSwipeDirection('up');
              onSwipeUp?.();
            }
          }
        }
      }
    },
    [minSwipeDistance, maxSwipeTime, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onPinch],
  );

  const handleTouchEnd = useCallback(() => {
    touchStart.current = null;
    touchStartDist.current = null;
    setIsDragging(false);
    setTimeout(() => setSwipeDirection('none'), 500);
  }, []);

  return {
    swipeDirection,
    isDragging,
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };
}

export function useLongPress(callback: () => void, duration: number = 500) {
  const [isLongPress, setIsLongPress] = useState(false);
  const timer = useRef<NodeJS.Timeout | null>(null);
  const isPressed = useRef(false);

  const start = useCallback(() => {
    if (isPressed.current) return;
    isPressed.current = true;

    timer.current = setTimeout(() => {
      setIsLongPress(true);
      callback();
    }, duration);
  }, [callback, duration]);

  const stop = useCallback(() => {
    isPressed.current = false;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setIsLongPress(false);
  }, []);

  return {
    onMouseDown: start,
    onMouseUp: stop,
    onMouseLeave: stop,
    onTouchStart: start,
    onTouchEnd: stop,
    isLongPress,
  };
}

export function usePinchZoom(minScale: number = 0.5, maxScale: number = 3) {
  const [scale, setScale] = useState(1);
  const [isPinching, setIsPinching] = useState(false);
  const initialDistance = useRef<number>(0);
  const initialScale = useRef<number>(1);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        setIsPinching(true);
        initialDistance.current = Math.sqrt(
          Math.pow(e.touches[0]!.clientX - e.touches[1]!.clientX, 2) +
            Math.pow(e.touches[0]!.clientY - e.touches[1]!.clientY, 2),
        );
        initialScale.current = scale;
      }
    },
    [scale],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && isPinching) {
        const distance = Math.sqrt(
          Math.pow(e.touches[0]!.clientX - e.touches[1]!.clientX, 2) +
            Math.pow(e.touches[0]!.clientY - e.touches[1]!.clientY, 2),
        );

        const newScale = Math.min(
          maxScale,
          Math.max(minScale, initialScale.current * (distance / initialDistance.current)),
        );
        setScale(newScale);
      }
    },
    [isPinching, minScale, maxScale],
  );

  const handleTouchEnd = useCallback(() => {
    setIsPinching(false);
  }, []);

  return {
    scale,
    setScale,
    isPinching,
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    resetScale: () => setScale(1),
    zoomIn: () => setScale((prev) => Math.min(maxScale, prev * 1.2)),
    zoomOut: () => setScale((prev) => Math.max(minScale, prev / 1.2)),
  };
}

export function useScrollDirection() {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | 'none'>('none');
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY === 0) {
        setScrollDirection('none');
      } else if (currentScrollY > lastScrollY.current) {
        setScrollDirection('down');
      } else if (currentScrollY < lastScrollY.current) {
        setScrollDirection('up');
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return scrollDirection;
}
