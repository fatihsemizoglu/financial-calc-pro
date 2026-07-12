/**
 * Unit Tests for Error Handler
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  NetworkError,
  logError,
  handleApiError,
  retry,
  safeAsync,
  safeAsyncNull,
  isRetryableError,
  formatErrorForDisplay,
  getErrorSeverity,
  generateErrorId,
  createErrorReport,
} from './error-handler';

describe('error-handler', () => {
  beforeEach(() => {
    // Reset environment for testing
    vi.stubEnv('DEV', true);
  });

  describe('Error Classes', () => {
    it('should create AppError with correct properties', () => {
      const error = new AppError('Test error', 'TEST_ERROR', 400, { field: 'test' });
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.context).toEqual({ field: 'test' });
      expect(error.name).toBe('AppError');
    });

    it('should create ValidationError with correct defaults', () => {
      const error = new ValidationError('Invalid input', 'email', 'invalid');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.field).toBe('email');
      expect(error.value).toBe('invalid');
    });

    it('should create AuthenticationError with correct defaults', () => {
      const error = new AuthenticationError();
      expect(error.code).toBe('AUTH_ERROR');
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Kimlik doğrulama gerekli');
    });

    it('should create AuthorizationError with correct defaults', () => {
      const error = new AuthorizationError();
      expect(error.code).toBe('FORBIDDEN');
      expect(error.statusCode).toBe(403);
      expect(error.message).toBe('Bu işlem için yetkiniz yok');
    });

    it('should create NotFoundError with formatted message', () => {
      const error = new NotFoundError('User');
      expect(error.code).toBe('NOT_FOUND');
      expect(error.statusCode).toBe(404);
      expect(error.message).toBe('User bulunamadı');
    });

    it('should create NetworkError with correct defaults', () => {
      const error = new NetworkError();
      expect(error.name).toBe('NetworkError');
      expect(error.message).toBe('Ağ hatası oluştu');
    });
  });

  describe('getErrorSeverity', () => {
    it('should return high for AuthenticationError', () => {
      const error = new AuthenticationError();
      expect(getErrorSeverity(error)).toBe('high');
    });

    it('should return high for AuthorizationError', () => {
      const error = new AuthorizationError();
      expect(getErrorSeverity(error)).toBe('high');
    });

    it('should return critical for 500 errors', () => {
      const error = new AppError('Server error', 'SERVER_ERROR', 500);
      expect(getErrorSeverity(error)).toBe('critical');
    });

    it('should return medium for 404 errors', () => {
      const error = new AppError('Not found', 'NOT_FOUND', 404);
      expect(getErrorSeverity(error)).toBe('medium');
    });

    it('should return medium for other AppErrors', () => {
      const error = new AppError('Bad request', 'BAD_REQUEST', 400);
      expect(getErrorSeverity(error)).toBe('medium');
    });

    it('should return medium for NetworkError', () => {
      const error = new NetworkError();
      expect(getErrorSeverity(error)).toBe('medium');
    });
  });

  describe('generateErrorId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateErrorId();
      const id2 = generateErrorId();
      expect(id1).not.toBe(id2);
    });

    it('should follow expected format', () => {
      const id = generateErrorId();
      expect(id).toMatch(/^ERR-\d+-[a-z0-9]+$/);
    });
  });

  describe('logError', () => {
    it('should return error ID', () => {
      const error = new AppError('Test', 'TEST', 400);
      const id = logError(error);
      expect(id).toMatch(/^ERR-\d+-[a-z0-9]+$/);
    });
  });

  describe('handleApiError', () => {
    it('should handle AppError correctly', () => {
      const error = new AuthenticationError();
      const result = handleApiError(error);
      expect(result.code).toBe('AUTH_ERROR');
      expect(result.userMessage).toBe('Giriş yapmanız gerekiyor.');
      expect(result.retryable).toBe(false);
    });

    it('should handle NetworkError correctly', () => {
      const error = new NetworkError();
      const result = handleApiError(error);
      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.retryable).toBe(false);
    });

    it('should handle unknown errors', () => {
      const error = new Error('Unknown error');
      const result = handleApiError(error);
      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.retryable).toBe(false);
    });
  });

  describe('retry', () => {
    it('should return result on first success', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await retry(fn, { maxAttempts: 3 });
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockResolvedValue('success');

      const result = await retry(fn, { maxAttempts: 3, baseDelay: 10 });
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw after max attempts', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('always fails'));

      await expect(retry(fn, { maxAttempts: 2, baseDelay: 10 })).rejects.toThrow('always fails');
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('safeAsync', () => {
    it('should return result on success', async () => {
      const fn = async () => 'success';
      const result = await safeAsync(fn);
      expect(result).toBe('success');
    });

    it('should throw on error without handler', async () => {
      const fn = async () => {
        throw new Error('fail');
      };
      await expect(safeAsync(fn)).rejects.toThrow('fail');
    });

    it('should return fallback with error handler', async () => {
      const fn = async () => {
        throw new Error('fail');
      };
      const result = await safeAsync(fn, () => 'fallback');
      expect(result).toBe('fallback');
    });
  });

  describe('safeAsyncNull', () => {
    it('should return null on error', async () => {
      const fn = async () => {
        throw new Error('fail');
      };
      const result = await safeAsyncNull(fn);
      expect(result).toBeNull();
    });

    it('should return value on success', async () => {
      const fn = async () => 'value';
      const result = await safeAsyncNull(fn);
      expect(result).toBe('value');
    });
  });

  describe('isRetryableError', () => {
    it('should return true for NetworkError', () => {
      expect(isRetryableError(new NetworkError())).toBe(true);
    });

    it('should return true for 500 errors', () => {
      expect(isRetryableError(new AppError('Server error', 'ERROR', 500))).toBe(true);
    });

    it('should return true for TypeError', () => {
      expect(isRetryableError(new TypeError('Type error'))).toBe(true);
    });

    it('should return false for 400 errors', () => {
      expect(isRetryableError(new AppError('Bad request', 'BAD_REQUEST', 400))).toBe(false);
    });
  });

  describe('formatErrorForDisplay', () => {
    it('should return user-friendly message for AppError', () => {
      const error = new AuthenticationError();
      expect(formatErrorForDisplay(error)).toBe('Giriş yapmanız gerekiyor.');
    });

    it('should truncate long error messages', () => {
      const longMessage = 'a'.repeat(250);
      const error = new Error(longMessage);
      const result = formatErrorForDisplay(error);
      expect(result.length).toBeLessThan(longMessage.length);
      expect(result).toContain('...');
    });
  });

  describe('createErrorReport', () => {
    it('should create report with correct structure', () => {
      const error = new AppError('Test error', 'TEST_ERROR', 400, { field: 'test' });
      const report = createErrorReport(error, { context: 'test' });

      expect(report.id).toMatch(/^ERR-\d+-[a-z0-9]+$/);
      expect(report.message).toBe('Test error');
      expect(report.code).toBe('TEST_ERROR');
      expect(report.severity).toBe('medium');
      expect(report.context).toEqual({ context: 'test' });
    });
  });
});
