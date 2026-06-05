import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';

// Validation middleware factory
export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        res.status(400).json({
          success: false,
          error: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details,
          },
        });
        return;
      }
      next(error);
    }
  };
};

// Query validation middleware
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedQuery = schema.parse(req.query);
      req.query = validatedQuery as Record<string, string>;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        res.status(400).json({
          success: false,
          error: {
            message: 'Query validation failed',
            code: 'VALIDATION_ERROR',
            details,
          },
        });
        return;
      }
      next(error);
    }
  };
};

// Params validation middleware
export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedParams = schema.parse(req.params);
      req.params = validatedParams as Record<string, string>;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        res.status(400).json({
          success: false,
          error: {
            message: 'Params validation failed',
            code: 'VALIDATION_ERROR',
            details,
          },
        });
        return;
      }
      next(error);
    }
  };
};

// Combined validation for body, query, and params
export const validateAll = (schemas: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: Array<{ location: string; field: string; message: string }> = [];

    if (schemas.body) {
      try {
        const validatedBody = schemas.body.parse(req.body);
        req.body = validatedBody;
      } catch (error) {
        if (error instanceof ZodError) {
          errors.push(
            ...error.errors.map((e) => ({
              location: 'body',
              field: e.path.join('.'),
              message: e.message,
            })),
          );
        }
      }
    }

    if (schemas.query) {
      try {
        const validatedQuery = schemas.query.parse(req.query);
        req.query = validatedQuery as Record<string, string>;
      } catch (error) {
        if (error instanceof ZodError) {
          errors.push(
            ...error.errors.map((e) => ({
              location: 'query',
              field: e.path.join('.'),
              message: e.message,
            })),
          );
        }
      }
    }

    if (schemas.params) {
      try {
        const validatedParams = schemas.params.parse(req.params);
        req.params = validatedParams as Record<string, string>;
      } catch (error) {
        if (error instanceof ZodError) {
          errors.push(
            ...error.errors.map((e) => ({
              location: 'params',
              field: e.path.join('.'),
              message: e.message,
            })),
          );
        }
      }
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: errors,
        },
      });
      return;
    }

    next();
  };
};

// Sanitization middleware - XSS ve injection koruması
export const sanitize = (req: Request, res: Response, next: NextFunction): void => {
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return obj
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .trim();
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    if (obj && typeof obj === 'object') {
      const sanitized: Record<string, any> = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitized[key] = sanitizeObject(obj[key]);
        }
      }
      return sanitized;
    }

    return obj;
  };

  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query) as Record<string, string>;
  }

  next();
};

// File upload validation helper
export interface FileValidationOptions {
  allowedMimeTypes?: string[];
  maxSize?: number; // bytes
}

export const validateFile = (options: FileValidationOptions = {}) => {
  const {
    allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    maxSize = 5 * 1024 * 1024, // 5MB
  } = options;

  return (req: Request, res: Response, next: NextFunction): void => {
    // This would typically be used with multer or similar
    // For now, it's a placeholder for file validation logic
    next();
  };
};

export default {
  validate,
  validateQuery,
  validateParams,
  validateAll,
  sanitize,
  validateFile,
};
