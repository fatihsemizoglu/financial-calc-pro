import { chromium } from 'playwright';

(async () => {
  // Try launching Playwright using the installed chromium binary directly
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

  page.on('console', msg => console.log('PAGE CONSOLE>', msg.type(), msg.text()));

  const url = process.argv[2] || 'https://financialcalcpro.vercel.app/hesaplama/gezegen-saatleri';
  console.log('Opening', url);
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  // wait a bit for client render
  await page.waitForTimeout(2000);

  const iframeHandle = await page.$('iframe.custom-html-calculator');
  if (!iframeHandle) {
    console.log('No iframe.custom-html-calculator on page');
    console.log('Page HTML snippet:', (await page.content()).slice(0, 2000));
    await browser.close();
    process.exit(0);
  }

  const srcdoc = await iframeHandle.getAttribute('srcdoc');
  console.log('iframe srcdoc length:', srcdoc ? srcdoc.length : 'null');
  if (srcdoc) {
    console.log('srcdoc snippet:', srcdoc.slice(0, 800));
  }

  const frame = await iframeHandle.contentFrame();
  if (!frame) {
    console.log('Could not get contentFrame');
    await browser.close();
    process.exit(0);
  }

  // dump body HTML
  try {
    const bodyHtml = await frame.evaluate(() => document.documentElement.innerHTML);
    console.log('iframe document HTML length:', bodyHtml.length);
    console.log('iframe HTML snippet:', bodyHtml.slice(0, 2000));
  } catch (e) {
    console.log('Error reading iframe HTML:', e.message);
  }

  await browser.close();
})();
