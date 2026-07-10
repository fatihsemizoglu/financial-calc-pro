import { useCallback } from 'react';

function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export function useHapticFeedback() {
  const vibrate = useCallback((pattern: number | number[]) => {
    if (!isTouchDevice()) return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Some browsers/devices expose vibrate but reject calls; haptics are optional.
    }
  }, []);

  const light = useCallback(() => vibrate(10), [vibrate]);
  const medium = useCallback(() => vibrate(20), [vibrate]);
  const heavy = useCallback(() => vibrate([10, 50, 10]), [vibrate]);
  const selection = useCallback(() => vibrate(5), [vibrate]);
  const success = useCallback(() => vibrate([10, 30, 10]), [vibrate]);
  const warning = useCallback(() => vibrate([20, 50, 20, 50, 20]), [vibrate]);
  const error = useCallback(() => vibrate([30, 50, 30, 50, 30, 50, 30]), [vibrate]);

  return { light, medium, heavy, selection, success, warning, error };
}
