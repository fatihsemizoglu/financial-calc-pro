import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { logger } from '../lib/logger.js';
import { asyncHandler, NotFoundError } from '../lib/error-handler';
import { verifyApiKeyAgainstDb, hasActiveDbKeys } from '../lib/api-keys.js';
import { evaluateFormulas, parseFormula } from '@shared/formulaEngine';

/**
 * Feature #11 — Kamuya Açık API.
 *
 * X-API-Key header'ı ile kimlik doğrulanan, herkese açık hesaplama uç noktaları.
 * Doğrulama sırası: (1) PUBLIC_API_KEY environment değişkeni (hızlı yol),
 * (2) DB'deki aktif anahtarlar (api_keys, hash bazlı).
 * Hiçbir anahtar tanımlı değilse geliştirme modunda serbest erişim.
 */

/** API key doğrulama middleware'i. */
function requireApiKey(req: Request, res: Response, next: () => void) {
  const provided = req.header('X-API-Key');
  const envKey = process.env.PUBLIC_API_KEY || null;

  // Ortam değişkeni anahtarı hızlı yol (DB sorgusu olmadan)
  if (envKey && provided === envKey) return next();

  verifyApiKeyAgainstDb(provided || '')
    .then(async ({ valid }) => {
      if (valid) return next();
      // Hiçbir yerde anahtar tanımlı değilse yalnızca geliştirme modunda serbest erişim
      if (process.env.NODE_ENV !== 'production' && !envKey && !(await hasActiveDbKeys()))
        return next();
      res.status(401).json({ error: 'Geçersiz veya eksik API key (X-API-Key header).' });
    })
    .catch((err) => {
      logger.warn(`[Public API] key verification failed: ${err?.message ?? err}`);
      res.status(401).json({ error: 'Geçersiz veya eksik API key (X-API-Key header).' });
    });
}

function toInputStrings(fields: Record<string, unknown>): Record<string, string> {
  const inputs: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    inputs[key] = value == null ? '' : String(value);
  }
  return inputs;
}

export function registerPublicRoutes(app: Express) {
  // Tüm hesaplamaları listele (özet)
  app.get(
    '/api/public/calculations',
    requireApiKey,
    asyncHandler(async (_req, res) => {
      const result = await storage.getCalculationsPaginated(0, 50, {});
      const summary = (result?.data || []).map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.category || null,
        calculationType: c.calculationType,
      }));
      res.json({ data: summary, total: result?.total || 0 });
    }),
  );

  // Tek hesaplama detayı (formül + alanlar dahil)
  app.get(
    '/api/public/calculations/:slug',
    requireApiKey,
    asyncHandler(async (req, res) => {
      const calc = await storage.getCalculationBySlug(req.params.slug);
      if (!calc) throw new NotFoundError('Calculation');
      res.json({
        id: calc.id,
        slug: calc.slug,
        title: calc.title,
        description: calc.description,
        category: calc.category,
        calculationType: calc.calculationType,
        fields: calc.fields,
        formula: calc.formula,
      });
    }),
  );

  // Hesapla — formülü server tarafında değerlendirir
  app.post(
    '/api/public/calculate',
    requireApiKey,
    asyncHandler(async (req, res) => {
      const { slug, fields } = req.body as { slug?: string; fields?: Record<string, string> };
      if (!slug) {
        res.status(400).json({ error: 'slug gereklidir.' });
        return;
      }
      if (!fields || typeof fields !== 'object') {
        res.status(400).json({ error: 'fields (girdi değerleri) gereklidir.' });
        return;
      }
      const calc = await storage.getCalculationBySlug(slug);
      if (!calc) throw new NotFoundError('Calculation');

      const results = evaluateFormulas(parseFormula(calc.formula), toInputStrings(fields));

      logger.info(`[Public API] calculate slug=${slug}`);
      res.json({ slug, fields, results });
    }),
  );
}
