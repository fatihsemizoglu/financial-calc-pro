import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { applyEnvFiles, ENV_FILES } from '../../lib/env';

/**
 * Env yükleyici testleri: öncelik kuralları ve "shell her zaman kazanır" davranışı.
 * Testler geçici dizinler kullanır; repo içindeki gerçek .env dosyalarına dokunmaz.
 */
describe('applyEnvFiles', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'env-test-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('ENV_FILES düşükten yükseğe öncelik sırasında olmalı (.env.local en yüksek)', () => {
    expect(ENV_FILES).toEqual(['.env', '.env.local']);
  });

  it('.env dosyasındaki değerleri ortama uygular', () => {
    writeFileSync(path.join(dir, '.env'), 'FOO=bar\nBAZ=1\n');

    const target: NodeJS.ProcessEnv = {};
    const result = applyEnvFiles(['.env'], [dir], target);

    expect(target.FOO).toBe('bar');
    expect(target.BAZ).toBe('1');
    expect(result.loadedFiles).toHaveLength(1);
    expect([...result.appliedKeys].sort()).toEqual(['BAZ', 'FOO']);
  });

  it('.env.local, .env değerlerini ezer (yüksek öncelik)', () => {
    writeFileSync(path.join(dir, '.env'), 'FOO=base\nONLY_BASE=1\n');
    writeFileSync(path.join(dir, '.env.local'), 'FOO=local\n');

    const target: NodeJS.ProcessEnv = {};
    applyEnvFiles(ENV_FILES, [dir], target);

    expect(target.FOO).toBe('local');
    expect(target.ONLY_BASE).toBe('1');
  });

  it('önceden var olan (shell/Docker/Vercel) değişkenleri ezmez', () => {
    writeFileSync(path.join(dir, '.env.local'), 'JWT_SECRET=from-file\n');

    const target: NodeJS.ProcessEnv = { JWT_SECRET: 'from-shell' };
    applyEnvFiles(ENV_FILES, [dir], target);

    expect(target.JWT_SECRET).toBe('from-shell');
  });

  it('hiç dosya yoksa ortamı değiştirmez', () => {
    const target: NodeJS.ProcessEnv = {};
    const result = applyEnvFiles(ENV_FILES, [dir], target);

    expect(result.loadedFiles).toEqual([]);
    expect(result.appliedKeys).toEqual([]);
    expect(Object.keys(target)).toEqual([]);
  });

  it('birden fazla dizini tarar (cwd + repo kökü gibi)', () => {
    const otherDir = mkdtempSync(path.join(tmpdir(), 'env-test-2-'));
    writeFileSync(path.join(otherDir, '.env.local'), 'FROM_OTHER=yes\n');

    const target: NodeJS.ProcessEnv = {};
    const result = applyEnvFiles(ENV_FILES, [dir, otherDir], target);

    expect(target.FROM_OTHER).toBe('yes');
    expect(result.loadedFiles).toHaveLength(1);

    rmSync(otherDir, { recursive: true, force: true });
  });

  it('yorumları ve tırnakları dotenv kurallarına göre işler', () => {
    writeFileSync(path.join(dir, '.env'), '# yorum satırı\nQUOTED="a b"\nEMPTY=\n');

    const target: NodeJS.ProcessEnv = {};
    applyEnvFiles(['.env'], [dir], target);

    expect(target.QUOTED).toBe('a b');
    expect(target.EMPTY).toBe('');
  });
});
