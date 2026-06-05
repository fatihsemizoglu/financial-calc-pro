// ============================================================================
// Global Error Handler
// Centralized error handling for Express
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { logger } from '../../shared/logger.js';
import { config } from '../../config/index.js';
import { ZodError } from 'zod';
import { fromZodError } from 'zod-validation-error';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

// Custom error class
export class HttpError extends Error implements AppError {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(statusCode: number, message: string, code: string = 'ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'HttpError';
  }
}

// Error handler middleware
export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error
  const statusCode = err.statusCode || 500;
  const message = config.nodeEnv === 'production' && statusCode === 500
    ? 'Bir hata oluştu'
    : err.message;

  logger.error('Request error', {
    error: err.message,
    stack: config.nodeEnv !== 'production' ? err.stack : undefined,
    statusCode,
    path: req.path,
    method: req.method,
    code: err.code,
  });

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const validationError = fromZodError(err);
    res.status(400).json({
      success: false,
      error: validationError.message,
      code: 'VALIDATION_ERROR',
      details: err.errors,
    });
    return;
  }

  // Handle known errors
  res.status(statusCode).json({
    success: false,
    error: message,
    code: err.code || 'INTERNAL_ERROR',
    ...(config.nodeEnv !== 'production' && { details: err.details, stack: err.stack }),
  });
}

// Async handler wrapper
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Not found handler
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: `Rota bulunamadı: ${req.method} ${req.path}`,
    code: 'NOT_FOUND',
  });
}

export default {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  HttpError,
};
