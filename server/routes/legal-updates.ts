import { type Express } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';

/**
 * Feature #8 — Otomatik Yasal Güncelleme Bildirimi.
 *
 * Yasal parametre güncellemelerini (asgari ücret, vergi oranları vb.) saklar ve
 * istemciye duyurur. Şu an için bellek içi + DB opsiyonel; settings tabanlı.
 */

// Bellek içi yasal güncelleme kayıtları (prod'da DB'ye taşınabilir)
interface LegalUpdate {
  id: string;
  title: string;
  description: string;
  category: string; // 'vergi', 'sgk', 'asgari-ucret', 'diger'
  effectiveDate: string; // ISO
  createdAt: string;
  url?: string;
}

const legalUpdates: LegalUpdate[] = [
  {
    id: 'legal-2026-01',
    title: '2026 Asgari Ücret Güncellemesi',
    description:
      '2026 yılı için brüt asgari ücret 26.005,50 TL olarak belirlenmiştir. Tüm maaş ve vergi hesaplamaları bu değere göre güncellenmiştir.',
    category: 'asgari-ucret',
    effectiveDate: '2026-01-01',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'legal-2026-02',
    title: 'Gelir Vergisi Dilimleri Güncellemesi',
    description:
      '2026 yılı gelir vergisi tarifesinde birinci dilim %15 olarak korunmuştur. Dilim sınırı 158.000 TL olarak güncellenmiştir.',
    category: 'vergi',
    effectiveDate: '2026-01-01',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'legal-2026-03',
    title: 'SGK Prim Oranları — Dışarıdan Sigortalı',
    description:
      'Bağ-kur ve dışarıdan sigortalı prim oranlarında güncelleme yapılmıştır. Lütfen SGK hesaplamalarını yeniden kontrol edin.',
    category: 'sgk',
    effectiveDate: '2026-07-01',
    createdAt: '2026-07-01T00:00:00Z',
  },
];

export function registerLegalUpdateRoutes(app: Express) {
  // En son yasal güncellemeleri getir (önce en yeni)
  app.get(
    '/api/legal-updates/latest',
    asyncHandler(async (req, res) => {
      const limit = Math.min(10, Math.max(1, parseInt(req.query.limit as string) || 5));
      const category = (req.query.category as string) || undefined;

      let filtered = [...legalUpdates].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      if (category) {
        filtered = filtered.filter((u) => u.category === category);
      }
      res.json({ data: filtered.slice(0, limit) });
    }),
  );

  // Tek güncelleme detayı
  app.get(
    '/api/legal-updates/:id',
    asyncHandler(async (req, res) => {
      const update = legalUpdates.find((u) => u.id === req.params.id);
      if (!update) {
        res.status(404).json({ error: 'Güncelleme bulunamadı.' });
        return;
      }
      res.json(update);
    }),
  );

  logger.info('Legal update routes registered');
}
