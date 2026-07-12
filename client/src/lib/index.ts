/**
 * Centralized library exports
 * Barrel file for easier imports
 */

// Utilities
export { cn } from './utils';

// Security
export { sanitizeHtml, sanitizeHtmlWithOptions, containsXssPattern } from './sanitize';

// Category management
export {
  CATEGORY_COLORS,
  getCategoryColor,
  getCategoryGradient,
  DASHBOARD_GRADIENT_CARDS,
  ADMIN_QUICK_ACTIONS,
  BADGE_CONFIG,
  type BadgeType,
  type DashboardGradientCard,
  type AdminQuickAction,
} from './categoryColors';

// Query client
export { queryClient } from './queryClient';
export { queryKeys } from './queryKeys';

// Performance utilities
export * from './lazyLoad';

// Error handling
export * from './error-handler';
