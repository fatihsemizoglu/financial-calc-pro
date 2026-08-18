import { chromium, devices } from 'playwright';
import fs from 'fs';

const BASE = 'http://localhost:5556';
const OUT_DIR = 'C:\\Users\\fsemi\\AppData\\Local\\Temp\\kilo\\mobile-screenshots';

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const problems = [];

async function inspectPage(page, name, url, slug = null, fillFields = null) {
  console.log(`\n=== ${name} (${url}) ===`);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
  } catch (e) {
    console.log(`  Nav warning: ${e.message}`);
  }
  await page.waitForTimeout(1500);

  // Fill form fields if requested, then click Hesapla
  if (fillFields) {
    for (const [fieldName, value] of fillFields) {
      const sel = `[data-testid="input-${fieldName}"]`;
      const ok = await page.locator(sel).count();
      if (ok > 0) {
        await page.fill(sel, value);
      }
    }
    const calcBtn = page.locator('[data-testid="button-calculate"]');
    if (await calcBtn.count() > 0) {
      await calcBtn.click();
      await page.waitForTimeout(800);
    }
  }
  await page.waitForTimeout(500);

  // Detect horizontal overflow
  const overflow = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const viewWidth = window.innerWidth;
    const offenders = [];
    if (docWidth > viewWidth + 2) {
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.right > viewWidth + 2 && r.width > 0) {
          offenders.push({
            tag: el.tagName,
            cls: (el.className || '').toString().slice(0, 80),
            right: Math.round(r.right),
            width: Math.round(r.width),
          });
        }
      });
      // Dedupe and limit
      const seen = new Set();
      const uniq = [];
      for (const o of offenders) {
        const key = o.tag + '|' + o.cls + '|' + o.right;
        if (!seen.has(key)) {
          seen.add(key);
          uniq.push(o);
        }
        if (uniq.length >= 5) break;
      }
      return { overflow: true, delta: docWidth - viewWidth, offenders: uniq };
    }
    return { overflow: false, delta: 0, offenders: [] };
  });

  console.log(`  docWidth/viewWidth delta: ${overflow.delta}px`);
  if (overflow.overflow) {
    problems.push({ name, url, type: 'horizontal-overflow', delta: overflow.delta, offenders: overflow.offenders });
    overflow.offenders.forEach((o) =>
      console.log(`    > ${o.tag} .${o.cls} (right=${o.right}, w=${o.width})`),
    );
  }

  await page.screenshot({ path: `${OUT_DIR}/${slug || name.replace(/[^a-z0-9]/gi, '_')}.png`, fullPage: false });

  // Touch target size check on key buttons (if visible)
  const smallTargets = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button:not([aria-hidden="true"])'));
    const issues = [];
    for (const b of buttons) {
      const r = b.getBoundingClientRect();
      const cs = getComputedStyle(b);
      if (r.width === 0 || r.height === 0) continue;
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (r.height < 32 || r.width < 32) {
        const text = (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 30);
        if (text) {
          issues.push({
            text,
            w: Math.round(r.width),
            h: Math.round(r.height),
          });
        }
      }
    }
    return issues.slice(0, 8);
  });

  if (smallTargets.length > 0) {
    console.log(`  small touch targets:`);
    smallTargets.forEach((s) => console.log(`    - "${s.text}" (${s.w}x${s.h})`));
    problems.push({ name, url, type: 'small-touch-targets', targets: smallTargets });
  }
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\fsemi\\AppData\\Local\\ms-playwright\\chromium-1223\\chrome-win64\\chrome.exe',
  });

  // Test on iPhone 13 (mobile)
  const iPhone = devices['iPhone 13'];
  const context = await browser.newContext({
    ...iPhone,
    locale: 'tr-TR',
  });
  const page = await context.newPage();

  // Mock API responses so calc forms render with data
  const mockCalc = (slug, title, fields, results) => ({
    id: 1,
    slug,
    title,
    description: `${title} için hızlı ve kolay hesaplama.`,
    category: 'Finans',
    categoryId: 1,
    calculationType: 'standard',
    fields: JSON.stringify(fields),
    formula: JSON.stringify(results.formula),
    explanation: '',
    customHtml: null,
    badge: 'popular',
    createdAt: '2025-01-01',
    updatedAt: '2025-06-01',
  });

  const standardFields = [
    { name: 'amount', label: 'Anapara (TL)', type: 'number', placeholder: '100000', required: true, helpText: 'Toplam tutarı girin' },
    { name: 'rate', label: 'Yıllık Faiz Oranı (%)', type: 'number', placeholder: '45', required: true },
    { name: 'months', label: 'Vade (Ay)', type: 'number', placeholder: '12', required: true },
  ];
  const mevduatFields = [
    { name: 'amount', label: 'Anapara (TL)', type: 'number', placeholder: '50000', required: true },
    { name: 'rate', label: 'Yıllık Faiz Oranı (%)', type: 'number', placeholder: '40', required: true },
    { name: 'days', label: 'Vade (Gün)', type: 'number', placeholder: '32', required: true },
  ];
  const kdvFields = [
    { name: 'amount', label: 'Tutar (TL)', type: 'number', placeholder: '1000', required: true },
    { name: 'rate', label: 'KDV Oranı (%)', type: 'number', placeholder: '20', required: true },
  ];

  await page.route('https://financialcalcpro.vercel.app/api/**', async (route) => {
    const url = route.request().url();
    let body;
    if (url.includes('/api/settings')) {
      body = { site_name: 'FinancialCalcPro', logo_url: '' };
    } else if (url.includes('/api/categories')) {
      body = [{ id: 1, name: 'Finans', slug: 'finans', icon: 'Calculator', color: 'from-blue-500 to-cyan-500' }];
    } else if (url.includes('/api/calculations/kredi')) {
      body = mockCalc('kredi', 'Kredi Hesaplama', standardFields, { formula: { aylik_taksit: '({amount}*{rate}/100/12)/(1-Math.pow(1+{rate}/100/12, -{months}))', toplam_odeme: '{aylik_taksit}*{months}', toplam_faiz: '{toplam_odeme}-{amount}' } });
    } else if (url.includes('/api/calculations/mevduat-faizi')) {
      body = mockCalc('mevduat-faizi', 'Mevduat Faizi Hesaplama', mevduatFields, { formula: { net_getiri: '{amount}*{rate}/100*{days}/365*0.85', brut_getiri: '{amount}*{rate}/100*{days}/365', stopaj: '{brut_getiri}-{net_getiri}' } });
    } else if (url.includes('/api/calculations/doviz')) {
      body = mockCalc('doviz', 'Döviz Hesaplama', kdvFields, { formula: { kdv_dahil: '{amount}*(1+{rate}/100)', kdv_haric: '{amount}/(1+{rate}/100)', kdv_tutari: '{amount}*{rate}/100' } });
    } else if (url.includes('/api/calculations/kdv')) {
      body = mockCalc('kdv', 'KDV Hesaplama', kdvFields, { formula: { kdv_dahil: '{amount}*(1+{rate}/100)', kdv_haric: '{amount}/(1+{rate}/100)', kdv_tutari: '{amount}*{rate}/100' } });
    } else if (url.includes('/api/calculations/') && url.includes('/related-articles')) {
      body = [];
    } else if (url.includes('/api/calculations/') && url.includes('/view')) {
      body = { success: true };
    } else if (url.includes('/api/calculations/by-category-id')) {
      body = [];
    } else if (url.includes('/api/calculations/recent')) {
      body = [];
    } else if (url.includes('/api/calculations')) {
      body = [
        { id: 1, slug: 'kredi', title: 'Kredi Hesaplama', description: 'Kredi taksiti hesaplayın.', category: 'Finans' },
        { id: 2, slug: 'mevduat-faizi', title: 'Mevduat Faizi', description: 'Mevduat getirisi.', category: 'Finans' },
        { id: 3, slug: 'doviz', title: 'Döviz Hesaplama', description: 'Döviz çevirici.', category: 'Finans' },
        { id: 4, slug: 'kdv', title: 'KDV Hesaplama', description: 'KDV hesaplayın.', category: 'Finans' },
      ];
    } else if (url.includes('/api/stories') || url.includes('/api/blog')) {
      body = [];
    } else {
      body = [];
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });

  page.on('pageerror', (err) => {
    console.log(`  [pageerror] ${err.message}`);
    problems.push({ name: 'pageerror', url: page.url(), type: 'js-error', message: err.message });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('favicon') && !txt.includes('sourcemap')) {
        console.log(`  [console.error] ${txt.slice(0, 200)}`);
      }
    }
  });

  // Mobile viewport tests
  await inspectPage(page, 'Home', `${BASE}/`, 'home');
  await inspectPage(page, 'Calculations list', `${BASE}/hesaplamalar`, 'calculations');
  await inspectPage(page, 'Calculation detail (kredi)', `${BASE}/hesaplama/kredi`, 'kredi', [
    ['amount', '100000'], ['rate', '45'], ['months', '12'],
  ]);
  await inspectPage(page, 'Calculation detail (mevduat-faizi)', `${BASE}/hesaplama/mevduat-faizi`, 'mevduat', [
    ['amount', '50000'], ['rate', '40'], ['days', '32'],
  ]);
  await inspectPage(page, 'Calculation detail (doviz)', `${BASE}/hesaplama/doviz`, 'doviz', [
    ['amount', '1000'], ['rate', '20'],
  ]);
  await inspectPage(page, 'Calculation detail (kdv)', `${BASE}/hesaplama/kdv`, 'kdv', [
    ['amount', '1000'], ['rate', '20'],
  ]);

  await context.close();
  await browser.close();

  console.log('\n=== SUMMARY ===');
  if (problems.length === 0) {
    console.log('No problems detected.');
  } else {
    console.log(`${problems.length} potential issue(s):`);
    problems.forEach((p) => {
      console.log(`  - [${p.type}] ${p.name}: ${p.url}`);
    });
  }
  fs.writeFileSync(`${OUT_DIR}/report.json`, JSON.stringify(problems, null, 2));
})().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
