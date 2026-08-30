import { type Express, type Request, type Response } from 'express';
import { z } from 'zod';
import { requireAuth } from '../lib/authMiddleware';
import { asyncHandler } from '../lib/error-handler';
import { getSupabase, runWithServiceRole } from '../database.js';
import { logger } from '../lib/logger.js';

/**
 * Kullanıcı verisi — favoriler + hesap geçmişi.
 * Tüm uçlar requireAuth gerektirir; satırlar user_id ile filtrelenir.
 * (Migration: 016_user_favorites_history.sql)
 */

const favoriteToggleSchema = z.object({
  calculationId: z.string().uuid(),
});

const historyInsertSchema = z.object({
  calculationId: z.string().uuid(),
  inputs: z.record(z.string().or(z.number())).optional(),
  results: z.record(z.string().or(z.number())).optional(),
});

function getUserId(req: Request): string | undefined {
  return (req as unknown as { user?: { userId?: string } }).user?.userId;
}

function mapFavorite(row: Record<string, any>) {
  const calc = row.calculations || {};
  return {
    id: row.id,
    calculationId: row.calculation_id,
    createdAt: row.created_at,
    calculation: {
      id: calc.id,
      title: calc.title,
      slug: calc.slug,
      description: calc.description,
      imageUrl: calc.image_url,
    },
  };
}

function mapHistory(row: Record<string, any>) {
  const calc = row.calculations || {};
  return {
    id: row.id,
    calculationId: row.calculation_id,
    inputs: row.inputs,
    results: row.results,
    createdAt: row.created_at,
    calculation: { id: calc.id, title: calc.title, slug: calc.slug },
  };
}

export function registerUserDataRoutes(app: Express) {
  // GET /api/user/favorites — kullanıcının favorileri (hesaplama detayı ile)
  app.get(
    '/api/user/favorites',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('user_favorites')
        .select(
          'id, created_at, calculation_id, calculations(id, title, slug, description, image_url)',
        )
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        logger.error('[UserData] favorites list error:', error.message);
        return res.status(500).json({ error: 'Favoriler alınamadı' });
      }
      return res.json({ favorites: (data || []).map(mapFavorite) });
    }),
  );

  // POST /api/user/favorites/toggle — favori ekle/kaldır
  app.post(
    '/api/user/favorites/toggle',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const parsed = favoriteToggleSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'calculationId gereklidir' });

      const sb = runWithServiceRole(() => getSupabase());
      const { data: existing } = await sb
        .from('user_favorites')
        .select('id')
        .eq('user_id', uid)
        .eq('calculation_id', parsed.data.calculationId)
        .maybeSingle();

      if (existing) {
        const { error } = await sb.from('user_favorites').delete().eq('id', existing.id);
        if (error) {
          logger.error('[UserData] favorite remove error:', error.message);
          return res.status(500).json({ error: 'Favori kaldırılamadı' });
        }
        return res.json({ favorited: false });
      }

      const { data, error } = await sb
        .from('user_favorites')
        .insert({ user_id: uid, calculation_id: parsed.data.calculationId })
        .select('id')
        .single();
      if (error) {
        logger.error('[UserData] favorite add error:', error.message);
        return res.status(500).json({ error: 'Favori eklenemedi' });
      }
      return res.json({ favorited: true, id: data?.id });
    }),
  );

  // GET /api/user/history — son hesaplamalar
  app.get(
    '/api/user/history',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10) || 20, 50);
      const calculationId = req.query.calculationId as string | undefined;

      let query = runWithServiceRole(() => getSupabase())
        .from('calculation_history')
        .select('id, created_at, calculation_id, inputs, results, calculations(id, title, slug)')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (calculationId) query = query.eq('calculation_id', calculationId);

      const { data, error } = await query;
      if (error) {
        logger.error('[UserData] history list error:', error.message);
        return res.status(500).json({ error: 'Geçmiş alınamadı' });
      }
      return res.json({ history: (data || []).map(mapHistory) });
    }),
  );

  // POST /api/user/history — hesaplama sonucunu kaydet
  app.post(
    '/api/user/history',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const parsed = historyInsertSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
      }

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('calculation_history')
        .insert({
          user_id: uid,
          calculation_id: parsed.data.calculationId,
          inputs: parsed.data.inputs ?? null,
          results: parsed.data.results ?? null,
        })
        .select('id, created_at')
        .single();

      if (error) {
        logger.error('[UserData] history insert error:', error.message);
        return res.status(500).json({ error: 'Geçmiş kaydedilemedi' });
      }
      return res.json({ id: data?.id, createdAt: data?.created_at });
    }),
  );

  // DELETE /api/user/history/:id — tek kayıt sil
  app.delete(
    '/api/user/history/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const { error } = await runWithServiceRole(() => getSupabase())
        .from('calculation_history')
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', uid);
      if (error) return res.status(500).json({ error: 'Silinemedi' });
      return res.json({ ok: true });
    }),
  );

  // DELETE /api/user/history — tüm geçmişi temizle
  app.delete(
    '/api/user/history',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const uid = getUserId(req);
      if (!uid) return res.status(401).json({ error: 'Unauthorized' });

      const { error } = await runWithServiceRole(() => getSupabase())
        .from('calculation_history')
        .delete()
        .eq('user_id', uid);
      if (error) return res.status(500).json({ error: 'Temizlenemedi' });
      return res.json({ ok: true });
    }),
  );

  logger.info('✅ User data routes registered (/api/user/favorites, /api/user/history)');
}
