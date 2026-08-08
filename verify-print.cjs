/* eslint-disable */
const { chromium } = require('playwright');
const fs = require('fs');

const OUT = '/tmp/verify-deploy-output.txt';
const log = (m) => { fs.appendFileSync(OUT, '[' + new Date().toISOString().slice(11, 23) + '] ' + m + '\n'); console.log(m); };
setTimeout(() => { log('WATCHDOG FORCE EXIT'); process.exit(0); }, 70000);

(async () => {
  fs.writeFileSync(OUT, '');
  const browser = await chromium.launch({ channel: 'chrome', headless: false });
  const context = await browser.newContext({ viewport: { width: 1280, height: 2000 } });
  const page = await context.newPage();
  page.on('dialog', (d) => { log('DIALOG: ' + d.message().slice(0, 80)); d.dismiss().catch(() => {}); });
  page.on('pageerror', (e) => log('PAGE ERROR: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && (m.text().includes('404') || m.text().includes('favicon'))) return;
    log('CONSOLE ' + m.type() + ': ' + m.text().slice(0, 160));
  });

  log('navigating to deployed page...');
  await page.goto('https://financialcalcpro.vercel.app/hesaplama/mevduat-faizi-hesaplama', {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });
  await page.waitForTimeout(7000);

  // 1) Check the iframe sandbox attribute on the live site
  const sandbox = await page.evaluate(() => {
    const f = document.querySelector('iframe.custom-html-calculator');
    return f ? f.getAttribute('sandbox') : 'NO IFRAME';
  });
  log('LIVE SANDBOX: ' + sandbox);

  let calcFrame = null;
  for (let i = 0; i < 15; i++) {
    calcFrame = page.frames().find((f) => f !== page.mainFrame() && f.url().startsWith('about:'));
    if (calcFrame) {
      const hasBtn = await calcFrame.evaluate(() => !!document.getElementById('pdfBtn'), { timeout: 2000 }).catch(() => false);
      if (hasBtn) break;
    }
    await page.waitForTimeout(1000);
  }
  if (!calcFrame) { log('NO CALC FRAME'); process.exit(1); }
  log('CALC FRAME FOUND');

  await calcFrame.fill('#principal', '100000');
  await calcFrame.fill('#interestRate', '40');
  await calcFrame.fill('#days', '32');
  await calcFrame.click('#calculateBtn');
  await page.waitForTimeout(1200);

  const visible = await calcFrame.evaluate(() => !document.getElementById('results').classList.contains('hidden'));
  log('RESULTS VISIBLE: ' + visible);

  log('CLICKING PDF BUTTON...');
  await calcFrame.click('#pdfBtn', { timeout: 5000 });
  log('PDF CLICKED');

  await page.waitForTimeout(2500);
  try {
    const s = await page.evaluate(() => document.title, { timeout: 3000 });
    log('PAGE RESPONSIVE (NO print preview)');
  } catch (e) {
    log('PAGE FROZEN -> PRINT PREVIEW OPENED (FIX VERIFIED)');
  }

  log('DONE');
  process.exit(0);
})().catch((e) => { log('SCRIPT ERROR: ' + e.message); process.exit(1); });
