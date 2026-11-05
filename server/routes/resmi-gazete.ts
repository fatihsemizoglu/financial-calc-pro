import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { logger } from '../lib/logger.js';
import { assertSafeUrl } from '../lib/ssrfGuard.js';

const FETCH_TIMEOUT_MS = 8000;
const RESMI_GAZETE_HOSTS = ['https://resmigazete.gov.tr', 'https://www.resmigazete.gov.tr'];

function stripHtmlTags(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLinksFromHtml(htmlText: string) {
  const anchors: Array<{ href: string; text: string }> = [];
  const anchorRegex =
    /<a\s+[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null = null;

  while ((match = anchorRegex.exec(htmlText))) {
    const href = match[1] || match[2] || match[3] || '';
    const rawText = match[4] || '';
    const cleanedText = stripHtmlTags(rawText).trim();

    if (!href || !cleanedText) continue;
    anchors.push({ href, text: cleanedText });
  }

  return anchors;
}

export function registerResmiGazeteRoutes(app: Express): void {
  app.get(
    '/api/resmi-gazete/:year/:month/:day',
    asyncHandler(async (req: Request, res: Response) => {
      const { year = '', month = '', day = '' } = req.params;
      if (
        !/^\d{4}$/.test(year) ||
        !/^(0?[1-9]|1[0-2])$/.test(month) ||
        !/^(0?[1-9]|[12]\d|3[01])$/.test(day)
      ) {
        res.status(400).json({ error: 'Geçersiz tarih parametreleri' });
        return;
      }
      const m = month.padStart(2, '0');
      const d = day.padStart(2, '0');
      const dateStr = `${year}${m}${d}`;
      const requestPath = `/eskiler/${year}/${m}/${dateStr}.htm`;

      let htmlText = '';
      let sourceUrl = '';
      let fetched = false;

      for (const baseUrl of RESMI_GAZETE_HOSTS) {
        try {
          const url = `${baseUrl}${requestPath}`;

          // SSRF guard: validate URL before fetching
          await assertSafeUrl(url);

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

          if (response.ok) {
            htmlText = await response.text();
            sourceUrl = url;
            fetched = true;
            break;
          }
        } catch (error) {
          logger.warn('Resmi Gazete fetch attempt failed:', {
            url: baseUrl + requestPath,
            error,
          });
        }
      }

      if (!fetched) {
        res.status(502).json({ error: 'Resmi Gazete sayfası yüklenemedi' });
        return;
      }

      const decisions: Array<{ title: string; url: string; type: 'pdf' | 'html' }> = [];
      const seenUrls = new Set<string>();

      const anchors = extractLinksFromHtml(htmlText);
      for (const { href, text } of anchors) {
        const normalizedHref = href.trim();
        const normalizedText = text.trim().replace(/\s+/g, ' ');

        if (
          !normalizedHref ||
          normalizedText.length <= 15 ||
          (!normalizedHref.toLowerCase().includes('.htm') &&
            !normalizedHref.toLowerCase().includes('.pdf'))
        ) {
          continue;
        }

        let fullUrl: string;
        try {
          fullUrl = normalizedHref.startsWith('http')
            ? normalizedHref
            : new URL(normalizedHref, sourceUrl).href;
        } catch {
          fullUrl = normalizedHref;
        }

        if (
          !seenUrls.has(fullUrl) &&
          !normalizedText.toLowerCase().includes('javascript') &&
          !normalizedText.toLowerCase().includes('undefined')
        ) {
          seenUrls.add(fullUrl);
          decisions.push({
            title: normalizedText,
            url: fullUrl,
            type: normalizedHref.toLowerCase().includes('.pdf') ? 'pdf' : 'html',
          });
        }
      }

      const filteredDecisions = decisions.filter(
        (d) =>
          d.title.length > 15 &&
          !d.title.toLowerCase().includes('javascript') &&
          !d.title.toLowerCase().includes('undefined') &&
          (d.url.includes('.htm') || d.url.includes('.pdf')),
      );

      res.json({
        decisions: filteredDecisions.slice(0, 200),
        date: `${year}-${m}-${d}`,
        sourceUrl,
      });
    }),
  );
}
