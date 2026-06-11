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
 *
 * Conservative: only triggers when swipe starts in the top 60px of the element,
 * only on coarse-pointer devices, and only sets inline style while tracking.
 */
export function useSwipeToDismiss({
  threshold = 120,
  onDismiss,
  ref,
}: SwipeToDismissOptions) {
  const startY = useRef(0);
  const startX = useRef(0);
  const isTracking = useRef(false);

  useEffect(() => {
    const target = ref?.current;
    if (!target) return;
    if (typeof window === 'undefined') return;

    // Only on coarse pointer (touch) devices
    if (window.matchMedia('(pointer: coarse)').matches === false) {
      return;
    }

    // Skip reduced-motion users
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = target.getBoundingClientRect();
      // Only start tracking if touch is in the top 60px (handle area) AND
      // primarily vertical (more vertical than horizontal)
      const dy0 = touch.clientY - rect.top;
      if (dy0 > 60 || dy0 < 0) return;
      startY.current = touch.clientY;
      startX.current = touch.clientX;
      isTracking.current = true;
    };

    const onMove = (e: TouchEvent) => {
      if (!isTracking.current) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dy = touch.clientY - startY.current;
      const dx = Math.abs(touch.clientX - startX.current);
      // If horizontal swipe is dominant, abort
      if (dx > 30 && dx > Math.abs(dy)) {
        isTracking.current = false;
        target.style.transform = '';
        target.style.transition = '';
        target.style.opacity = '';
        return;
      }
      if (dy > 0 && dy < threshold * 2) {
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
        target.style.transform = '';
        target.style.transition = '';
        target.style.opacity = '';
      }
    };

    const onCancel = () => {
      if (!isTracking.current) return;
      isTracking.current = false;
      target.style.transform = '';
      target.style.transition = '';
      target.style.opacity = '';
    };

    target.addEventListener('touchstart', onStart, { passive: true });
    target.addEventListener('touchmove', onMove, { passive: true });
    target.addEventListener('touchend', onEnd);
    target.addEventListener('touchcancel', onCancel);

    return () => {
      target.removeEventListener('touchstart', onStart);
      target.removeEventListener('touchmove', onMove);
      target.removeEventListener('touchend', onEnd);
      target.removeEventListener('touchcancel', onCancel);
    };
  }, [threshold, onDismiss, ref]);
}
