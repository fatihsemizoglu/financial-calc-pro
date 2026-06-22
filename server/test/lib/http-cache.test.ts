import { describe, it, expect, vi, beforeEach } from 'vitest';
import { httpCache, autoCache } from '../../lib/http-cache';

describe('httpCache', () => {
  function createMockReq(overrides: any = {}): any {
    return {
      method: 'GET',
      headers: {},
      path: '/api/test',
      ...overrides,
    };
  }

  function createMockRes(): any {
    const res: any = {
      setHeader: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      end: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };
    return res;
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('static profile', () => {
    it('should set Cache-Control for static profile', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('static')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).toHaveBeenCalledWith(
        'Cache-Control',
        'public, s-maxage=300, stale-while-revalidate=600',
      );
    });

    it('should generate ETag from response body', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('static')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).toHaveBeenCalledWith('ETag', expect.stringMatching(/^"[a-f0-9]+"$/));
    });
  });

  describe('dynamic profile', () => {
    it('should set Cache-Control for dynamic profile', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).toHaveBeenCalledWith(
        'Cache-Control',
        'public, s-maxage=60, stale-while-revalidate=120',
      );
    });

    it('should be the default profile', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache()(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).toHaveBeenCalledWith(
        'Cache-Control',
        expect.stringContaining('s-maxage=60'),
      );
    });
  });

  describe('private profile', () => {
    it('should set no-store Cache-Control', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('private')(req, res, next);
      res.json({ data: 'sensitive' });

      expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    });

    it('should NOT generate ETag for private profile', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('private')(req, res, next);
      res.json({ data: 'sensitive' });

      // ETag should not be set for private responses
      const etagCalls = (res.setHeader as any).mock.calls.filter(
        ([name]: [string]) => name === 'ETag',
      );
      expect(etagCalls.length).toBe(0);
    });
  });

  describe('method filtering', () => {
    it('should skip cache for POST', () => {
      const req = createMockReq({ method: 'POST' });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).not.toHaveBeenCalled();
    });

    it('should skip cache for PUT', () => {
      const req = createMockReq({ method: 'PUT' });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).not.toHaveBeenCalled();
    });

    it('should skip cache for DELETE', () => {
      const req = createMockReq({ method: 'DELETE' });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).not.toHaveBeenCalled();
    });

    it('should cache GET requests', () => {
      const req = createMockReq({ method: 'GET' });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.json({ data: 'test' });

      expect(res.setHeader).toHaveBeenCalled();
    });

    it('should cache HEAD requests', () => {
      const req = createMockReq({ method: 'HEAD' });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.send('data');

      expect(res.setHeader).toHaveBeenCalled();
    });
  });

  describe('conditional requests (304)', () => {
    it('should return 304 when If-None-Match matches ETag', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('static')(req, res, next);
      res.json({ data: 'test' });

      // Get the generated ETag
      const etagCall = (res.setHeader as any).mock.calls.find(
        ([name]: [string]) => name === 'ETag',
      );
      const generatedEtag = etagCall?.[1];

      // Reset mocks for second call
      res.setHeader.mockClear();
      res.status.mockClear();
      res.end.mockClear();

      // Simulate second request with If-None-Match
      const req2 = createMockReq({ headers: { 'if-none-match': generatedEtag } });
      const res2 = createMockRes();
      const next2 = vi.fn();
      httpCache('static')(req2, res2, next2);
      res2.json({ data: 'test' });

      expect(res2.status).toHaveBeenCalledWith(304);
      expect(res2.end).toHaveBeenCalled();
    });

    it('should return 200 when If-None-Match does not match', () => {
      const req = createMockReq({ headers: { 'if-none-match': '"different-etag"' } });
      const res = createMockRes();
      const next = vi.fn();

      httpCache('static')(req, res, next);
      res.json({ data: 'test' });

      expect(res.status).not.toHaveBeenCalledWith(304);
    });
  });

  describe('res.send support', () => {
    it('should set Cache-Control when using res.send', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.send('plain text');

      expect(res.setHeader).toHaveBeenCalledWith(
        'Cache-Control',
        expect.stringContaining('s-maxage=60'),
      );
    });

    it('should generate ETag when using res.send', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('dynamic')(req, res, next);
      res.send('plain text body');

      expect(res.setHeader).toHaveBeenCalledWith('ETag', expect.any(String));
    });

    it('should support 304 for res.send', () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = vi.fn();

      httpCache('static')(req, res, next);
      res.send('hello world');

      // Get the ETag
      const etagCall = (res.setHeader as any).mock.calls.find(
        ([name]: [string]) => name === 'ETag',
      );
      const generatedEtag = etagCall?.[1];

      // Reset and use the ETag
      res.setHeader.mockClear();
      res.status.mockClear();
      res.end.mockClear();
      const req2 = createMockReq({ headers: { 'if-none-match': generatedEtag } });
      const res2 = createMockRes();
      const next2 = vi.fn();
      httpCache('static')(req2, res2, next2);
      res2.send('hello world');

      expect(res2.status).toHaveBeenCalledWith(304);
    });
  });
});

describe('autoCache', () => {
  function createMockReq(overrides: any = {}): any {
    return {
      method: 'GET',
      headers: {},
      path: '/api/test',
      ...overrides,
    };
  }

  function createMockRes(): any {
    const res: any = {
      setHeader: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      end: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };
    return res;
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not cache admin endpoints', () => {
    const req = createMockReq({ path: '/api/admin/users' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'admin' });

    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
  });

  it('should not cache auth endpoints', () => {
    const req = createMockReq({ path: '/api/auth/login' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'auth' });

    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
  });

  it('should not cache analytics endpoints', () => {
    const req = createMockReq({ path: '/api/analytics/track' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'analytics' });

    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
  });

  it('should not cache health endpoints', () => {
    const req = createMockReq({ path: '/api/health' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'health' });

    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
  });

  it('should apply static cache to categories', () => {
    const req = createMockReq({ path: '/api/categories' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'cats' });

    expect(res.setHeader).toHaveBeenCalledWith(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=600',
    );
  });

  it('should apply static cache to settings', () => {
    const req = createMockReq({ path: '/api/settings' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'settings' });

    expect(res.setHeader).toHaveBeenCalledWith(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=600',
    );
  });

  it('should apply static cache to seo endpoints', () => {
    const req = createMockReq({ path: '/api/seo' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'seo' });

    expect(res.setHeader).toHaveBeenCalledWith(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=600',
    );
  });

  it('should apply dynamic cache by default', () => {
    const req = createMockReq({ path: '/api/calculations' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);
    res.json({ data: 'calcs' });

    expect(res.setHeader).toHaveBeenCalledWith(
      'Cache-Control',
      'public, s-maxage=60, stale-while-revalidate=120',
    );
  });

  it('should skip cache for non-GET methods', () => {
    const req = createMockReq({ method: 'POST', path: '/api/calculations' });
    const res = createMockRes();
    const next = vi.fn();

    autoCache(req, res, next);

    expect(res.setHeader).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });
});
