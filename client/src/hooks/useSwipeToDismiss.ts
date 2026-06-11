import { useEffect, useRef } from 'react';

interface SwipeToDismissOptions {
  /** Threshold (in px) for swipe distance to trigger dismiss. */
  threshold?: number;
  /** Called when user swipes past the threshold. */
  onDismiss: () => void;
  /** Element to attach listeners to. If null, attaches to window. */
  ref?: React.RefObject<HTMLElement>;
}

/**
 * Add swipe-down gesture to dismiss (used on bottom-sheet modals on mobile).
 * Only triggers when swipe starts in the top 80px of the element.
 */
export function useSwipeToDismiss({
  threshold = 100,
  onDismiss,
  ref,
}: SwipeToDismissOptions) {
  const startY = useRef(0);
  const isTracking = useRef(false);

  useEffect(() => {
    const target = ref?.current;
    if (!target) return;
    // Skip on desktop / coarse pointer not detected
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches === false) {
      return;
    }

    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = target.getBoundingClientRect();
      // Only start tracking if touch is near the top of the element
      if (touch.clientY - rect.top < 80) {
        startY.current = touch.clientY;
        isTracking.current = true;
      }
    };

    const onMove = (e: TouchEvent) => {
      if (!isTracking.current) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dy = touch.clientY - startY.current;
      if (dy > 0 && dy < threshold * 2) {
        // Apply transform for visual feedback
        target.style.transform = `translateY(${dy}px)`;
        target.style.transition = 'none';
        target.style.opacity = String(Math.max(0.4, 1 - dy / (threshold * 2)));
      }
    };

    const onEnd = (e: TouchEvent) => {
      if (!isTracking.current) return;
      isTracking.current = false;
      const touch = e.changedTouches[0];
      const dy = touch ? touch.clientY - startY.current : 0;
      if (dy > threshold) {
        onDismiss();
      } else {
        // Snap back
        target.style.transform = '';
        target.style.transition = '';
        target.style.opacity = '';
      }
    };

    target.addEventListener('touchstart', onStart, { passive: true });
    target.addEventListener('touchmove', onMove, { passive: true });
    target.addEventListener('touchend', onEnd);

    return () => {
      target.removeEventListener('touchstart', onStart);
      target.removeEventListener('touchmove', onMove);
      target.removeEventListener('touchend', onEnd);
    };
  }, [threshold, onDismiss, ref]);
}
