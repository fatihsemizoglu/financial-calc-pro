import { describe, it, expect } from 'vitest';
import { hashApiKey, timingSafeStringEquals } from '../../../shared/security.js';

describe('shared/security', () => {
  it('hashApiKey produces a stable SHA-256 hex digest', () => {
    const h1 = hashApiKey('fcp_abc');
    const h2 = hashApiKey('fcp_abc');
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[a-f0-9]{64}$/);
  });

  it('hashApiKey differs for different inputs', () => {
    expect(hashApiKey('a')).not.toBe(hashApiKey('b'));
  });

  it('timingSafeStringEquals matches identical strings', () => {
    expect(timingSafeStringEquals('fcp_secret', 'fcp_secret')).toBe(true);
  });

  it('timingSafeStringEquals rejects different strings (incl. length diff)', () => {
    expect(timingSafeStringEquals('fcp_secret', 'fcp_secretx')).toBe(false);
    expect(timingSafeStringEquals('', 'x')).toBe(false);
  });
});
