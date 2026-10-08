/**
 * Merkezî ortam değişkeni yükleyicisi (yan etkili modül).
 *
 * Neden ayrı bir modül: ESM'de statik `import` ifadeleri modül gövdesinden ÖNCE
 * değerlendirilir. `dotenv.config()` çağrısını entrypoint gövdesine koymak bu yüzden
 * çok geç kalır — `lib/auth.ts` gibi env okuyan modüller import anında hata verir
 * (`JWT_SECRET is required but was not provided`). Bu dosya entrypoint'lerin İLK
 * import'u olarak yüklenmelidir.
 *
 * Öncelik (Vite ile uyumlu): `.env.local` > `.env`. Daha önce `process.env`'de var olan
 * değerler (shell / Docker / Vercel) her zaman kazanır; dosyalar onları ezmez.
 */
import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { logger } from './logger.js';

/** Desteklenen env dosyaları, düşükten yükseğe öncelik sırasıyla. */
export const ENV_FILES = ['.env', '.env.local'];

export interface EnvLoadResult {
  /** Okunan dosyaların tam yolları. */
  loadedFiles: string[];
  /** Ortama uygulanan değişken adları. */
  appliedKeys: string[];
}

/**
 * Verilen dizinlerdeki env dosyalarını hedef ortama uygular.
 *
 * - `files` düşük → yüksek öncelik sırasındadır; sonraki dosya öncekini ezer.
 * - `target` içinde zaten var olan değerler (shell/Docker/Vercel) korunur.
 *
 * Saf (dosya sistemi dışında yan etkisi olmayan) tutulduğu için birim test edilebilir.
 */
export function applyEnvFiles(
  files: string[],
  dirs: string[],
  target: NodeJS.ProcessEnv = process.env,
): EnvLoadResult {
  const preexisting = new Set(Object.keys(target));
  const loadedFiles: string[] = [];
  const appliedKeys: string[] = [];

  for (const fileName of files) {
    for (const dir of dirs) {
      const filePath = path.resolve(dir, fileName);
      if (!existsSync(filePath)) continue;

      let parsed: Record<string, string>;
      try {
        parsed = dotenv.parse(readFileSync(filePath));
      } catch {
        // Okunamayan/bozuk dosya uygulamayı durdurmaz
        continue;
      }

      for (const [key, value] of Object.entries(parsed)) {
        if (preexisting.has(key)) continue; // shell/OS her zaman kazanır
        target[key] = value;
        appliedKeys.push(key);
      }
      loadedFiles.push(filePath);
    }
  }

  return { loadedFiles, appliedKeys };
}

/** Repo kökü (server/lib → ../..). */
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const { loadedFiles, appliedKeys } = applyEnvFiles(ENV_FILES, [process.cwd(), repoRoot]);

if (loadedFiles.length > 0) {
  logger.debug(`⚙️  Env yüklendi: ${loadedFiles.join(', ')} (${appliedKeys.length} değişken)`);
} else {
  logger.warn('⚠️  .env / .env.local bulunamadı — platform ortam değişkenleri kullanılacak');
}
