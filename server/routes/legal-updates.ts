import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';
import { getSupabase, runWithServiceRole } from '../database.js';
import { requireAuth, requireRole } from '../lib/authMiddleware.js';
import { logActivity } from '../lib/activityLogger.js';
import { insertLegalUpdateSchema, updateLegalUpdateSchema, type LegalUpdate } from '@shared/schema';

/**
 * Feature #8 — Otomatik Yasal Güncelleme Bildirimi (DB tabanlı).
 *
 * Vercel serverless'ta kalıcılık için kayıtlar Supabase `legal_updates`
 * tablosunda tutulur (bellek içi saklama yok). DB erişilemezse boş liste dönülür.
 *
 * Public: GET /api/legal-updates/latest, GET /api/legal-updates/:id
 * Admin:  GET/POST /api/admin/legal-updates, PUT/DELETE /api/admin/legal-updates/:id
 */

const CACHE_KEY_LATEST = 'legal-updates:latest';

interface LegalUpdateRow {
  id: string;
  title: string;
  description: string;
  category: string;
  effective_date: string | null;
  url: string | null;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

function mapRow(row: LegalUpdateRow): LegalUpdate {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    effectiveDate: row.effective_date ?? '',
    url: row.url,
    isActive: row.is_active,
    createdAt: row.created_at ?? '',
    updatedAt: row.updated_at,
  };
}

async function fetchActiveUpdates(): Promise<LegalUpdate[]> {
  const { data, error } = await runWithServiceRole(() => getSupabase())
    .from('legal_updates')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    logger.error(`Failed to fetch legal updates: ${error.message}`);
    return [];
  }
  return ((data as LegalUpdateRow[]) || []).map(mapRow);
}

export function registerLegalUpdateRoutes(app: Express): void {
  // --- Public: en son güncellemeler ---------------------------------------------
  app.get(
    '/api/legal-updates/latest',
    asyncHandler(async (req: Request, res: Response) => {
      const limit = Math.min(10, Math.max(1, parseInt(req.query.limit as string) || 5));
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;

      const cacheKey = `${CACHE_KEY_LATEST}:${category || 'all'}`;
      const cached = apiCache.get(cacheKey);
      let list: LegalUpdate[];
      if (cached) {
        list = cached as LegalUpdate[];
      } else {
        list = await fetchActiveUpdates();
        apiCache.set(cacheKey, list);
      }

      const filtered = category ? list.filter((u) => u.category === category) : list;
      res.json({ data: filtered.slice(0, limit) });
    }),
  );

  // --- Public: tek güncelleme detayı --------------------------------------------
  app.get(
    '/api/legal-updates/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .select('*')
        .eq('id', req.params.id)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        res.status(404).json({ error: 'Güncelleme bulunamadı.' });
        return;
      }
      res.json(mapRow(data as LegalUpdateRow));
    }),
  );

  // --- Admin: tüm kayıtlar (inaktif dahil) --------------------------------------
  app.get(
    '/api/admin/legal-updates',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        logger.error(`Failed to list legal updates (admin): ${error.message}`);
        res.status(500).json({ error: 'Yasal güncellemeler alınamadı' });
        return;
      }
      res.json({ updates: ((data as LegalUpdateRow[]) || []).map(mapRow) });
    }),
  );

  // --- Admin: oluştur ------------------------------------------------------------
  app.post(
    '/api/admin/legal-updates',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = insertLegalUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const u = parsed.data;
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .insert({
          title: u.title,
          description: u.description,
          category: u.category,
          effective_date: u.effectiveDate,
          url: u.url || null,
          is_active: u.isActive ?? true,
        })
        .select('*')
        .single();

      if (error) {
        logger.error(`Failed to create legal update: ${error.message}`);
        res.status(500).json({ error: 'Güncelleme oluşturulamadı' });
        return;
      }

      const created = mapRow(data as LegalUpdateRow);
      apiCache.deleteByPrefix('legal-updates:');
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'create',
        entityType: 'legal_update',
        entityId: created.id,
        entityName: created.title,
        req,
      });
      res.status(201).json({ update: created });
    }),
  );

  // --- Admin: güncelle ------------------------------------------------------------
  app.put(
    '/api/admin/legal-updates/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = updateLegalUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const u = parsed.data;
      const patch: Record<string, unknown> = {};
      if (u.title !== undefined) patch.title = u.title;
      if (u.description !== undefined) patch.description = u.description;
      if (u.category !== undefined) patch.category = u.category;
      if (u.effectiveDate !== undefined) patch.effective_date = u.effectiveDate;
      if (u.url !== undefined) patch.url = u.url;
      if (u.isActive !== undefined) patch.is_active = u.isActive;

      if (Object.keys(patch).length === 0) {
        res.status(400).json({ error: 'Güncellenecek alan yok' });
        return;
      }

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .update(patch)
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error) {
        logger.error(`Failed to update legal update: ${error.message}`);
        res.status(500).json({ error: 'Güncelleme kaydedilemedi' });
        return;
      }

      const updated = mapRow(data as LegalUpdateRow);
      apiCache.deleteByPrefix('legal-updates:');
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'update',
        entityType: 'legal_update',
        entityId: updated.id,
        entityName: updated.title,
        req,
      });
      res.json({ update: updated });
    }),
  );

  // --- Admin: sil ------------------------------------------------------------------
  app.delete(
    '/api/admin/legal-updates/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const { data: existing } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .select('id, title')
        .eq('id', req.params.id)
        .single();

      if (!existing) {
        res.status(404).json({ error: 'Güncelleme bulunamadı' });
        return;
      }

      const { error } = await runWithServiceRole(() => getSupabase())
        .from('legal_updates')
        .delete()
        .eq('id', req.params.id);

      if (error) {
        logger.error(`Failed to delete legal update: ${error.message}`);
        res.status(500).json({ error: 'Güncelleme silinemedi' });
        return;
      }

      apiCache.deleteByPrefix('legal-updates:');
      logActivity({
        userId: (req as any).user?.userId ?? null,
        action: 'delete',
        entityType: 'legal_update',
        entityId: req.params.id,
        entityName: (existing as any).title ?? null,
        req,
      });
      res.json({ ok: true });
    }),
  );

  logger.info('Legal update routes registered (DB-backed)');
}
