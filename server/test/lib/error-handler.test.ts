import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  InternalServerError,
  handleError,
  asyncHandler,
} from '../../lib/error-handler';

describe('error-handler', () => {
  describe('AppError', () => {
    it('should create with status, message, code', () => {
      const err = new AppError(418, 'I am a teapot', 'TEAPOT');
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(418);
      expect(err.message).toBe('I am a teapot');
      expect(err.code).toBe('TEAPOT');
      expect(err.details).toBeUndefined();
    });

    it('should default code to INTERNAL_ERROR', () => {
      const err = new AppError(500, 'oops');
      expect(err.code).toBe('INTERNAL_ERROR');
    });

    it('should accept details', () => {
      const details = { field: 'username' };
      const err = new AppError(400, 'invalid', 'INVALID', details);
      expect(err.details).toEqual(details);
    });

    it('should be catchable as Error', () => {
      const err = new AppError(500, 'x');
      expect(() => {
        throw err;
      }).toThrow('x');
    });
  });

  describe('ValidationError', () => {
    it('should have status 400 and code VALIDATION_ERROR', () => {
      const err = new ValidationError('bad input', { field: 'email' });
      expect(err.statusCode).toBe(400);
      expect(err.code).toBe('VALIDATION_ERROR');
      expect(err.message).toBe('bad input');
      expect(err.details).toEqual({ field: 'email' });
      expect(err).toBeInstanceOf(AppError);
    });
  });

  describe('AuthenticationError', () => {
    it('should have status 401 and default message', () => {
      const err = new AuthenticationError();
      expect(err.statusCode).toBe(401);
      expect(err.code).toBe('AUTH_FAILED');
      expect(err.message).toBe('Authentication failed');
    });

    it('should accept custom message', () => {
      const err = new AuthenticationError('Token expired');
      expect(err.message).toBe('Token expired');
    });
  });

  describe('AuthorizationError', () => {
    it('should have status 403', () => {
      const err = new AuthorizationError();
      expect(err.statusCode).toBe(403);
      expect(err.code).toBe('FORBIDDEN');
    });
  });

  describe('NotFoundError', () => {
    it('should have status 404 with resource only', () => {
      const err = new NotFoundError('User');
      expect(err.statusCode).toBe(404);
      expect(err.code).toBe('NOT_FOUND');
      expect(err.message).toBe('User not found');
    });

    it('should include id in message when provided', () => {
      const err = new NotFoundError('Calculation', 'calc-123');
      expect(err.message).toBe('Calculation with id calc-123 not found');
    });
  });

  describe('ConflictError', () => {
    it('should have status 409', () => {
      const err = new ConflictError('Duplicate email');
      expect(err.statusCode).toBe(409);
      expect(err.code).toBe('CONFLICT');
      expect(err.message).toBe('Duplicate email');
    });
  });

  describe('RateLimitError', () => {
    it('should have status 429 and default message', () => {
      const err = new RateLimitError();
      expect(err.statusCode).toBe(429);
      expect(err.code).toBe('RATE_LIMIT');
      expect(err.message).toBe('Too many requests');
    });
  });

  describe('InternalServerError', () => {
    it('should have status 500', () => {
      const err = new InternalServerError();
      expect(err.statusCode).toBe(500);
      expect(err.code).toBe('INTERNAL_ERROR');
    });
  });

  describe('handleError', () => {
    it('should handle AppError with proper status', () => {
      const err = new NotFoundError('User');
      const result = handleError(err);
      expect(result.statusCode).toBe(404);
      expect(result.body.success).toBe(false);
      expect(result.body.error.code).toBe('NOT_FOUND');
      expect(result.body.error.message).toBe('User not found');
    });

    it('should handle generic Error as 500', () => {
      const err = new Error('unexpected');
      const result = handleError(err);
      expect(result.statusCode).toBe(500);
      expect(result.body.success).toBe(false);
      expect(result.body.error.code).toBe('INTERNAL_ERROR');
    });

    it('should handle ZodError as 400 validation error', () => {
      const schema = z.object({ name: z.string() });
      const result = schema.safeParse({ name: 123 });
      if (!result.success) {
        const handled = handleError(result.error);
        expect(handled.statusCode).toBe(400);
        expect(handled.body.success).toBe(false);
        expect(handled.body.error.code).toBe('VALIDATION_ERROR');
        expect(Array.isArray(handled.body.error.details)).toBe(true);
      } else {
        throw new Error('Expected ZodError');
      }
    });

    it('should handle unknown errors', () => {
      const result = handleError('a string error');
      expect(result.statusCode).toBe(500);
      expect(result.body.success).toBe(false);
      expect(result.body.error.message).toBe('Unknown error');
    });

    it('should include AppError details in development', () => {
      const original = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      const err = new ValidationError('invalid', { field: 'email' });
      const result = handleError(err);
      expect(result.body.error.details).toEqual({ field: 'email' });
      process.env.NODE_ENV = original;
    });

    it('should not include AppError details in production', () => {
      const original = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const err = new ValidationError('invalid', { field: 'email' });
      const result = handleError(err);
      expect(result.body.error.details).toBeUndefined();
      process.env.NODE_ENV = original;
    });
  });

  describe('asyncHandler', () => {
    it('should pass through successful async results', async () => {
      const handler = asyncHandler(async (req, res) => {
        res.json({ ok: true });
      });
      const req: any = {};
      const res: any = {
        json: vi.fn(),
        status: vi.fn().mockReturnThis(),
      };
      await handler(req, res, () => {});
      expect(res.json).toHaveBeenCalledWith({ ok: true });
    });

    it('should catch and forward thrown errors to response', async () => {
      const handler = asyncHandler(async () => {
        throw new NotFoundError('User');
      });
      const req: any = {};
      const res: any = {
        json: vi.fn(),
        status: vi.fn().mockReturnThis(),
      };
      await handler(req, res, () => {});
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    });

    it('should catch generic errors as 500', async () => {
      const handler = asyncHandler(async () => {
        throw new Error('boom');
      });
      const req: any = {};
      const res: any = {
        json: vi.fn(),
        status: vi.fn().mockReturnThis(),
      };
      await handler(req, res, () => {});
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
