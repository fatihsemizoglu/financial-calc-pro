import { captureClientException } from './sentry';

/**
 * Error types for the application
 */
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public context?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public field?: string,
    public value?: unknown,
  ) {
    super(message, 'VALIDATION_ERROR', 400, { field, value });
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Kimlik doğrulama gerekli') {
    super(message, 'AUTH_ERROR', 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Bu işlem için yetkiniz yok') {
    super(message, 'FORBIDDEN', 403);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} bulunamadı`, 'NOT_FOUND', 404, { resource });
    this.name = 'NotFoundError';
  }
}

export class NetworkError extends Error {
  constructor(message: string = 'Ağ hatası oluştu') {
    super(message);
    this.name = 'NetworkError';
  }
}

/**
 * Error severity levels
 */
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface ErrorReport {
  id: string;
  timestamp: Date;
  message: string;
  code: string;
  severity: ErrorSeverity;
  userAgent?: string;
  url?: string;
  stack?: string;
  context?: Record<string, unknown>;
}

/**
 * Get error severity based on error type and status code
 */
export function getErrorSeverity(error: Error, statusCode?: number): ErrorSeverity {
  if (error instanceof AuthenticationError) return 'high';
  if (error instanceof AuthorizationError) return 'high';
  if (error instanceof AppError) {
    if (statusCode === 500 || error.statusCode >= 500) return 'critical';
    if (statusCode === 404) return 'low';
    return 'medium';
  }
  if (error instanceof NetworkError) return 'medium';
  return 'medium';
}

/**
 * Generate unique error ID
 */
export function generateErrorId(): string {
  return `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create error report for logging/monitoring
 */
export function createErrorReport(error: Error, context?: Record<string, unknown>): ErrorReport {
  const appError = error instanceof AppError ? error : null;

  return {
    id: generateErrorId(),
    timestamp: new Date(),
    message: error.message,
    code: appError?.code || 'UNKNOWN_ERROR',
    severity: getErrorSeverity(error, appError?.statusCode),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
    stack: error.stack,
    context,
  };
}

/**
 * Log error to console in development, send to Sentry in production
 */
export function logError(error: Error, context?: Record<string, unknown>): string {
  const report = createErrorReport(error, context);

  // Always log to console
  console.error(`[${report.id}]`, report.message, {
    code: report.code,
    severity: report.severity,
    stack: report.stack,
    context: report.context,
  });

  // Send to Sentry in production (or if DSN is configured)
  if (import.meta.env.VITE_SENTRY_DSN) {
    captureClientException(error, {
      ...context,
      errorId: report.id,
      severity: report.severity,
      code: report.code,
    });
  }

  return report.id;
}

/**
 * Handle API errors and return user-friendly message
 */
export function handleApiError(error: unknown): {
  message: string;
  userMessage: string;
  code: string;
  retryable: boolean;
} {
  if (error instanceof AppError) {
    return {
      message: error.message,
      userMessage: getUserFriendlyMessage(error),
      code: error.code,
      retryable: error.statusCode >= 500,
    };
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return {
      message: 'Network error',
      userMessage: 'İnternet bağlantınızı kontrol edin ve tekrar deneyin.',
      code: 'NETWORK_ERROR',
      retryable: true,
    };
  }

  // Unknown error
  return {
    message: 'An unexpected error occurred',
    userMessage: 'Beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyip tekrar deneyin.',
    code: 'UNKNOWN_ERROR',
    retryable: false,
  };
}

/**
 * Get user-friendly error message
 */
function getUserFriendlyMessage(error: AppError): string {
  switch (error.code) {
    case 'VALIDATION_ERROR':
      return error.message || 'Girilen bilgileri kontrol edin.';
    case 'AUTH_ERROR':
      return 'Giriş yapmanız gerekiyor.';
    case 'FORBIDDEN':
      return 'Bu işlem için yetkiniz yok.';
    case 'NOT_FOUND':
      return 'Aradığınız içerik bulunamadı.';
    case 'DATABASE_ERROR':
      return 'Veritabanı işlemi sırasında bir hata oluştu.';
    case 'RATE_LIMIT':
      return 'Çok fazla istek gönrildiniz. Lütfen bekleyin.';
    default:
      return error.message || 'Bir hata oluştu.';
  }
}

/**
 * Retry function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
    onRetry?: (error: Error, attempt: number) => void;
  } = {},
): Promise<T> {
  const { maxAttempts = 3, baseDelay = 1000, maxDelay = 10000, onRetry } = options;

  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts) {
        const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);

        if (onRetry) {
          onRetry(lastError, attempt);
        }

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}

/**
 * Safe async function wrapper with error handling
 */
export function safeAsync<T>(fn: () => Promise<T>, errorHandler?: (error: Error) => T): Promise<T> {
  return fn().catch((error) => {
    logError(error);
    if (errorHandler) {
      return errorHandler(error as Error);
    }
    throw error;
  });
}

/**
 * Async function that returns null on error
 */
export function safeAsyncNull<T>(fn: () => Promise<T>): Promise<T | null> {
  return safeAsync(fn, () => null);
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof NetworkError) return true;
  if (error instanceof AppError && error.statusCode >= 500) return true;
  if (error instanceof TypeError) return true;
  return false;
}

/**
 * Format error for display
 */
export function formatErrorForDisplay(error: Error): string {
  if (error instanceof AppError) {
    return getUserFriendlyMessage(error);
  }

  // Truncate long error messages
  if (error.message.length > 200) {
    return error.message.substring(0, 200) + '...';
  }

  return error.message;
}
