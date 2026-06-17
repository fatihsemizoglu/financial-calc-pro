import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names using clsx and tailwind-merge for optimal Tailwind CSS class handling.
 * Handles conflicting Tailwind classes by automatically resolving conflicts.
 *
 * @param inputs - Class values to merge (strings, objects, arrays, etc.)
 * @returns Merged className string with resolved conflicts
 *
 * @example
 * cn('px-4 py-2', { 'bg-blue-500': isActive })
 * // Returns: 'px-4 py-2 bg-blue-500' or 'px-4 py-2' depending on isActive
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
