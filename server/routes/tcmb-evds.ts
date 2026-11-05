import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';

const EVDS_BASE_URL = 'https://evds2.tcmb.gov.tr/service/evds';
const CACHE_PREFIX = 'tcmb-evds:';

function getApiKey(): string {
  const key = process.env.TCMB_EVDS_API_KEY;
  if (!key) {
    throw new Error('TCMB_EVDS_API_KEY environment variable is not set');
  }
  return key;
}

function parseEvdsDate(evdsDate: string): string {
  const parts = evdsDate.split('-');
  if (parts.length === 3 && parts[0] && parts[0].length === 4 && parts[2]) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  if (parts.length === 3 && parts[2] && parts[2].length === 4) {
    return evdsDate;
  }
  return evdsDate;
}

function parseNumericValue(val: string | null | undefined): number | null {
  if (val === null || val === undefined || val === '') return null;
  const cleaned = String(val).replace(/\./g, '').replace(',', '.').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

export function registerTcmbEvdsRoutes(app: Express): void {
  app.get(
    '/api/tcmb-evds/series',
    asyncHandler(async (_req: Request, res: Response) => {
      const cacheKey = `${CACHE_PREFIX}series`;
      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      try {
        const apiKey = getApiKey();
        const response = await fetch(`${EVDS_BASE_URL}/serieList/${apiKey}`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
          throw new Error(`EVDS API error: ${response.status}`);
        }

        const data = await response.json();
        apiCache.set(cacheKey, data);
        res.json(data);
      } catch (error: any) {
        logger.error('EVDS series list fetch failed:', { error: error.message });
        res.status(502).json({ error: 'EVDS seri listesi alınamadı', message: error.message });
      }
    }),
  );

  app.get(
    '/api/tcmb-evds/data',
    asyncHandler(async (req: Request, res: Response) => {
      const seriesParam = (req.query.series as string) || '';
      const startDateParam = (req.query.startDate as string) || '';
      const endDateParam = (req.query.endDate as string) || '';
      const freq = (req.query.frequency as string) || '';

      if (!seriesParam || !/^[A-Za-z0-9_.-]+$/.test(seriesParam)) {
        res.status(400).json({ error: 'Geçersiz veya eksik seri parametresi' });
        return;
      }
      const dateRegex = /^(\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})?$/;
      if (!dateRegex.test(startDateParam) || !dateRegex.test(endDateParam)) {
        res.status(400).json({ error: 'Geçersiz tarih parametresi' });
        return;
      }
      if (freq && !/^\d{1,2}$/.test(freq)) {
        res.status(400).json({ error: 'Geçersiz frekans parametresi' });
        return;
      }

      const cacheKey = `${CACHE_PREFIX}data:${seriesParam}:${startDateParam}:${endDateParam}:${freq}`;
      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      try {
        const apiKey = getApiKey();

        let url = `${EVDS_BASE_URL}/series=${seriesParam}&type=json&key=${apiKey}`;
        if (startDateParam) url += `&startDate=${startDateParam}`;
        if (endDateParam) url += `&endDate=${endDateParam}`;
        if (freq) url += `&frequency=${freq}`;

        const response = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000),
        });

        if (!response.ok) {
          throw new Error(`EVDS API error: ${response.status}`);
        }

        const rawData = await response.json();

        const transformed = {
          series:
            rawData.series?.items?.map((item: any) => {
              const seriesId = item.serieId || seriesParam;
              const values: Array<{ date: string; value: number | null }> = [];
              if (item.dataTable) {
                for (const key of Object.keys(item.dataTable)) {
                  if (key !== 'UNIXTIME') {
                    const date = parseEvdsDate(key);
                    const value = parseNumericValue(item.dataTable[key]);
                    values.push({ date, value });
                  }
                }
              }
              values.sort((a: any, b: any) => a.date.localeCompare(b.date));

              return {
                serieId: seriesId,
                serieName: item.serieName || seriesId,
                data: values,
              };
            }) || [],
          startDate: startDateParam,
          endDate: endDateParam,
        };

        apiCache.set(cacheKey, transformed);
        res.json(transformed);
      } catch (error: any) {
        logger.error('EVDS data fetch failed:', { series: seriesParam, error: error.message });
        res.status(502).json({ error: 'EVDS verisi alınamadı', message: error.message });
      }
    }),
  );

  app.get(
    '/api/tcmb-evds/series-info',
    asyncHandler(async (_req: Request, res: Response) => {
      res.json({
        knownSeries: [
          {
            id: 'TP.FE.OK0A01',
            name: 'TÜFE (2003=100)',
            topic: 'Enflasyon',
            frequency: 'Aylık',
            unit: 'Endeks',
          },
          {
            id: 'TP.FE.OK0B01',
            name: 'Yİ-ÜFE (2003=100)',
            topic: 'Enflasyon',
            frequency: 'Aylık',
            unit: 'Endeks',
          },
          {
            id: 'TP.FA.0001',
            name: 'Politika Faizi (Haftalık Repo)',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.FA.0002',
            name: 'Ağırlıklı Ortalama Fonlama Faizi',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.FA.0010',
            name: 'Mevduat Faizi (1 Aya Kadar)',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.FA.0011',
            name: 'Mevduat Faizi (3 Aya Kadar)',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.FA.0012',
            name: 'Mevduat Faizi (6 Aya Kadar)',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.FA.0013',
            name: 'Mevduat Faizi (1 Yıla Kadar)',
            topic: 'Faiz',
            frequency: 'Günlük',
            unit: 'Yüzde',
          },
          {
            id: 'TP.MK.0001',
            name: 'M1 Para Arzı',
            topic: 'Para Arzı',
            frequency: 'Aylık',
            unit: 'Bin TL',
          },
          {
            id: 'TP.MK.0002',
            name: 'M2 Para Arzı',
            topic: 'Para Arzı',
            frequency: 'Aylık',
            unit: 'Bin TL',
          },
          {
            id: 'TP.MK.0003',
            name: 'M3 Para Arzı',
            topic: 'Para Arzı',
            frequency: 'Aylık',
            unit: 'Bin TL',
          },
          {
            id: 'TP.DO.0001',
            name: 'USD/TRY',
            topic: 'Döviz Kuru',
            frequency: 'Günlük',
            unit: 'TL',
          },
          {
            id: 'TP.DO.0002',
            name: 'EUR/TRY',
            topic: 'Döviz Kuru',
            frequency: 'Günlük',
            unit: 'TL',
          },
          {
            id: 'TP.OD.0001',
            name: 'TCMB Toplam Rezervler',
            topic: 'Rezervler',
            frequency: 'Günlük',
            unit: 'Milyon USD',
          },
          {
            id: 'TP.OD.0002',
            name: 'Altın Rezervleri',
            topic: 'Rezervler',
            frequency: 'Günlük',
            unit: 'Milyon USD',
          },
          {
            id: 'TP.GR.0001',
            name: 'GSYH (Cari Fiyatlarla)',
            topic: 'GSYH',
            frequency: '3 Aylık',
            unit: 'Bin TL',
          },
          {
            id: 'TP.GR.0002',
            name: 'GSYH Büyüme Hızı',
            topic: 'GSYH',
            frequency: '3 Aylık',
            unit: 'Yüzde',
          },
        ],
      });
    }),
  );
}
