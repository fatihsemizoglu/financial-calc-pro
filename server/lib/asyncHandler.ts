/**
 * Async route handler wrapper for Express.
 * Re-exported from error-handler for convenience.
 * Catches errors from async handlers and passes them to next() for the global error handler.
 */
export { asyncHandler } from './error-handler';
