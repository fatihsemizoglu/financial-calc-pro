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
  await page.waitForTimeout(2000);
  const iframeHandles = await page.$$('iframe');
  console.log('iframes count', iframeHandles.length);
  for (let i = 0; i < iframeHandles.length; i++) {
    const handle = iframeHandles[i];
    const cls = await handle.getAttribute('class');
    const src = await handle.getAttribute('src');
    const srcdoc = await handle.getAttribute('srcdoc');
    const sandbox = await handle.getAttribute('sandbox');
    const allow = await handle.getAttribute('allow');
    console.log(`iframe[${i}] class=${cls} src=${!!src} srcdoc=${!!srcdoc} sandbox=${sandbox} allow=${allow}`);
    if (srcdoc) {
      console.log('srcdoc length', srcdoc.length);
      console.log('srcdoc contains fcp-geo?', srcdoc.includes('fcp-geo'));
      console.log('srcdoc contains LOCATION_MESSAGE_TYPE?', srcdoc.includes('LOCATION_MESSAGE_TYPE'));
    }
  }
  await browser.close();
})();
