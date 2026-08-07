import { chromium } from 'playwright';

(async () => {
  const defaultExe = 'C:/Users/fsemi/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
  let browser;
  try { browser = await chromium.launch({ headless: true, executablePath: defaultExe }); } catch (e) { browser = await chromium.launch({ headless: true }); }
  const page = await browser.newPage();
  const url = process.argv[2] || 'https://financialcalcpro.vercel.app/hesaplama/gezegen-saatleri';
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const iframeHandle = await page.$('iframe.custom-html-calculator');
  const frame = await iframeHandle.contentFrame();
  const html = await frame.evaluate(() => document.documentElement.innerHTML);
  const idx = html.indexOf("window.addEventListener('message'");
  console.log('index', idx);
  if (idx !== -1) {
    console.log(html.slice(Math.max(0, idx-400), idx+800).replace(/\n/g,' '));
  }
  await browser.close();
})();
