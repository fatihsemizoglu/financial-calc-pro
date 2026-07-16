/**
 * Haptic Feedback Hook
 * Provides tactile feedback for mobile interactions
 * Supports vibration API with fallback handling
 */

import { useState, useCallback, useRef } from 'react';

// Haptic patterns for different feedback types
const HAPTIC_PATTERNS = {
  light: [15],
  medium: [25],
  heavy: [40],
  success: [20, 10, 20],
  warning: [30, 20, 30],
  error: [50, 30, 50],
  selection: [10],
} as const;

type HapticType = keyof typeof HAPTIC_PATTERNS;

/**
 * Check if haptic feedback is supported
 */
export function isHapticSupported(): boolean {
  return 'vibrate' in navigator;
}

/**
 * Trigger haptic feedback with the specified pattern
 */
export function triggerHaptic(type: HapticType | number[] = 'light'): boolean {
  if (!isHapticSupported()) return false;

  const pattern = typeof type === 'string' ? HAPTIC_PATTERNS[type] : type;
  navigator.vibrate(pattern);
  return true;
}

/**
 * Hook for haptic feedback with React state integration
 */
export function useHapticFeedback() {
  const [isSupported] = useState(isHapticSupported);

  const impact = useCallback(
    (type: HapticType) => {
      if (isSupported) {
        triggerHaptic(type);
      }
    },
    [isSupported],
  );

  const impactLight = useCallback(() => impact('light'), [impact]);
  const impactMedium = useCallback(() => impact('medium'), [impact]);
  const impactHeavy = useCallback(() => impact('heavy'), [impact]);
  const success = useCallback(() => impact('success'), [impact]);
  const warning = useCallback(() => impact('warning'), [impact]);
  const error = useCallback(() => impact('error'), [impact]);
  const selection = useCallback(() => impact('selection'), [impact]);

  return {
    isSupported,
    triggerHaptic: impact,
    light: impactLight,
    medium: impactMedium,
    heavy: impactHeavy,
    success,
    warning,
    error,
    selection,
  };
}
