import { chromium } from 'playwright';
(async()=>{
  const defaultExe = 'C:/Users/fsemi/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
  let browser;
  try{ browser = await chromium.launch({ headless:true, executablePath: defaultExe }); } catch(e){ browser = await chromium.launch({ headless:true }); }
  const page = await browser.newPage();
  await page.goto(process.argv[2] || 'https://financialcalcpro.vercel.app/hesaplama/gezegen-saatleri', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const iframeHandle = await page.$('iframe.custom-html-calculator');
  const frame = await iframeHandle.contentFrame();
  const html = await frame.evaluate(()=>document.documentElement.innerHTML);
  let idx = html.indexOf('send(');
  while(idx !== -1){
    console.log('send found at', idx);
    console.log(html.slice(Math.max(0, idx-120), idx+120).replace(/\n/g,' '));
    idx = html.indexOf('send(', idx+1);
  }
  await browser.close();
})();
