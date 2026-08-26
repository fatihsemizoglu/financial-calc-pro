import crypto from 'crypto';
import { getSupabase, runWithServiceRole } from '../database.js';
import { apiCache } from './cache-manager.js';
import { logger } from './logger.js';

/**
 * Kamuya Açık API anahtar yardımcıları (Feature #9 genişletmesi).
 *
 * Anahtarın düz hali yalnızca oluşturulma anında gösterilir; DB'de sadece
 * SHA-256 hash'i saklanır. Doğrulamada aktif hash kümesi 60 sn process içi
 * cache'de tutulur (serverless'ta her istekte DB sorgusu maliyetini önler).
 */

const ACTIVE_HASHES_CACHE_KEY = 'api-keys:active-hashes';
const ACTIVE_HASHES_TTL_MS = 60_000;
const LAST_USED_WRITE_THROTTLE_MS = 60 * 60 * 1000; // 1 saat

export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key, 'utf8').digest('hex');
}

/** fcp_ önekli 48 hex karakterlik anahtar üretir. Düz metin sadece bir kez döner. */
export function generateApiKey(): { key: string; prefix: string } {
  const key = `fcp_${crypto.randomBytes(24).toString('hex')}`;
  return { key, prefix: key.slice(0, 12) };
}

interface ActiveKeyRecord {
  id: string;
  key_hash: string;
  last_used_at: string | null;
}

async function loadActiveKeys(): Promise<ActiveKeyRecord[]> {
  const cached = apiCache.get(ACTIVE_HASHES_CACHE_KEY);
  if (cached) return cached as ActiveKeyRecord[];

  const { data, error } = await runWithServiceRole(() => getSupabase())
    .from('api_keys')
    .select('id, key_hash, last_used_at')
    .eq('is_active', true)
    .limit(100);

  if (error) {
    logger.error(`Failed to load api keys: ${error.message}`);
    return [];
  }

  const rows = (data as ActiveKeyRecord[]) || [];
  apiCache.setWithTTL(ACTIVE_HASHES_CACHE_KEY, rows, ACTIVE_HASHES_TTL_MS);
  return rows;
}

export interface ApiKeyVerification {
  valid: boolean;
  keyId?: string;
}

/** Anahtarı DB'deki aktif anahtarlarla karşılaştırır (hash bazlı). */
export async function verifyApiKeyAgainstDb(plainKey: string): Promise<ApiKeyVerification> {
  if (!plainKey) return { valid: false };
  const hash = hashApiKey(plainKey);
  const keys = await loadActiveKeys();
  const match = keys.find((k) => k.key_hash === hash);
  if (!match) return { valid: false };

  // last_used_at güncellemesi: saatte en fazla bir kez yazılır
  const lastUsed = match.last_used_at ? new Date(match.last_used_at).getTime() : 0;
  if (Date.now() - lastUsed > LAST_USED_WRITE_THROTTLE_MS) {
    void (async () => {
      try {
        const { error } = await runWithServiceRole(() => getSupabase())
          .from('api_keys')
          .update({ last_used_at: new Date().toISOString() })
          .eq('id', match.id);
        if (error) logger.warn(`api key last_used_at update failed: ${error.message}`);
      } catch {
        // güncelleme başarısız olsa da doğrulama başarılı kalır
      }
    })();
  }

  return { valid: true, keyId: match.id };
}

/** Admin anahtar CRUD'u sonrası hash cache'ini geçersiz kılar. */
export function invalidateApiKeyCache(): void {
  apiCache.delete(ACTIVE_HASHES_CACHE_KEY);
}

/** DB'de hiç aktif anahtar var mı? (dev modunda serbest erişim kararı için) */
export async function hasActiveDbKeys(): Promise<boolean> {
  const keys = await loadActiveKeys();
  return keys.length > 0;
}
