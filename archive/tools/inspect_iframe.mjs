import { chromium } from 'playwright';

(async () => {
  const defaultExe = 'C:/Users/fsemi/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe'.replace(/\//g, '/');
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: defaultExe });
  } catch (e) {
    console.warn('Failed to launch with explicit executablePath, falling back to default launch:', e.message);
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext();
  const page = await context.newPage();

  const url = process.argv[2] || 'https://financialcalcpro.vercel.app/hesaplama/gezegen-saatleri';
  console.log('Opening', url);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const iframeHandle = await page.$('iframe.custom-html-calculator');
  if (!iframeHandle) {
    console.log('No iframe.custom-html-calculator on page');
    await browser.close();
    process.exit(0);
  }

  const frame = await iframeHandle.contentFrame();
  if (!frame) {
    console.log('Could not get contentFrame');
    await browser.close();
    process.exit(0);
  }

  const html = await frame.evaluate(() => document.documentElement.innerHTML);
  const checks = ['LOCATION_MESSAGE_TYPE', 'LOCATION_MESSAGE', 'fcp-geo', 'navigator.geolocation', 'postMessage', 'allow-geolocation'];
  for (const key of checks) {
    const idx = html.indexOf(key);
    if (idx === -1) {
      console.log(`${key}: NOT FOUND`);
    } else {
      const start = Math.max(0, idx - 80);
      const snippet = html.slice(start, idx + key.length + 80).replace(/\n/g, ' ');
      console.log(`${key}: found at ${idx}; snippet:\n${snippet}\n---`);
    }
  }

  await browser.close();
})();
