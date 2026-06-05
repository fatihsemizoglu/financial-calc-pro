// Rate Limiting
export {
  generalLimiter,
  authLimiter,
  apiLimiter,
  strictApiLimiter,
  createRateLimiter,
} from './rate-limiter.js';

// Error Handling
export {
  AppError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  TooManyRequestsError,
  errorHandler,
  asyncHandler,
  syncHandler,
  notFoundHandler,
} from './error-handler.js';

// Validation
export {
  validate,
  validateQuery,
  validateParams,
  validateAll,
  sanitize,
  validateFile,
  type FileValidationOptions,
} from './validation.middleware.js';

// Security
export {
  securityHeaders,
  corsOptions,
  securityHeadersConfig,
  removeFingerprintingHeaders,
  limitRequestSize,
  hideErrorDetails,
  securityLogger,
} from './security.js';
