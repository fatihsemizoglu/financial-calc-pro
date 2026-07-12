import { Request, Response, NextFunction } from 'express';

/**
 * Async route handler wrapper for Express.
 * Catches errors from async handlers and passes them to next() for the global error handler.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
