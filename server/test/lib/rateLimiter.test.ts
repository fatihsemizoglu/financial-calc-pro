import { describe, it, expect, vi } from 'vitest';

// Mock logger to avoid noise
vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

// Mock rate-limiter-flexible
vi.mock('rate-limiter-flexible', () => {
  class MockRateLimiterMemory {
    private points: number;
    private duration: number;
    private consumed = 0;

    constructor(opts: { points: number; duration: number }) {
      this.points = opts.points;
      this.duration = opts.duration;
    }

    async consume(key: string, points = 1) {
      this.consumed += points;
      if (this.consumed > this.points) {
        const err: any = new Error('Rate limit exceeded');
        err.msBeforeNext = 60000;
        err.remainingPoints = 0;
        throw err;
      }
      return {
        remainingPoints: this.points - this.consumed,
        msBeforeNext: 0,
        consumedPoints: points,
      };
    }

    reset() {
      this.consumed = 0;
    }
  }

  return { RateLimiterMemory: MockRateLimiterMemory };
});

import {
  getClientIP,
  createCustomRateLimiter,
  resetRateLimit,
  getRateLimitStatus,
} from '../../lib/rateLimiter';

describe('rateLimiter', () => {
  describe('getClientIP', () => {
    it('should extract from cf-connecting-ip header (Cloudflare)', () => {
      const req: any = {
        ip: '127.0.0.1',
        socket: { remoteAddress: '127.0.0.1' },
        headers: { 'cf-connecting-ip': '203.0.113.1' },
      };
      const ip = getClientIP(req);
      expect(ip).toBe('203.0.113.1');
    });

    it('should extract from x-forwarded-for header', () => {
      const req: any = {
        ip: '127.0.0.1',
        socket: { remoteAddress: '127.0.0.1' },
        headers: { 'x-forwarded-for': '198.51.100.5, 10.0.0.1' },
      };
      const ip = getClientIP(req);
      expect(ip).toBe('198.51.100.5');
    });

    it('should extract from x-real-ip header', () => {
      const req: any = {
        ip: '127.0.0.1',
        socket: { remoteAddress: '127.0.0.1' },
        headers: { 'x-real-ip': '198.51.100.10' },
      };
      const ip = getClientIP(req);
      expect(ip).toBe('198.51.100.10');
    });

    it('should fall back to socket remote address', () => {
      const req: any = {
        ip: '198.51.100.20',
        socket: { remoteAddress: '198.51.100.20' },
        headers: {},
      };
      const ip = getClientIP(req);
      expect(ip).toBe('198.51.100.20');
    });

    it('should return "unknown" when no IP available', () => {
      const req: any = {
        ip: undefined,
        socket: { remoteAddress: undefined },
        headers: {},
      };
      const ip = getClientIP(req);
      expect(ip).toBe('unknown');
    });

    it('should skip private IPs in forwarded-for', () => {
      const req: any = {
        ip: '127.0.0.1',
        socket: { remoteAddress: '127.0.0.1' },
        headers: { 'x-forwarded-for': '10.0.0.1, 198.51.100.5' },
      };
      const ip = getClientIP(req);
      // Should skip 10.0.0.1 (private) and use 198.51.100.5
      expect(ip).toBe('198.51.100.5');
    });
  });

  describe('createCustomRateLimiter', () => {
    it('should allow request within limit', async () => {
      const limiter = createCustomRateLimiter({ points: 5, duration: 60 });
      const req: any = {
        ip: '198.51.100.1',
        socket: { remoteAddress: '198.51.100.1' },
        headers: {},
      };
      const res: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const next = vi.fn();
      const middleware = limiter;

      await middleware(req, res, next);
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject request over limit (429)', async () => {
      const limiter = createCustomRateLimiter({ points: 1, duration: 60 });
      const req: any = {
        ip: '198.51.100.2',
        socket: { remoteAddress: '198.51.100.2' },
        headers: {},
      };
      const res: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const next = vi.fn();

      await limiter(req, res, next);
      expect(next).toHaveBeenCalled();

      // Reset mocks
      next.mockClear();
      res.status.mockClear();
      res.json.mockClear();

      await limiter(req, res, next);
      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'CUSTOM_RATE_LIMIT' }));
    });
  });

  describe('resetRateLimit', () => {
    it('should not throw when resetting', () => {
      expect(() => resetRateLimit('general')).not.toThrow();
      expect(() => resetRateLimit('login')).not.toThrow();
      expect(() => resetRateLimit('api')).not.toThrow();
      expect(() => resetRateLimit('upload')).not.toThrow();
    });
  });

  describe('getRateLimitStatus', () => {
    it('should return status for a type', async () => {
      const status = await getRateLimitStatus('general', '198.51.100.1');
      expect(status).toHaveProperty('remaining');
      expect(status).toHaveProperty('total');
      expect(status).toHaveProperty('msBeforeNext');
      expect(status.total).toBeGreaterThan(0);
    });

    it('should return status for different types', async () => {
      const apiStatus = await getRateLimitStatus('api', '198.51.100.1');
      const loginStatus = await getRateLimitStatus('login', '198.51.100.1');
      expect(apiStatus.total).toBeGreaterThan(0);
      expect(loginStatus.total).toBeGreaterThan(0);
    });
  });
});
