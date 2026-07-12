/**
 * Standardized Error Handling for Financial Calc Pro
 * All API endpoints should use these error classes and handler
 */

import { ZodError } from 'zod';

interface SupabaseErrorLike {
  code?: string;
  message?: string;
  statusCode?: number;
}

function isSupabaseErrorLike(err: unknown): err is SupabaseErrorLike {
  return (
    typeof err === 'object' &&
    err !== null &&
    (('code' in err && typeof (err as SupabaseErrorLike).code === 'string') ||
      ('message' in err && typeof (err as SupabaseErrorLike).message === 'string'))
  );
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code: string = 'INTERNAL_ERROR',
    public readonly details?: unknown,
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, message, 'VALIDATION_ERROR', details);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(401, message, 'AUTH_FAILED');
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Not authorized') {
    super(403, message, 'FORBIDDEN');
    Object.setPrototypeOf(this, AuthorizationError.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    const message = id ? `${resource} with id ${id} not found` : `${resource} not found`;
    super(404, message, 'NOT_FOUND');
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message, 'CONFLICT');
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(429, message, 'RATE_LIMIT');
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error') {
    super(500, message, 'INTERNAL_ERROR');
    Object.setPrototypeOf(this, InternalServerError.prototype);
  }
}

/**
 * Build a standardized API error payload.
 * All API error responses follow `{ success: false, error: { code, message, details } }`.
 */
export function errorResponse(code: string, message: string, details?: unknown) {
  const response: {
    success: false;
    error: { code: string; message: string; details?: unknown };
  } = {
    success: false,
    error: { code, message },
  };
  if (details !== undefined) {
    response.error.details = details;
  }
  return response;
}

/**
 * Handle errors and return standardized response.
 */
export function handleError(err: unknown) {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      body: {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(process.env.NODE_ENV === 'development' && err.details
            ? { details: err.details }
            : {}),
        },
      },
    };
  }

  if (err instanceof ZodError) {
    return {
      statusCode: 400,
      body: {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation error',
          details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
        },
      },
    };
  }

  if (err instanceof Error) {
    return {
      statusCode: 500,
      body: {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error',
          ...(process.env.NODE_ENV === 'development' ? { details: err.message } : {}),
        },
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unknown error',
      },
    },
  };
}

/**
 * Map a Supabase / PostgREST error to a standard AppError.
 */
export function mapSupabaseError(err: unknown): AppError {
  if (!isSupabaseErrorLike(err)) {
    return new InternalServerError();
  }

  const code = err.code ?? '';
  const message = err.message ?? 'Database operation failed';

  switch (code) {
    case '23505':
      return new ConflictError('Resource already exists');
    case '23503':
      return new ValidationError('Referenced resource does not exist');
    case '42501':
      return new AuthorizationError('Insufficient database privileges');
    case 'PGRST116':
    case 'PGRST117':
      return new NotFoundError('Resource');
    case '22P02':
    case '23514':
      return new ValidationError(message);
    default:
      return new InternalServerError(
        process.env.NODE_ENV === 'development' ? message : 'Database operation failed',
      );
  }
}

/**
 * Map a Supabase Auth or JWT error to a standard AppError.
 */
export function mapAuthError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }

  if (err instanceof Error) {
    const message = err.message.toLowerCase();
    if (message.includes('expired') || err.name === 'TokenExpiredError') {
      return new AuthenticationError('Token has expired');
    }
    if (
      message.includes('invalid') ||
      message.includes('malformed') ||
      message.includes('signature') ||
      err.name === 'JsonWebTokenError'
    ) {
      return new AuthenticationError('Invalid token');
    }
    if (message.includes('not before') || err.name === 'NotBeforeError') {
      return new AuthenticationError('Token not yet valid');
    }
    if (message.includes('refresh') || err.name === 'AuthRetryableFetchError') {
      return new AuthenticationError('Session refresh failed');
    }
  }

  return new AuthenticationError();
}

/**
 * Async route handler wrapper to catch errors
 */
export function asyncHandler(fn: (req: any, res: any, next: any) => Promise<any>) {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      const { statusCode, body } = handleError(err);
      res.status(statusCode).json(body);
    });
  };
}
