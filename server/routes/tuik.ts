import { type Express } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';

/**
 * Feature #12 — TÜİK/Resmi İstatistik Görselleştirme.
 *
 * TÜİK resmi istatistik verilerini sağlar. Şu an için örnek veri seti;
 * ileride TÜİK API'si veya EVDS entegrasyonu ile beslenebilir.
 */

export interface TuikIndicator {
  id: string;
  name: string;
  unit: string;
  category: string;
  yearlyData: { year: number; value: number }[];
}

const indicators: TuikIndicator[] = [
  {
    id: 'tuik-nufus',
    name: 'Türkiye Nüfusu',
    unit: 'kişi',
    category: 'demografi',
    yearlyData: [
      { year: 2020, value: 83596522 },
      { year: 2021, value: 84680493 },
      { year: 2022, value: 85279553 },
      { year: 2023, value: 85372377 },
      { year: 2024, value: 85342241 },
    ],
  },
  {
    id: 'tuik-issizlik',
    name: 'İşsizlik Oranı',
    unit: '%',
    category: 'istihdam',
    yearlyData: [
      { year: 2020, value: 13.2 },
      { year: 2021, value: 12.0 },
      { year: 2022, value: 10.4 },
      { year: 2023, value: 9.4 },
      { year: 2024, value: 8.7 },
    ],
  },
  {
    id: 'tuik-enflasyon-yillik',
    name: 'Yıllık TÜFE',
    unit: '%',
    category: 'fiyatlar',
    yearlyData: [
      { year: 2020, value: 14.6 },
      { year: 2021, value: 36.1 },
      { year: 2022, value: 64.3 },
      { year: 2023, value: 64.8 },
      { year: 2024, value: 44.4 },
    ],
  },
  {
    id: 'tuik-buyume',
    name: 'GSYH Büyüme Hızı',
    unit: '%',
    category: 'ekonomi',
    yearlyData: [
      { year: 2020, value: 1.8 },
      { year: 2021, value: 11.4 },
      { year: 2022, value: 5.5 },
      { year: 2023, value: 4.5 },
      { year: 2024, value: 3.2 },
    ],
  },
  {
    id: 'tuik-dis-ticaret',
    name: 'İhracat',
    unit: 'milyar $',
    category: 'dis-ticaret',
    yearlyData: [
      { year: 2020, value: 169.6 },
      { year: 2021, value: 225.4 },
      { year: 2022, value: 254.2 },
      { year: 2023, value: 255.8 },
      { year: 2024, value: 261.3 },
    ],
  },
];

export function registerTuikRoutes(app: Express) {
  // Tüm göstergeleri listele
  app.get(
    '/api/tuik/indicators',
    asyncHandler(async (req, res) => {
      const category = (req.query.category as string) || undefined;
      const filtered = category ? indicators.filter((i) => i.category === category) : indicators;
      res.json({
        data: filtered.map((i) => ({
          id: i.id,
          name: i.name,
          unit: i.unit,
          category: i.category,
        })),
      });
    }),
  );

  // Tek gösterge detayı + yıllık veri
  app.get(
    '/api/tuik/indicators/:id',
    asyncHandler(async (req, res) => {
      const indicator = indicators.find((i) => i.id === req.params.id);
      if (!indicator) {
        res.status(404).json({ error: 'Gösterge bulunamadı.' });
        return;
      }
      res.json(indicator);
    }),
  );

  // Kategorileri listele
  app.get(
    '/api/tuik/categories',
    asyncHandler(async (_req, res) => {
      const categories = [...new Set(indicators.map((i) => i.category))];
      res.json({ data: categories });
    }),
  );

  logger.info('TÜİK routes registered');
}
