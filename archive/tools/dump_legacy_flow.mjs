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
    console.log('no srcdoc');
    await browser.close();
    return;
  }

  const search = (needle) => {
    const idx = srcdoc.indexOf(needle);
    if (idx === -1) {
      console.log(`${needle}: NOT FOUND`);
      return;
    }
    console.log(`${needle}: found at ${idx}`);
    console.log(srcdoc.slice(Math.max(0, idx-300), Math.min(srcdoc.length, idx+400)).replace(/\n/g,' '));
    console.log('---');
  };

  ['receiveLocationMessage', 'window.opener.postMessage', 'LOCATION_MESSAGE_TYPE', 'window.open(', 'postMessage({ type:', 'fcp-geo-request', 'navigator.geolocation'].forEach(search);
  await browser.close();
})();
