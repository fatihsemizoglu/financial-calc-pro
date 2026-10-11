import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createGzip } from 'zlib';

import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import runApp from './app';
import { botMetaMiddleware } from './lib/meta-injector.js';

function compression(req: Request, res: Response, next: NextFunction): void {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip')) {
    return next();
  }

  const _write = res.write.bind(res);
  const _end = res.end.bind(res);
  let gzip: ReturnType<typeof createGzip> | null = null;

  res.write = function (this: Response, chunk: any, encoding?: any, callback?: any): boolean {
    if (!gzip) {
      const contentType = res.getHeader('Content-Type')?.toString() || '';
      if (/text|javascript|json|css|svg|xml/.test(contentType)) {
        res.setHeader('Content-Encoding', 'gzip');
        res.removeHeader('Content-Length');
        gzip = createGzip();
        gzip.pipe(res);
      }
    }
    if (gzip) {
      return gzip.write(chunk, encoding, callback);
    }
    return _write(chunk, encoding, callback);
  } as typeof res.write;

  res.end = function (this: Response, chunk?: any, encoding?: any, callback?: any): Response {
    if (gzip) {
      if (chunk) {
        gzip.end(chunk, encoding, callback);
      } else {
        gzip.end(callback);
      }
      gzip = null;
    } else {
      _end(chunk, encoding, callback);
    }
    return res;
  } as typeof res.end;

  next();
}

// ─────────────────────────────────────────────────────────────────────────────
// CSP Stratejisi
//
// Ana uygulama (SPA):  nonce-based script-src — unsafe-inline KALDIRILDI.
//   Vite üretim build'i script etiketlerine nonce eklenebilmesi için
//   `applyNonceAndCsp` fonksiyonu HTML'deki tüm <script> ve <link rel="modulepreload">
//   etiketlerine aynı nonce değerini yerleştirir.
//
// Embed endpoint (/embed/:slug):  gevşek, izole CSP.
//   Custom HTML hesaplayıcılar yalnızca embed iframe'lerinde çalışır;
//   about:srcdoc ebeveyn CSP'yi miras aldığından bu endpoint unsafe-inline
//   gerektirir. Embed ayrı bir entry bundle'dır (client/embed.html) ve
//   GA/Sentry/fonts içermez — saldırı yüzeyi zaten küçük.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Ana SPA için nonce tabanlı CSP.
 * unsafe-inline YOKTUR — script'ler yalnızca nonce ile çalışır.
 */
function getMainCspHeader(nonce: string): string {
  return [
    "default-src 'self'",
    // Nonce tabanlı script-src: unsafe-inline kaldırıldı ✅
    `script-src 'self' 'nonce-${nonce}' https://www.google.com https://www.gstatic.com https://cdn.jsdelivr.net https://www.googletagmanager.com`,
    `script-src-elem 'self' 'nonce-${nonce}' https://www.google.com https://www.gstatic.com https://cdn.jsdelivr.net https://www.googletagmanager.com`,
    // script-src-attr: onclick/onerror gibi inline olay işleyicileri — kısıtlı tutuldu
    "script-src-attr 'none'",
    "connect-src 'self' https://www.gstatic.com/ https://*.supabase.co https://www.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://prod.spline.design https://*.spline.design",
    // Embed iframe'lerinin yüklenmesine izin verilir (kendi origin)
    "frame-src 'self'",
    "frame-ancestors 'self'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/**
 * Embed endpoint için gevşek CSP.
 * Custom HTML hesaplayıcıların inline script/onclick'lerine izin verir.
 * Bu CSP yalnızca /embed/:slug iframe'ine uygulanır, ana SPA'ya değil.
 */
function getEmbedCspHeader(): string {
  return [
    "default-src 'self'",
    // Custom HTML hesaplayıcıların inline scriptleri için gerekli
    "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "script-src-attr 'unsafe-inline'",
    "connect-src 'self' https://*.supabase.co",
    "frame-src 'none'",
    // Embed, başka sitelere gömülebildiği için frame-ancestors wildcard
    'frame-ancestors *',
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline'",
    "base-uri 'self'",
  ].join('; ');
}

/**
 * Ana SPA için nonce üretir, HTML'e yerleştirir ve CSP header'ı ayarlar.
 * Dönen HTML'deki tüm <script> ve <link rel="modulepreload"> etiketleri
 * nonce attribute'u alır.
 */
function applyNonceAndCsp(html: string, res: Response): string {
  const nonce = crypto.randomBytes(16).toString('base64url');
  res.setHeader('Content-Security-Policy', getMainCspHeader(nonce));
  return html
    .replace(/<script(?!\s+nonce)/g, `<script nonce="${nonce}"`)
    .replace(/<link([^>]*rel="modulepreload"[^>]*)>/g, `<link$1 nonce="${nonce}">`);
}

/**
 * Embed endpoint için CSP header'ı ayarlar (nonce gerekmez).
 */
function applyEmbedCsp(html: string, res: Response): string {
  res.setHeader('Content-Security-Policy', getEmbedCspHeader());
  // X-Frame-Options header'ını kaldır — frame-ancestors CSP direktifi geçerli
  res.removeHeader('X-Frame-Options');
  return html;
}

export async function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, 'public');

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(compression);

  app.use(
    express.static(distPath, {
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );

  const htmlTemplatePath = path.resolve(distPath, 'index.html');
  const htmlTemplate = fs.readFileSync(htmlTemplatePath, 'utf-8');

  // Lightweight embed shell for /embed/:slug iframes. Built by Vite as a
  // second entry (client/embed.html) — it skips Sentry/GA/fonts/SW and starts
  // the calculation data fetch at HTML-parse time. Falls back to the full SPA
  // index.html when the file is missing (e.g. older build artifacts), so the
  // widget keeps working either way.
  const embedTemplatePath = path.resolve(distPath, 'embed.html');
  const embedTemplate = fs.existsSync(embedTemplatePath)
    ? fs.readFileSync(embedTemplatePath, 'utf-8')
    : null;

  // Bot meta injection middleware — serves pre-rendered meta tags to crawlers
  app.use(botMetaMiddleware(() => htmlTemplate));

  // SPA fallback for all other requests
  app.use('*', (req: Request, res: Response) => {
    const isEmbed = req.path.startsWith('/embed/') && embedTemplate !== null;
    if (isEmbed) {
      // Embed: gevşek CSP (unsafe-inline) — custom HTML hesaplayıcılar burada çalışır
      const html = applyEmbedCsp(embedTemplate!, res);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } else {
      // Ana SPA: nonce tabanlı sıkı CSP — unsafe-inline YOK
      const html = applyNonceAndCsp(htmlTemplate, res);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    }
  });
}

(async () => {
  await runApp(serveStatic);
})();
