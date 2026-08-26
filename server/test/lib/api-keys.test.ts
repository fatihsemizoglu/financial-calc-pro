import { describe, it, expect } from 'vitest';
import { hashApiKey, generateApiKey } from '../../lib/api-keys';

describe('hashApiKey', () => {
  it('sha256 hex üretir (64 karakter)', () => {
    const hash = hashApiKey('fcp_test');
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('aynı anahtar için deterministiktir', () => {
    expect(hashApiKey('fcp_abc')).toBe(hashApiKey('fcp_abc'));
  });

  it('farklı anahtarlar farklı hash üretir', () => {
    expect(hashApiKey('fcp_abc')).not.toBe(hashApiKey('fcp_abd'));
  });
});

describe('generateApiKey', () => {
  it('fcp_ önekli 52 karakterlik anahtar üretir', () => {
    const { key, prefix } = generateApiKey();
    expect(key.startsWith('fcp_')).toBe(true);
    expect(key).toHaveLength(52); // fcp_ + 48 hex
    expect(key.slice(4)).toMatch(/^[0-9a-f]{48}$/);
    expect(prefix).toBe(key.slice(0, 12));
  });

  it('her çağrıda farklı anahtar üretir', () => {
    const a = generateApiKey();
    const b = generateApiKey();
    expect(a.key).not.toBe(b.key);
  });

  it('üretilen anahtarın hash ile doğrulanabilir', () => {
    const { key } = generateApiKey();
    expect(hashApiKey(key)).toBe(hashApiKey(key));
  });
});
