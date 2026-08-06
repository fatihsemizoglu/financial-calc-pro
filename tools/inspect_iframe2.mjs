import { chromium } from 'playwright';

(async () => {
  const defaultExe = 'C:/Users/fsemi/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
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

  const iframeHandle = await page.$('iframe');
  if (!iframeHandle) {
    console.log('No iframe on page');
    await browser.close();
    process.exit(0);
  }

  const src = await iframeHandle.getAttribute('src');
  const srcdoc = await iframeHandle.getAttribute('srcdoc');
  const sandbox = await iframeHandle.getAttribute('sandbox');
  const allow = await iframeHandle.getAttribute('allow');

  console.log('iframe attributes: src=', !!src, 'srcdoc=', !!srcdoc, 'sandbox=', sandbox, 'allow=', allow);

  const frame = await iframeHandle.contentFrame();
  if (!frame) {
    console.log('Could not get contentFrame');
    await browser.close();
    process.exit(0);
  }

  const html = await frame.evaluate(() => document.documentElement.innerHTML);

  const checks = ['LOCATION_MESSAGE_TYPE', 'LOCATION_MESSAGE', 'LOCATION_MESSAGE_TYPE', 'fcp-geo', 'navigator.geolocation', 'postMessage', 'allow-geolocation', 'LOCATION_HELPER', 'LOCATION_POPUP'];
  for (const key of checks) {
    const idx = html.indexOf(key);
    console.log(key, idx === -1 ? 'NOT FOUND' : `found at ${idx}`);
  }

  // print a small area around 'LOCATION_MESSAGE_TYPE' if present
  const idx = html.indexOf('LOCATION_MESSAGE_TYPE');
  if (idx !== -1) {
    console.log('Snippet around LOCATION_MESSAGE_TYPE:\n', html.slice(Math.max(0, idx-200), idx+200));
  }

  await browser.close();
})();
