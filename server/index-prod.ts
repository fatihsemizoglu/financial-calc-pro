import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import express, { type Express, type Request, type Response } from 'express';
import runApp from './app';

export async function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, 'public');

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // Read the HTML template once at startup
  const htmlTemplatePath = path.resolve(distPath, 'index.html');
  const htmlTemplate = fs.readFileSync(htmlTemplatePath, 'utf-8');

  // Serve index.html with production security headers.
  // Custom HTML calculators are rendered through srcDoc iframes and rely on inline scripts.
  // Keeping the app script self-hosted while allowing inline scripts avoids blocking those calculators.
  app.use('*', (req: Request, res: Response) => {
    const nonce = crypto.randomBytes(16).toString('base64');

    // Inject nonce into all script tags
    const html = htmlTemplate
      .replace(/<script/g, `<script nonce="${nonce}"`)
      .replace(/<link[^>]*rel="modulepreload"/g, (match) => `${match} nonce="${nonce}"`);

    // Set CSP header with nonce
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' www.google.com www.gstatic.com https://cdn.jsdelivr.net",
        "connect-src 'self' https://www.gstatic.com/ https://*.supabase.co",
        "frame-src 'self'",
        "frame-ancestors 'self'",
        "img-src 'self' data: https:",
        "font-src 'self' data: https:",
        "style-src 'self' 'unsafe-inline'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; '),
    );

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  });
}

(async () => {
  await runApp(serveStatic);
})();
