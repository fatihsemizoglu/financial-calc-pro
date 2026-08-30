import { type Express, type Request, type Response } from 'express';
import { getSupabase, runWithServiceRole } from '../database.js';
import { asyncHandler } from '../lib/error-handler.js';

/**
 * Programmatik SEO landing sayfaları (migration: 018_seo_landing_pages.sql).
 * Public okuma; yönetim script/service-role üzerinden.
 */

export function parseLandingRow(row: Record<string, any>) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    intro: row.intro,
    calculationId: row.calculation_id,
    defaultInputs: row.default_inputs ?? {},
    faq: row.faq ?? null,
    updatedAt: row.updated_at,
  };
}

export function registerSeoLandingRoutes(app: Express) {
  // GET /api/seo-landings — aktif landing listesi (sitemap / internal linking)
  app.get(
    '/api/seo-landings',
    asyncHandler(async (_req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('seo_landing_pages')
        .select('slug, title, meta_description, updated_at')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(500);
      if (error) return res.json({ landings: [] });
      return res.json({
        landings: (data || []).map((row: Record<string, any>) => ({
          slug: row.slug,
          title: row.title,
          metaDescription: row.meta_description,
          updatedAt: row.updated_at,
        })),
      });
    }),
  );

  // GET /api/seo-landings/:slug — tek landing (hesaplama bilgisiyle)
  app.get(
    '/api/seo-landings/:slug',
    asyncHandler(async (req: Request, res: Response) => {
      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('seo_landing_pages')
        .select(
          '*, calculations!inner(id, slug, title, fields, formula, calculation_type, is_active)',
        )
        .eq('slug', req.params.slug)
        .eq('is_active', true)
        .single();
      if (error || !data) return res.status(404).json({ error: 'Landing sayfası bulunamadı' });
      const calc = (data as Record<string, any>).calculations || {};
      const landing = parseLandingRow({ ...data, calculations: undefined });
      return res.json({
        landing: {
          ...landing,
          calculation: {
            id: calc.id,
            slug: calc.slug,
            title: calc.title,
            fields: calc.fields,
            formula: calc.formula,
            calculationType: calc.calculation_type,
          },
        },
      });
    }),
  );

  console.log('✅ SEO landing routes registered (/api/seo-landings)');
}
