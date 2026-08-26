import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';
import { getSupabase, runWithServiceRole } from '../database.js';
import { requireRole } from '../lib/authMiddleware.js';
import { insertBankOfferSchema, updateBankOfferSchema, type BankOffer } from '@shared/schema';

/**
 * Bank Offers — gelir modeli (banka oran karşılaştırma + affiliate başvuru).
 *
 * Public:  GET /api/bank-offers?product=ihtiyac   → aktif teklifler (5 dk cache)
 * Admin:   POST /api/admin/bank-offers            → yeni teklif
 *          PUT  /api/admin/bank-offers/:id        → güncelle
 *          DELETE /api/admin/bank-offers/:id      → sil
 */

const CACHE_KEY_ALL = 'bank-offers:all';
// apiCache default TTL is 5 minutes — matches our freshness target.

interface BankOfferRow {
  id: string;
  bank_name: string;
  product_type: string;
  display_name: string | null;
  interest_rate: string | number;
  max_term_months: number | null;
  note: string | null;
  affiliate_url: string | null;
  logo_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string | null;
  updated_at: string | null;
}

function mapRow(row: BankOfferRow): BankOffer {
  return {
    id: row.id,
    bankName: row.bank_name,
    productType: row.product_type,
    displayName: row.display_name,
    interestRate: Number(row.interest_rate),
    maxTermMonths: row.max_term_months ?? null,
    note: row.note,
    affiliateUrl: row.affiliate_url,
    logoUrl: row.logo_url,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at ? new Date(row.created_at) : null,
    updatedAt: row.updated_at ? new Date(row.updated_at) : null,
  };
}

export function registerBankOfferRoutes(app: Express): void {
  // --- Public listing -------------------------------------------------------
  app.get(
    '/api/bank-offers',
    asyncHandler(async (req: Request, res: Response) => {
      const product = typeof req.query.product === 'string' ? req.query.product : '';

      const cacheKey = `${CACHE_KEY_ALL}:${product || 'all'}`;
      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      try {
        let query = runWithServiceRole(() => getSupabase())
          .from('bank_offers')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('interest_rate', { ascending: true });

        if (product) query = query.eq('product_type', product);

        const { data, error } = await query.limit(50);
        if (error) throw new Error(error.message);

        const payload = { offers: (data as BankOfferRow[]).map(mapRow) };
        apiCache.set(cacheKey, payload);
        res.json(payload);
      } catch (err) {
        logger.error('Failed to list bank offers:', err);
        res.status(500).json({ error: 'Banka teklifleri alınamadı' });
      }
    }),
  );

  // --- Admin CRUD -----------------------------------------------------------
  app.get(
    '/api/admin/bank-offers',
    requireRole('admin'),
    asyncHandler(async (_req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('bank_offers')
        .select('*')
        .order('product_type', { ascending: true })
        .order('sort_order', { ascending: true });

      if (error) {
        logger.error('Failed to list bank offers (admin):', error);
        res.status(500).json({ error: 'Teklifler alınamadı' });
        return;
      }

      res.json({ offers: (data as BankOfferRow[]).map(mapRow) });
    }),
  );

  app.post(
    '/api/admin/bank-offers',
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = insertBankOfferSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const b = parsed.data;
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('bank_offers')
        .insert({
          bank_name: b.bankName,
          product_type: b.productType,
          display_name: b.displayName ?? null,
          interest_rate: b.interestRate,
          max_term_months: b.maxTermMonths ?? null,
          note: b.note ?? null,
          affiliate_url: b.affiliateUrl ?? null,
          logo_url: b.logoUrl ?? null,
          is_active: b.isActive ?? true,
          sort_order: b.sortOrder ?? 100,
        })
        .select('*')
        .single();

      if (error) {
        logger.error('Failed to create bank offer:', error);
        res.status(500).json({ error: 'Teklif oluşturulamadı' });
        return;
      }

      apiCache.deleteByPrefix(CACHE_KEY_ALL);
      res.status(201).json({ offer: mapRow(data as BankOfferRow) });
    }),
  );

  app.put(
    '/api/admin/bank-offers/:id',
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = updateBankOfferSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Geçersiz veri', details: parsed.error.flatten() });
        return;
      }

      const b = parsed.data;
      const patch: Record<string, unknown> = {};
      if (b.bankName !== undefined) patch.bank_name = b.bankName;
      if (b.productType !== undefined) patch.product_type = b.productType;
      if (b.displayName !== undefined) patch.display_name = b.displayName;
      if (b.interestRate !== undefined) patch.interest_rate = b.interestRate;
      if (b.maxTermMonths !== undefined) patch.max_term_months = b.maxTermMonths;
      if (b.note !== undefined) patch.note = b.note;
      if (b.affiliateUrl !== undefined) patch.affiliate_url = b.affiliateUrl;
      if (b.logoUrl !== undefined) patch.logo_url = b.logoUrl;
      if (b.isActive !== undefined) patch.is_active = b.isActive;
      if (b.sortOrder !== undefined) patch.sort_order = b.sortOrder;

      if (Object.keys(patch).length === 0) {
        res.status(400).json({ error: 'Güncellenecek alan yok' });
        return;
      }

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('bank_offers')
        .update(patch)
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error) {
        logger.error('Failed to update bank offer:', error);
        res.status(500).json({ error: 'Teklif güncellenemedi' });
        return;
      }

      apiCache.deleteByPrefix(CACHE_KEY_ALL);
      res.json({ offer: mapRow(data as BankOfferRow) });
    }),
  );

  app.delete(
    '/api/admin/bank-offers/:id',
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      const { error } = await runWithServiceRole(() => getSupabase())
        .from('bank_offers')
        .delete()
        .eq('id', req.params.id);

      if (error) {
        logger.error('Failed to delete bank offer:', error);
        res.status(500).json({ error: 'Teklif silinemedi' });
        return;
      }

      apiCache.deleteByPrefix(CACHE_KEY_ALL);
      res.json({ ok: true });
    }),
  );
}
