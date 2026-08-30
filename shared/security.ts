/**
 * Shared security helpers — used by BOTH backends (Express `server/` and
 * Vercel `api/index.ts`). Keep this module dependency-free (node built-ins
 * only) so it can be imported from either side without pulling in the other
 * backend's runtime (storage, dotenv, winston, etc.).
 */
import crypto from 'crypto';

/** SHA-256 hex digest of an API key (DB stores only the hash). */
export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key, 'utf8').digest('hex');
}

/**
 * Constant-time comparison of two strings (e.g. provided vs expected API key).
 * Compares SHA-256 digests so differing lengths don't throw and no timing
 * leak occurs on the raw values.
 */
export function timingSafeStringEquals(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a, 'utf8').digest();
  const db = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(da, db);
}
