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

function getCspHeader(): string {
  return [
    "default-src 'self'",
    // Custom HTML calculators run inside srcDoc iframes. about:srcdoc inherits
    // the parent CSP, so inline scripts / onclick handlers must be allowed or
    // legacy calculator "Hesapla" buttons render but never execute.
    "script-src 'self' 'unsafe-inline' www.google.com www.gstatic.com https://cdn.jsdelivr.net https://www.googletagmanager.com",
    "script-src-attr 'unsafe-inline'",
    "connect-src 'self' https://www.gstatic.com/ https://*.supabase.co https://www.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://prod.spline.design https://*.spline.design",
    "frame-src 'self'",
    "frame-ancestors 'self'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function applyNonceAndCsp(html: string, res: Response): string {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.setHeader('Content-Security-Policy', getCspHeader());
  return html
    .replace(/<script/g, `<script nonce="${nonce}"`)
    .replace(/<link[^>]*rel="modulepreload"/g, (match) => `${match} nonce="${nonce}"`);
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
    const html = applyNonceAndCsp(isEmbed ? embedTemplate! : htmlTemplate, res);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  });
}

(async () => {
  await runApp(serveStatic);
})();
