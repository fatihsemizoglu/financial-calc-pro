// Mobile audit via Playwright (iPhone 14 profile) against a running dev server.
import { chromium, devices } from '@playwright/test';

const BASE = process.env.AUDIT_BASE || 'http://127.0.0.1:5555';
const iPhone = devices['iPhone 14'];

const results = [];
const consoleErrors = [];

function log(label, ok, detail = '') {
  results.push({ label, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${label}${detail ? ' | ' + detail : ''}`);
}

const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({
  ...iPhone,
  viewport: { width: 390, height: 844 },
});
const page = await context.newPage();

page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') {
    consoleErrors.push(`[${msg.type()}] ${msg.text()}`);
  }
});
page.on('pageerror', (err) => {
  consoleErrors.push(`[pageerror] ${err.message}`);
});

// Warm up + first page gets the longest wait (Vite on-demand transform)
async function visit(path, waitMs) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'commit', timeout: 60000 });
  await page.waitForTimeout(waitMs);
}

const pagesToVisit = [
  { path: '/', wait: 9000 }, // cold start
  { path: '/hesaplamalar', wait: 5000 },
  { path: '/iletisim', wait: 5000 },
  { path: '/blog', wait: 5000 },
];

for (const { path, wait } of pagesToVisit) {
  await visit(path, wait);

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      viewportWidth: window.innerWidth,
      scrollWidth: doc.scrollWidth,
      overflowX: doc.scrollWidth > window.innerWidth + 1,
      hasBottomNav: !!document.querySelector('nav[aria-label="Mobil navigasyon"]'),
      hasViewportMeta: !!document.querySelector('meta[name="viewport"]'),
      bodyText: (document.body.innerText || '').slice(0, 60).replace(/\n/g, ' '),
    };
  });

  log(`${path} — no horizontal overflow (${metrics.scrollWidth}<=${metrics.viewportWidth})`, !metrics.overflowX);
  log(`${path} — bottom nav visible`, metrics.hasBottomNav);
  log(`${path} — viewport meta present`, metrics.hasViewportMeta);
  log(`${path} — content rendered`, metrics.bodyText.length > 10, JSON.stringify(metrics.bodyText.slice(0, 40)));
}

// Calculator page — verify form renders
await visit('/hesaplamalar', 5000);
const calcLinks = page.locator('a[href*="/hesaplama/"]');
if ((await calcLinks.count()) > 0) {
  await calcLinks.first().click();
  await page.waitForTimeout(6000);
  const calcMetrics = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    inputCount: document.querySelectorAll('input').length,
  }));
  log('calculator page — no horizontal overflow', !calcMetrics.overflowX);
  log(`calculator page — inputs rendered (${calcMetrics.inputCount})`, calcMetrics.inputCount > 0);
} else {
  log('calculator page — found calc link', false, 'no link found');
}

// Bottom nav touch-target sizes
await visit('/', 4000);
const touchTargets = await page.evaluate(() => {
  const nav = document.querySelector('nav[aria-label="Mobil navigasyon"]');
  if (!nav) return [];
  return [...nav.querySelectorAll('button')].map((b) => {
    const r = b.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), label: b.getAttribute('aria-label') };
  });
});
log('bottom nav buttons rendered', touchTargets.length >= 4, JSON.stringify(touchTargets.map((t) => `${t.label}=${t.w}x${t.h}`)));
const tooSmall = touchTargets.filter((t) => t.h < 40 || t.w < 40);
log('all bottom nav touch targets >= 40px', tooSmall.length === 0, tooSmall.length ? JSON.stringify(tooSmall) : '');

console.log('\n===== CONSOLE ERRORS/WARNINGS =====');
if (consoleErrors.length === 0) {
  console.log('none 🎉');
} else {
  const unique = [...new Set(consoleErrors)];
  unique.forEach((e) => console.log(' -', e.slice(0, 160)));
}

await browser.close();

const failCount = results.filter((r) => !r.ok).length;
console.log(`\n===== SUMMARY: ${results.length - failCount}/${results.length} checks passed =====`);
process.exit(failCount > 0 ? 1 : 0);
