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
  const iframeHandle = await page.$('iframe.custom-html-calculator');
  if (!iframeHandle) {
    console.log('iframe not found');
    await browser.close();
    return;
  }
  const srcdoc = await iframeHandle.getAttribute('srcdoc');
  if (!srcdoc) {
    console.log('iframe srcdoc missing');
    await browser.close();
    return;
  }
  const keywords = ['receiveLocationMessage', 'LOCATION_MESSAGE_TYPE', 'gezegen-dua-konum-v5', 'window.opener.postMessage', 'parent.postMessage', 'window.addEventListener(\'message\'', 'window.addEventListener("message"', 'navigator.geolocation', 'fcp-geo'];
  for (const key of keywords) {
    const idx = srcdoc.indexOf(key);
    if (idx === -1) {
      console.log(`${key}: NOT FOUND`);
    } else {
      console.log(`${key}: found at ${idx}`);
      console.log(srcdoc.slice(Math.max(0, idx - 200), Math.min(srcdoc.length, idx + 200)).replace(/\n/g, ' '));
    }
  }
  await browser.close();
})();
