import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';

const FETCH_TIMEOUT_MS = 10000;

export function registerResmiGazeteRoutes(app: Express): void {
  app.get(
    '/api/resmi-gazete/:year/:month/:day',
    asyncHandler(async (req: Request, res: Response) => {
      const { year, month, day } = req.params;
      const url = `https://resmigazete.gov.tr/eskiler/${year}/${month}/${day}.htm`;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        const response = await fetch(url, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          res.status(response.status).json({ error: 'Resmi Gazete sayfası bulunamadı' });
          return;
        }

        const html = await response.text();
        res.json({ html });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          res.status(504).json({ error: 'Resmi Gazete sayfası zaman aşımına uğradı' });
          return;
        }
        logger.error('Resmi Gazete fetch error:', { error });
        res.status(500).json({ error: 'Resmi Gazete sayfası yüklenemedi' });
      }
    }),
  );
}
