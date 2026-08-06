import { test, expect } from '@playwright/test';

test.describe('Custom HTML calculators', () => {
  test('gezegen-saatleri custom HTML renders and calculates', async ({ page }) => {
    await page.goto('/hesaplama/gezegen-saatleri');

    const iframeLocator = page.locator('iframe.custom-html-calculator');
    await expect(iframeLocator).toBeVisible({ timeout: 10000 });

    const srcdoc = await iframeLocator.getAttribute('srcdoc');
    expect(srcdoc).toBeTruthy();
    // Basic sanity check: page title or an identifying header should be present
    expect(srcdoc!.toLowerCase()).toContain('gezegen');

    const elementHandle = await iframeLocator.elementHandle();
    expect(elementHandle).toBeTruthy();
    const frame = await elementHandle!.contentFrame();
    expect(frame).toBeTruthy();

    // Wait for calculator controls inside iframe
    await frame!.waitForSelector('#calculateBtn', { timeout: 5000 });

    // Check that geolocation shim/bridge is installed inside iframe
    const hasGeo = await frame!.evaluate(() => {
      try {
        // @ts-ignore
        return typeof navigator.geolocation?.getCurrentPosition === 'function';
      } catch (e) {
        return false;
      }
    });
    expect(hasGeo).toBe(true);

    // Trigger calculation (uses default input values in the example HTML)
    await frame!.click('#calculateBtn');

    // Expect table rows to appear
    await frame!.waitForSelector('#hoursBody tr', { timeout: 5000 });
    const rowCount = await frame!.$$eval('#hoursBody tr', (els) => els.length);
    expect(rowCount).toBeGreaterThan(0);
  });
});
