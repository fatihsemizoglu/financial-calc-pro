import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';

export function registerResmiGazeteRoutes(app: Express): void {
  app.get(
    '/api/resmi-gazete/:year/:month/:day',
    asyncHandler(async (req: Request, res: Response) => {
      const { year, month, day } = req.params;
      const url = `https://resmigazete.gov.tr/eskiler/${year}/${month}/${day}.htm`;

      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml',
          },
        });

        if (!response.ok) {
          res.status(response.status).json({ error: 'Resmi Gazete sayfası bulunamadı' });
          return;
        }

        const html = await response.text();
        res.json({ html });
      } catch (error) {
        console.error('Resmi Gazete fetch error:', error);
        res.status(500).json({ error: 'Resmi Gazete sayfası yüklenemedi' });
      }
    }),
  );
}
