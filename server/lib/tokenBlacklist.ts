/**
 * JWT Token Blacklist
 *
 * Tracks revoked access tokens so that logout invalidates them
 * immediately, even before their short expiry elapses.
 *
 * Uses an in-memory Set with TTL cleanup as a fast first layer, and
 * optionally persists revocations to the `revoked_tokens` Supabase
 * table for multi-instance consistency.
 */
import { getSupabase, runWithServiceRole } from '../database.js';
import { logger } from './logger.js';

interface BlacklistEntry {
  jti: string;
  expiresAt: number; // unix ms
}

const memoryBlacklist = new Map<string, BlacklistEntry>();
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

// Periodic cleanup of expired entries
let cleanupTimer: NodeJS.Timeout | null = null;

function ensureCleanupTimer(): void {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    let removed = 0;
    for (const [jti, entry] of memoryBlacklist) {
      if (entry.expiresAt <= now) {
        memoryBlacklist.delete(jti);
        removed++;
      }
    }
    if (removed > 0) {
      logger.debug(`[TokenBlacklist] Cleaned up ${removed} expired entries`);
    }
  }, CLEANUP_INTERVAL_MS);
  cleanupTimer.unref?.();
}

/**
 * Revoke a token by its JWT ID (jti).
 * The token will be rejected by `isTokenRevoked` until it naturally expires.
 *
 * @param jti The `jti` claim from the JWT.
 * @param expiresAt When the token would have expired (unix ms).
 */
export async function revokeToken(jti: string, expiresAt: number): Promise<void> {
  if (!jti) return;

  // Memory layer
  memoryBlacklist.set(jti, { jti, expiresAt });
  ensureCleanupTimer();

  // Persistence layer (best-effort)
  try {
    await runWithServiceRole(async () => {
      const sb = getSupabase();
      await sb.from('revoked_tokens').upsert({
        jti,
        expires_at: new Date(expiresAt).toISOString(),
        created_at: new Date().toISOString(),
      });
    });
  } catch (err) {
    // Non-fatal: memory blacklist still protects this instance
    logger.warn('[TokenBlacklist] Failed to persist revocation:', (err as Error).message);
  }
}

/**
 * Revoke all active tokens for a user by revoking their jti list.
 * This is a convenience for "logout everywhere" flows.
 */
export async function revokeUserTokens(jtis: string[], expiresAt: number): Promise<void> {
  await Promise.all(jtis.map((jti) => revokeToken(jti, expiresAt)));
}

/**
 * Check whether a token (by jti) has been revoked.
 * Checks the memory layer first, then falls back to the DB.
 */
export async function isTokenRevoked(jti: string): Promise<boolean> {
  if (!jti) return false;

  // Fast path: memory
  const entry = memoryBlacklist.get(jti);
  if (entry) {
    if (entry.expiresAt <= Date.now()) {
      memoryBlacklist.delete(jti);
      return false; // expired naturally → no longer "revoked", just gone
    }
    return true;
  }

  // Slow path: database (for multi-instance)
  try {
    const sb = getSupabase();
    const { data } = await sb
      .from('revoked_tokens')
      .select('jti, expires_at')
      .eq('jti', jti)
      .maybeSingle();

    if (data) {
      const expiresAt = new Date(data.expires_at).getTime();
      if (expiresAt <= Date.now()) {
        // Expired — clean up and treat as not revoked
        await runWithServiceRole(async () => {
          const sbAdmin = getSupabase();
          await sbAdmin.from('revoked_tokens').delete().eq('jti', jti);
        }).catch(() => {});
        return false;
      }
      // Cache in memory for subsequent fast checks
      memoryBlacklist.set(jti, { jti, expiresAt });
      ensureCleanupTimer();
      return true;
    }
  } catch {
    // If DB is unreachable, rely on memory only
  }

  return false;
}

/**
 * Synchronous memory-only check. Use when you cannot await (e.g. in
 * hot paths). For full correctness prefer `isTokenRevoked`.
 */
export function isTokenRevokedSync(jti: string): boolean {
  if (!jti) return false;
  const entry = memoryBlacklist.get(jti);
  if (!entry) return false;
  if (entry.expiresAt <= Date.now()) {
    memoryBlacklist.delete(jti);
    return false;
  }
  return true;
}

/**
 * Clear the in-memory blacklist (for tests).
 */
export function clearBlacklist(): void {
  memoryBlacklist.clear();
  if (cleanupTimer) {
    clearInterval(cleanupTimer);
    cleanupTimer = null;
  }
}
