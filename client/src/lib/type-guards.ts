import type {
  User,
  Category,
  Calculation,
  BlogPost,
  Comment,
  Feedback,
  Media,
  TrafficStats,
  SiteSettings,
  InsertUser,
  InsertCategory,
  InsertCalculation,
  InsertBlogPost,
  InsertComment,
  InsertFeedback,
  InsertMedia,
  InsertTrafficStats,
  InsertSiteSettings,
} from "@shared/schema";

// ============================================================================
// Type Guards
// Runtime type checking for better type safety
// ============================================================================

/**
 * Check if value is a valid string
 */
export function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Check if value is a valid number
 */
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !Number.isNaN(value);
}

/**
 * Check if value is a valid integer
 */
export function isInteger(value: unknown): value is number {
  return isNumber(value) && Number.isInteger(value);
}

/**
 * Check if value is a valid positive number
 */
export function isPositiveNumber(value: unknown): value is number {
  return isNumber(value) && value > 0;
}

/**
 * Check if value is a valid email
 */
export function isEmail(value: unknown): value is string {
  if (!isString(value)) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * Check if value is a valid URL
 */
export function isUrl(value: unknown): value is string {
  if (!isString(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if value is a valid date
 */
export function isDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * Check if value is a valid slug
 */
export function isSlug(value: unknown): value is string {
  if (!isString(value)) return false;
  // Slug should only contain lowercase letters, numbers, and hyphens
  const slugRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  return slugRegex.test(value);
}

/**
 * Check if value is a valid hex color
 */
export function isHexColor(value: unknown): value is string {
  if (!isString(value)) return false;
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(value);
}

// ============================================================================
// User Type Guards
// ============================================================================

/**
 * Check if object is a valid User
 */
export function isUser(obj: unknown): obj is User {
  if (!obj || typeof obj !== 'object') return false;
  const user = obj as User;
  return (
    isString(user.id) &&
    isString(user.username) &&
    isString(user.password) &&
    (user.email === null || isString(user.email)) &&
    (user.role === null || isString(user.role))
  );
}

/**
 * Check if object is a valid InsertUser
 */
export function isInsertUser(obj: unknown): obj is InsertUser {
  if (!obj || typeof obj !== 'object') return false;
  const input = obj as InsertUser;
  return (
    isString(input.username) &&
    isString(input.password) &&
    (input.email === undefined || input.email === null || isEmail(input.email))
  );
}

// ============================================================================
// Category Type Guards
// ============================================================================

/**
 * Check if object is a valid Category
 */
export function isCategory(obj: unknown): obj is Category {
  if (!obj || typeof obj !== 'object') return false;
  const cat = obj as Category;
  return (
    isString(cat.id) &&
    isString(cat.name) &&
    isSlug(cat.slug) &&
    (cat.description === null || isString(cat.description)) &&
    (cat.icon === null || isString(cat.icon))
  );
}

// ============================================================================
// Calculation Type Guards
// ============================================================================

/**
 * Calculation badge types
 */
export type CalculationBadge = 'new' | 'popular' | 'editor_pick';

/**
 * Check if value is a valid CalculationBadge
 */
export function isCalculationBadge(value: unknown): value is CalculationBadge {
  if (!isString(value)) return false;
  return ['new', 'popular', 'editor_pick'].includes(value);
}

/**
 * Check if object is a valid Calculation
 */
export function isCalculation(obj: unknown): obj is Calculation {
  if (!obj || typeof obj !== 'object') return false;
  const calc = obj as Calculation;
  return (
    isString(calc.id) &&
    isString(calc.categoryId) &&
    isString(calc.title) &&
    isSlug(calc.slug) &&
    (calc.description === null || isString(calc.description)) &&
    (calc.formula === null || isString(calc.formula)) &&
    (calc.fields === null || isString(calc.fields)) &&
    (calc.badge === null || isCalculationBadge(calc.badge))
  );
}

// ============================================================================
// Blog Post Type Guards
// ============================================================================

/**
 * Blog badge types
 */
export type BlogBadge = 'new' | 'popular' | 'editor_pick';

/**
 * Check if value is a valid BlogBadge
 */
export function isBlogBadge(value: unknown): value is BlogBadge {
  if (!isString(value)) return false;
  return ['new', 'popular', 'editor_pick'].includes(value);
}

/**
 * Check if object is a valid BlogPost
 */
export function isBlogPost(obj: unknown): obj is BlogPost {
  if (!obj || typeof obj !== 'object') return false;
  const post = obj as BlogPost;
  return (
    isString(post.id) &&
    isString(post.title) &&
    isSlug(post.slug) &&
    isString(post.content) &&
    (post.excerpt === null || isString(post.excerpt)) &&
    (post.featuredImage === null || isUrl(post.featuredImage)) &&
    (post.badge === null || isBlogBadge(post.badge))
  );
}

// ============================================================================
// Comment Type Guards
// ============================================================================

/**
 * Check if object is a valid Comment
 */
export function isComment(obj: unknown): obj is Comment {
  if (!obj || typeof obj !== 'object') return false;
  const comment = obj as Comment;
  return (
    isString(comment.id) &&
    isString(comment.blogPostId) &&
    isString(comment.authorName) &&
    isEmail(comment.authorEmail) &&
    isString(comment.content) &&
    (comment.approved === null || typeof comment.approved === 'boolean')
  );
}

// ============================================================================
// Feedback Type Guards
// ============================================================================

/**
 * Feedback category types
 */
export type FeedbackCategory = 'genel' | 'hata' | 'öneri' | 'teşekkür' | 'diğer';

/**
 * Check if value is a valid FeedbackCategory
 */
export function isFeedbackCategory(value: unknown): value is FeedbackCategory {
  if (!isString(value)) return false;
  return ['genel', 'hata', 'öneri', 'teşekkür', 'diğer'].includes(value);
}

/**
 * Check if object is a valid Feedback
 */
export function isFeedback(obj: unknown): obj is Feedback {
  if (!obj || typeof obj !== 'object') return false;
  const feedback = obj as Feedback;
  return (
    isString(feedback.id) &&
    isString(feedback.name) &&
    isEmail(feedback.email) &&
    isString(feedback.subject) &&
    isString(feedback.message)
  );
}

// ============================================================================
// Media Type Guards
// ============================================================================

/**
 * Common image MIME types
 */
export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
] as const;

/**
 * Check if MIME type is an image
 */
export function isImageMimeType(value: unknown): value is typeof IMAGE_MIME_TYPES[number] {
  if (!isString(value)) return false;
  return IMAGE_MIME_TYPES.includes(value as typeof IMAGE_MIME_TYPES[number]);
}

/**
 * Check if object is a valid Media
 */
export function isMedia(obj: unknown): obj is Media {
  if (!obj || typeof obj !== 'object') return false;
  const media = obj as Media;
  return (
    isString(media.id) &&
    isString(media.filename) &&
    isString(media.path) &&
    isUrl(media.url) &&
    isPositiveNumber(media.size) &&
    isString(media.mimetype)
  );
}

// ============================================================================
// Traffic Stats Type Guards
// ============================================================================

/**
 * Check if object is a valid TrafficStats
 */
export function isTrafficStats(obj: unknown): obj is TrafficStats {
  if (!obj || typeof obj !== 'object') return false;
  const stats = obj as TrafficStats;
  return (
    isString(stats.date) &&
    (stats.pageViews === null || isInteger(stats.pageViews)) &&
    (stats.uniqueVisitors === null || isInteger(stats.uniqueVisitors))
  );
}

// ============================================================================
// Site Settings Type Guards
// ============================================================================

/**
 * Check if object is a valid SiteSettings
 */
export function isSiteSettings(obj: unknown): obj is SiteSettings {
  if (!obj || typeof obj !== 'object') return false;
  const settings = obj as SiteSettings;
  return (
    isString(settings.id) &&
    (settings.siteName === null || isString(settings.siteName)) &&
    (settings.contactEmail === null || isEmail(settings.contactEmail)) &&
    (settings.contactPhone === null || isString(settings.contactPhone)) &&
    (settings.contactAddress === null || isString(settings.contactAddress)) &&
    (settings.socialFacebook === null || isUrl(settings.socialFacebook)) &&
    (settings.socialTwitter === null || isUrl(settings.socialTwitter)) &&
    (settings.socialInstagram === null || isUrl(settings.socialInstagram)) &&
    (settings.socialLinkedin === null || isUrl(settings.socialLinkedin))
  );
}

// ============================================================================
// Array Type Guards
// ============================================================================

/**
 * Check if array contains only valid Users
 */
export function isUserArray(value: unknown): value is User[] {
  return Array.isArray(value) && value.every(isUser);
}

/**
 * Check if array contains only valid Categories
 */
export function isCategoryArray(value: unknown): value is Category[] {
  return Array.isArray(value) && value.every(isCategory);
}

/**
 * Check if array contains only valid Calculations
 */
export function isCalculationArray(value: unknown): value is Calculation[] {
  return Array.isArray(value) && value.every(isCalculation);
}

/**
 * Check if array contains only valid BlogPosts
 */
export function isBlogPostArray(value: unknown): value is BlogPost[] {
  return Array.isArray(value) && value.every(isBlogPost);
}

/**
 * Check if array contains only valid Comments
 */
export function isCommentArray(value: unknown): value is Comment[] {
  return Array.isArray(value) && value.every(isComment);
}

/**
 * Check if array contains only valid Feedback items
 */
export function isFeedbackArray(value: unknown): value is Feedback[] {
  return Array.isArray(value) && value.every(isFeedback);
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Make all properties of T optional
 */
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

/**
 * Make all properties of T required
 */
export type Required<T> = {
  [P in keyof T]-?: T[P];
};

/**
 * Make all properties of T non-nullable
 */
export type NonNullable<T> = {
  [P in keyof T]: NonNullable<T[P]>;
};

/**
 * Extract the element type from an array
 */
export type ArrayElement<T> = T extends readonly (infer E)[] ? E : never;

/**
 * Create a union type from object values
 */
export type ValueOf<T> = T[keyof T];

/**
 * Create a strict object type from a union
 */
export type StrictUnion<T> = 
  T extends unknown ? (k: T) => void extends (k: infer U) => void ? U : never : never;

// ============================================================================
// Form Validation Helpers
// ============================================================================

/**
 * Validation error interface
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validation result interface
 */
export interface ValidationResult<T = unknown> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
}

/**
 * Create a validation error
 */
export function createValidationError(field: string, message: string): ValidationError {
  return { field, message };
}

/**
 * Validate a value against a type guard
 */
export function validateWithGuard<T>(
  value: unknown,
  guard: (val: unknown) => val is T,
  fieldName: string
): ValidationResult<T> {
  if (!guard(value)) {
    return {
      success: false,
      errors: [createValidationError(fieldName, `${fieldName} geçersiz`)],
    };
  }
  return { success: true, data: value };
}

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Check if response is successful
 */
export function isApiResponse<T>(obj: unknown): obj is ApiResponse<T> {
  if (!obj || typeof obj !== 'object') return false;
  const response = obj as ApiResponse<T>;
  return typeof response.success === 'boolean' &&
    (response.data !== undefined || response.error !== undefined);
}
