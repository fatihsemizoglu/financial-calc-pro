import { chromium } from 'playwright';

(async () => {
  const exe = 'C:/Users/fsemi/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: exe });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }
  const page = await browser.newPage();
  await page.goto('https://financialcalcpro.vercel.app/hesaplama/gezegen-saatleri', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const iframeHandle = await page.$('iframe.custom-html-calculator');
  const frame = await iframeHandle.contentFrame();
  const html = await frame.evaluate(() => document.documentElement.innerHTML);
  const needle = 'receiveLocationMessage';
  const idx = html.indexOf(needle);
  console.log('needle idx', idx);
  if (idx !== -1) {
    console.log(html.slice(Math.max(0, idx-200), idx+800).replace(/\n/g,' '));
  }
  await browser.close();
})();
