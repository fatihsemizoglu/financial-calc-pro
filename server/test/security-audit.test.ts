import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';

// Test Secret for mock verification
const TEST_JWT_SECRET =
  process.env.JWT_SECRET || 'test-jwt-secret-for-security-tests-at-least-32-chars';

describe('Security Audit — Vulnerability & Authorization Test Scenarios', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('OWASP A03:2021 — Prototype Pollution Prevention (CWE-1321)', () => {
    // Replicate decodeWafPayload logic from server/app.ts & api/index.ts
    const MAX_B64_DECODED_SIZE = 1024 * 1024;
    const MAX_B64_RECURSION_DEPTH = 10;

    function secureDecodeWafPayload(data: unknown, depth = 0): unknown {
      if (data === null || data === undefined) return data;
      if (depth > MAX_B64_RECURSION_DEPTH) return data;
      if (typeof data === 'string') {
        if (data.startsWith('B64:')) {
          const encoded = data.substring(4);
          if (encoded.length > MAX_B64_DECODED_SIZE * 1.5) return data;
          try {
            const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
            if (decoded.length > MAX_B64_DECODED_SIZE) return data;
            return decoded;
          } catch {
            return data;
          }
        }
        return data;
      }
      if (Array.isArray(data)) {
        return data.map((item) => secureDecodeWafPayload(item, depth + 1));
      }
      if (typeof data === 'object') {
        const decoded: Record<string, unknown> = {};
        for (const key of Object.keys(data as object)) {
          if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            continue;
          }
          decoded[key] = secureDecodeWafPayload((data as Record<string, unknown>)[key], depth + 1);
        }
        return decoded;
      }
      return data;
    }

    it('should ignore __proto__ keys and not pollute global Object.prototype', () => {
      const maliciousPayload = JSON.parse('{"__proto__": {"isAdmin": true}, "name": "tester"}');
      const result = secureDecodeWafPayload(maliciousPayload) as Record<string, unknown>;

      expect(result.name).toBe('tester');
      expect((result as any).isAdmin).toBeUndefined();
      expect(({} as any).isAdmin).toBeUndefined();
    });

    it('should ignore constructor and prototype keys', () => {
      const maliciousPayload = {
        constructor: { prototype: { poll: true } },
        prototype: { polluted: true },
        safe: 'value',
      };
      const result = secureDecodeWafPayload(maliciousPayload) as Record<string, unknown>;

      expect(result.safe).toBe('value');
      expect(result.constructor).toBe(Object); // Standard object constructor, not overwritten
      expect(result.prototype).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });

    it('should respect recursion depth limits to prevent stack overflow DoS', () => {
      let deepObj: any = { value: 'leaf' };
      for (let i = 0; i < 20; i++) {
        deepObj = { nested: deepObj };
      }
      // Should terminate safely without throwing
      const result = secureDecodeWafPayload(deepObj);
      expect(result).toBeDefined();
    });

    it('should decode valid B64: prefixed payloads without altering safe properties', () => {
      const encoded = Buffer.from('Safe Decoded Content', 'utf-8').toString('base64');
      const payload = { content: `B64:${encoded}` };
      const result = secureDecodeWafPayload(payload) as Record<string, unknown>;

      expect(result.content).toBe('Safe Decoded Content');
    });
  });

  describe('OWASP A01 & A07:2021 — Authentication & Authorization (Broken Access Control)', () => {
    function createSignedToken(userId: string, role: string): string {
      return jwt.sign({ userId, role, type: 'access' }, TEST_JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '15m',
        issuer: 'financialcalcpro',
        audience: 'financialcalcpro-users',
      });
    }

    function verifyTestToken(token: string): { userId: string; role: string } | null {
      try {
        const decoded = jwt.verify(token, TEST_JWT_SECRET, {
          algorithms: ['HS256'],
          issuer: 'financialcalcpro',
          audience: 'financialcalcpro-users',
        }) as any;
        if (decoded.type !== 'access') return null;
        return { userId: decoded.userId, role: decoded.role };
      } catch {
        return null;
      }
    }

    it('should accept valid cryptographically signed admin tokens', () => {
      const validAdminToken = createSignedToken('admin-123', 'admin');
      const verified = verifyTestToken(validAdminToken);

      expect(verified).not.toBeNull();
      expect(verified?.userId).toBe('admin-123');
      expect(verified?.role).toBe('admin');
    });

    it('should reject forged JWT tokens signed with wrong secret', () => {
      const forgedToken = jwt.sign(
        { userId: 'attacker', role: 'admin', type: 'access' },
        'wrong-secret-key-123456789012345',
        {
          algorithm: 'HS256',
          issuer: 'financialcalcpro',
          audience: 'financialcalcpro-users',
        },
      );

      const verified = verifyTestToken(forgedToken);
      expect(verified).toBeNull();
    });

    it('should reject forged unverified tokens with forged user_metadata claims', () => {
      // Attacker craft: header.payload.signature
      const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
      const payload = Buffer.from(
        JSON.stringify({
          sub: 'forged-attacker-id',
          email: 'attacker@evil.com',
          user_metadata: { role: 'admin', isAdmin: true },
          app_metadata: { provider: 'email' },
        }),
      ).toString('base64url');
      const forgedNoneToken = `${header}.${payload}.unsigned`;

      const verified = verifyTestToken(forgedNoneToken);
      expect(verified).toBeNull();
    });

    it('should distinguish user role from admin role to prevent privilege escalation', () => {
      const normalUserToken = createSignedToken('user-456', 'user');
      const verified = verifyTestToken(normalUserToken);

      expect(verified).not.toBeNull();
      expect(verified?.role).toBe('user');
      expect(verified?.role === 'admin').toBe(false);
    });
  });

  describe('OWASP A10:2021 — Server-Side Request Forgery (SSRF) Protection', () => {
    function validateResmiGazeteUrl(inputUrl: string): { safe: boolean; reason?: string } {
      if (!inputUrl) return { safe: false, reason: 'URL required' };
      let parsed: URL;
      try {
        parsed = new URL(inputUrl);
      } catch {
        return { safe: false, reason: 'Invalid URL format' };
      }
      if (parsed.protocol !== 'https:') {
        return { safe: false, reason: 'HTTPS required' };
      }
      const host = parsed.hostname.toLowerCase();
      const validHostnames = ['resmigazete.gov.tr', 'www.resmigazete.gov.tr'];
      if (!validHostnames.includes(host) && !host.endsWith('.resmigazete.gov.tr')) {
        return { safe: false, reason: 'Domain not allowed' };
      }
      return { safe: true };
    }

    it('should allow legitimate official Resmi Gazete URLs', () => {
      const validUrl1 = 'https://www.resmigazete.gov.tr/eskiler/2026/03/20260315-1.htm';
      const validUrl2 = 'https://resmigazete.gov.tr/eskiler/2026/01/20260101.pdf';

      expect(validateResmiGazeteUrl(validUrl1).safe).toBe(true);
      expect(validateResmiGazeteUrl(validUrl2).safe).toBe(true);
    });

    it('should block SSRF attempts targeting cloud metadata IP (169.254.169.254)', () => {
      const ssrfUrl = 'http://169.254.169.254/latest/meta-data/';
      const result = validateResmiGazeteUrl(ssrfUrl);

      expect(result.safe).toBe(false);
    });

    it('should block SSRF attempts targeting localhost and internal loopback', () => {
      const localhostUrl = 'http://localhost:5555/api/admin/users';
      const loopbackUrl = 'http://127.0.0.1:3000/api/settings';

      expect(validateResmiGazeteUrl(localhostUrl).safe).toBe(false);
      expect(validateResmiGazeteUrl(loopbackUrl).safe).toBe(false);
    });

    it('should block SSRF attempts with arbitrary third-party domains', () => {
      const thirdPartyUrl = 'https://attacker.controlled.domain.com/evil.html';
      const result = validateResmiGazeteUrl(thirdPartyUrl);

      expect(result.safe).toBe(false);
      expect(result.reason).toBe('Domain not allowed');
    });

    it('should block non-HTTPS schemes (e.g. file://, ftp://, gopher://)', () => {
      expect(validateResmiGazeteUrl('file:///etc/passwd').safe).toBe(false);
      expect(validateResmiGazeteUrl('ftp://resmigazete.gov.tr/test').safe).toBe(false);
      expect(validateResmiGazeteUrl('http://resmigazete.gov.tr/test').safe).toBe(false);
    });
  });

  describe('OWASP A01 & A04:2021 — Public API Key Enforcement', () => {
    function verifyApiKey(
      providedKey: string | undefined,
      envKey: string | null,
      activeDbKeys: string[],
      nodeEnv: string,
    ): boolean {
      if (envKey && providedKey === envKey) return true;
      if (activeDbKeys.includes(providedKey || '')) return true;

      // Allow dev bypass ONLY if in development AND no keys exist anywhere
      if (nodeEnv !== 'production' && !providedKey && !envKey && activeDbKeys.length === 0) {
        return true;
      }
      return false;
    }

    it('should require a valid API key in production even if env key is not set', () => {
      const activeDbKeys = ['valid-db-api-key'];
      const passedWithoutKey = verifyApiKey(undefined, null, activeDbKeys, 'production');

      expect(passedWithoutKey).toBe(false);
    });

    it('should reject empty or missing API keys in production even if DB has no keys', () => {
      const passedWithoutKey = verifyApiKey(undefined, null, [], 'production');

      expect(passedWithoutKey).toBe(false);
    });

    it('should accept matching database API key', () => {
      const activeDbKeys = ['key-alpha-12345'];
      const passed = verifyApiKey('key-alpha-12345', null, activeDbKeys, 'production');

      expect(passed).toBe(true);
    });

    it('should accept matching environment API key', () => {
      const passed = verifyApiKey('my-env-secret-key', 'my-env-secret-key', [], 'production');

      expect(passed).toBe(true);
    });
  });

  describe('Input Validation & Injection Prevention (TCMB, PostgREST, Formula)', () => {
    it('should sanitize PostgREST filter characters in category slug queries', () => {
      const rawInput = 'category-123,id.eq.injected';
      const sanitized = rawInput.replace(/[,().\\]/g, '');

      expect(sanitized).toBe('category-123ideqinjected');
      expect(sanitized.includes(',')).toBe(false);
      expect(sanitized.includes('.')).toBe(false);
    });

    it('should reject invalid series names in TCMB EVDS proxy to prevent parameter injection', () => {
      const seriesRegex = /^[A-Za-z0-9_.-]+$/;

      expect(seriesRegex.test('TP.DK.USD.A')).toBe(true);
      expect(seriesRegex.test('TP_FA_0001')).toBe(true);
      expect(seriesRegex.test('TP.DK.USD.A&key=EVIL_INJECTED')).toBe(false);
      expect(seriesRegex.test('TP.DK.USD.A\r\nHost: evil.com')).toBe(false);
      expect(seriesRegex.test('TP.DK.USD.A; DROP TABLE')).toBe(false);
    });

    it('should validate Resmi Gazete date route parameters', () => {
      const yearRegex = /^\d{4}$/;
      const monthRegex = /^(0?[1-9]|1[0-2])$/;
      const dayRegex = /^(0?[1-9]|[12]\d|3[01])$/;

      expect(yearRegex.test('2026')).toBe(true);
      expect(yearRegex.test('26')).toBe(false);
      expect(yearRegex.test('../../etc')).toBe(false);

      expect(monthRegex.test('05')).toBe(true);
      expect(monthRegex.test('13')).toBe(false);

      expect(dayRegex.test('31')).toBe(true);
      expect(dayRegex.test('32')).toBe(false);
    });

    it('should safely escape regex metacharacters in formula field substitution', () => {
      const formula = '({field.with.dots} + {normal}) * 2';
      const fields = {
        'field.with.dots': 100,
        normal: 50,
      };

      let exprStr = formula;
      Object.entries(fields).forEach(([field, value]) => {
        const safeField = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        exprStr = exprStr.replace(new RegExp(`\\{${safeField}\\}`, 'g'), String(value));
      });

      expect(exprStr).toBe('(100 + 50) * 2');
    });
  });

  describe('OWASP A05:2021 — Sensitive Information Exposure Prevention', () => {
    function formatErrorResponse(err: Error, isProduction: boolean): Record<string, unknown> {
      return {
        error: 'Internal server error',
        ...(!isProduction ? { message: err.message, details: err.stack } : {}),
      };
    }

    it('should NOT leak error stacks or internal error details in production', () => {
      const testError = new Error(
        'Database connection failed at postgresql://user:pass@internal-db:5432',
      );
      const response = formatErrorResponse(testError, true);

      expect(response.error).toBe('Internal server error');
      expect((response as any).details).toBeUndefined();
      expect((response as any).message).toBeUndefined();
    });

    it('should include diagnostic error message and stack in development mode only', () => {
      const testError = new Error('Syntax error in dev');
      const response = formatErrorResponse(testError, false);

      expect(response.error).toBe('Internal server error');
      expect((response as any).message).toBe('Syntax error in dev');
      expect((response as any).details).toBeDefined();
    });
  });
});
