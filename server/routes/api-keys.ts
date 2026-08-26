import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';
import { getSupabase, runWithServiceRole } from '../database.js';
import { requireAuth, requireRole } from '../lib/authMiddleware.js';
import { logActivity } from '../lib/activityLogger.js';
import { generateApiKey, hashApiKey, invalidateApiKeyCache } from '../lib/api-keys.js';
import { insertApiKeySchema, updateApiKeySchema, type ApiKey } from '@shared/schema';

/**
 * Admin — API Anahtar Yönetimi (Feature #9 genişletmesi).
 *
 * Kamuya Açık API için anahtar üretme/yönetme. Düz anahtar yalnızca oluşturma
 * yanıtında bir kez döner; kalıcı olarak sadece SHA-256 hash'i saklanır.
 * Vercel + local/Docker: her iki ortamda da Supabase `api_keys` tablosu kullanılır.
 */

interface ApiKeyRow {
  id: string;
  name: string;
  key_prefix: string;
  is_active: boolean;
  last_used_at: string | null;
  notes: string | null;
  created_at: string | null;
}

function mapRow(row: ApiKeyRow): ApiKey {
  return {
    id: row.id,
    name: row.name,
    keyPrefix: row.key_prefix,
    isActive: row.is_active,
    lastUsedAt: row.last_used_at,
    notes: row.notes,
    createdAt: row.created_at ?? '',
  };
}

export function registerApiKeyRoutes(app: Express): void {
  // Listen (hash dönülmez)
  app.get(
    '/api/admin/api-keys',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('api_keys')
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        logger.error(`Failed to list api keys: ${error.message}`);
        res.status(500).json({ error: 'API anahtarları alınamadı' });
        return;
      }
      res.json({ keys: ((data as ApiKeyRow[]) || []).map(mapRow) });
    }),
  );

  // Oluştur — düz anahtar yalnızca bu yanıtta döner
  app.post(
    '/api/admin/api-keys',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = insertApiKeySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const { key, prefix } = generateApiKey();
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('api_keys')
        .insert({
          name: parsed.data.name,
          key_prefix: prefix,
          key_hash: hashApiKey(key),
          notes: parsed.data.notes || null,
          is_active: true,
        })
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .single();

      if (error) {
        logger.error(`Failed to create api key: ${error.message}`);
        res.status(500).json({ error: 'API anahtarı oluşturulamadı' });
        return;
      }

      const created = mapRow(data as ApiKeyRow);
      invalidateApiKeyCache();
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'create',
        entityType: 'api_key',
        entityId: created.id,
        entityName: created.name,
        req,
      });
      res.status(201).json({ key, apiKey: created });
    }),
  );

  // Güncelle (ad, aktiflik, not)
  app.put(
    '/api/admin/api-keys/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = updateApiKeySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const patch: Record<string, unknown> = {};
      if (parsed.data.name !== undefined) patch.name = parsed.data.name;
      if (parsed.data.isActive !== undefined) patch.is_active = parsed.data.isActive;
      if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;

      if (Object.keys(patch).length === 0) {
        res.status(400).json({ error: 'Güncellenecek alan yok' });
        return;
      }

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('api_keys')
        .update(patch)
        .eq('id', req.params.id)
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .single();

      if (error) {
        logger.error(`Failed to update api key: ${error.message}`);
        res.status(500).json({ error: 'API anahtarı güncellenemedi' });
        return;
      }

      const updated = mapRow(data as ApiKeyRow);
      invalidateApiKeyCache();
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'update',
        entityType: 'api_key',
        entityId: updated.id,
        entityName: updated.name,
        req,
      });
      res.json({ apiKey: updated });
    }),
  );

  // Sil
  app.delete(
    '/api/admin/api-keys/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const { data: existing } = await runWithServiceRole(() => getSupabase())
        .from('api_keys')
        .select('id, name')
        .eq('id', req.params.id)
        .single();

      if (!existing) {
        res.status(404).json({ error: 'API anahtarı bulunamadı' });
        return;
      }

      const { error } = await runWithServiceRole(() => getSupabase())
        .from('api_keys')
        .delete()
        .eq('id', req.params.id);

      if (error) {
        logger.error(`Failed to delete api key: ${error.message}`);
        res.status(500).json({ error: 'API anahtarı silinemedi' });
        return;
      }

      invalidateApiKeyCache();
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'delete',
        entityType: 'api_key',
        entityId: req.params.id,
        entityName: (existing as any).name ?? null,
        req,
      });
      res.json({ ok: true });
    }),
  );

  logger.info('API key admin routes registered');
}
