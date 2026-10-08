import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger, logError, logInfo, logWarn, logDebug, formatLogArgs } from '../../lib/logger';

describe('logger (winston)', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let infoSpy: ReturnType<typeof vi.spyOn>;
  let debugSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => logger);
    debugSpy = vi.spyOn(logger, 'debug').mockImplementation(() => logger);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('logger instance', () => {
    it('should be a winston logger', () => {
      expect(logger).toBeDefined();
      expect(typeof logger.error).toBe('function');
      expect(typeof logger.warn).toBe('function');
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.debug).toBe('function');
    });

    it('should have appropriate log level based on NODE_ENV', () => {
      const level = logger.level;
      expect(['debug', 'info', 'warn', 'error']).toContain(level);
    });
  });

  describe('logError', () => {
    it('should log Error instances with their message', () => {
      const err = new Error('boom');
      logError('TEST', err);
      expect(errorSpy).toHaveBeenCalledWith('[TEST] boom');
    });

    it('should log non-Error values as string', () => {
      logError('TEST', 'a string error');
      expect(errorSpy).toHaveBeenCalledWith('[TEST] a string error');
    });

    it('should log null/undefined as string', () => {
      logError('TEST', null);
      expect(errorSpy).toHaveBeenCalledWith('[TEST] null');

      logError('TEST2', undefined);
      expect(errorSpy).toHaveBeenCalledWith('[TEST2] undefined');
    });

    it('should log numbers as string', () => {
      logError('TEST', 42);
      expect(errorSpy).toHaveBeenCalledWith('[TEST] 42');
    });

    it('should log objects as string representation', () => {
      logError('TEST', { code: 500 });
      expect(errorSpy).toHaveBeenCalledWith('[TEST] [object Object]');
    });
  });

  describe('logInfo', () => {
    it('should log info with context prefix', () => {
      logInfo('AUTH', 'user logged in');
      expect(infoSpy).toHaveBeenCalledWith('[AUTH] user logged in');
    });

    it('should handle empty message', () => {
      logInfo('TEST', '');
      expect(infoSpy).toHaveBeenCalledWith('[TEST] ');
    });
  });

  describe('logWarn', () => {
    it('should log warning with context prefix', () => {
      logWarn('CACHE', 'redis connection lost');
      expect(warnSpy).toHaveBeenCalledWith('[CACHE] redis connection lost');
    });
  });

  describe('logDebug', () => {
    it('should log debug with context prefix', () => {
      logDebug('DB', 'query executed');
      expect(debugSpy).toHaveBeenCalledWith('[DB] query executed');
    });
  });

  describe('context formatting', () => {
    it('should format context in square brackets', () => {
      logInfo('MyContext', 'msg');
      expect(infoSpy).toHaveBeenCalledWith(expect.stringMatching(/^\[MyContext\]/));
    });

    it('should preserve context with special characters', () => {
      logError('AUTH:v2', 'fail');
      expect(errorSpy).toHaveBeenCalledWith('[AUTH:v2] fail');
    });
  });

  describe('formatLogArgs', () => {
    it('string argümanları boşlukla birleştirir', () => {
      expect(formatLogArgs(['Method:', 'GET', 'URL:', '/api/x'])).toBe('Method: GET URL: /api/x');
    });

    it('nesne argümanında prefix i korur (winston meta kaybını önler)', () => {
      expect(formatLogArgs(['load error:', { message: 'boom' }])).toBe(
        "load error: { message: 'boom' }",
      );
    });

    it('Error argümanını stack ile yazar', () => {
      const formatted = formatLogArgs([new Error('kaboom')]);
      expect(formatted).toContain('kaboom');
      expect(formatted).toContain('Error');
    });

    it('ilkel değerleri metne çevirir', () => {
      expect(formatLogArgs([1, true, null, undefined])).toBe('1 true null undefined');
    });

    it('döngüsel referansta hata fırlatmaz', () => {
      const circular: Record<string, unknown> = { name: 'cycle' };
      circular.self = circular;
      expect(() => formatLogArgs([circular])).not.toThrow();
      expect(formatLogArgs([circular])).toContain('cycle');
    });
  });

  describe('logger proxy (console uyumu)', () => {
    it('çok argümanlı çağrıyı tek mesaja indirir', () => {
      vi.restoreAllMocks();
      const writeSpy = vi.spyOn(logger, 'write').mockImplementation(() => true as never);

      logger.info('Method:', 'GET', 'URL:', '/api/x');

      expect(writeSpy).toHaveBeenCalledTimes(1);
      expect((writeSpy.mock.calls[0]?.[0] as { message: string }).message).toBe(
        'Method: GET URL: /api/x',
      );
    });

    it('nesne meta bilgisini mesaja dahil eder', () => {
      vi.restoreAllMocks();
      const writeSpy = vi.spyOn(logger, 'write').mockImplementation(() => true as never);

      logger.error('load error:', { message: 'boom' });

      expect((writeSpy.mock.calls[0]?.[0] as { message: string }).message).toBe(
        "load error: { message: 'boom' }",
      );
    });

    it('logger.log(level, msg) imzasını korur', () => {
      vi.restoreAllMocks();
      const writeSpy = vi.spyOn(logger, 'write').mockImplementation(() => true as never);

      logger.log('warn', 'disk', 'almost full');

      const info = writeSpy.mock.calls[0]?.[0] as { level: string; message: string };
      expect(info.level).toBe('warn');
      expect(info.message).toBe('disk almost full');
    });
  });
});
