/**
 * Zod Validation Middleware
 * Validates request body/query/params against Zod schemas.
 * Returns 400 with formatted error details on validation failure.
 */
import { type Request, type Response, type NextFunction } from 'express';
import { type ZodSchema, ZodError } from 'zod';
import { fromZodError } from 'zod-validation-error';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Creates Express middleware that validates the specified request property
 * against the given Zod schema.
 */
export function validate(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[target]);
      // Replace with sanitized/parsed values
      req[target] = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const validationError = fromZodError(err, {
          prefix: 'Validation failed',
          prefixSeparator: ': ',
        });

        res.status(400).json({
          error: validationError.message,
          code: 'VALIDATION_ERROR',
          details: err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        });
        return;
      }
      next(err);
    }
  };
}

/**
 * Validates multiple targets at once.
 * Example: validateAll({ body: insertUserSchema, query: paginationSchema })
 */
export function validateAll(schemas: Partial<Record<ValidationTarget, ZodSchema>>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      for (const [target, schema] of Object.entries(schemas)) {
        const parsed = schema.parse(req[target as ValidationTarget]);
        req[target as ValidationTarget] = parsed;
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const validationError = fromZodError(err, {
          prefix: 'Validation failed',
          prefixSeparator: ': ',
        });

        res.status(400).json({
          error: validationError.message,
          code: 'VALIDATION_ERROR',
          details: err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        });
        return;
      }
      next(err);
    }
  };
}
