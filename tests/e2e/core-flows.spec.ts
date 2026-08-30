import { test, expect } from '@playwright/test';

/**
 * Kritik akış smoke testleri — her deploy öncesi çalışması gereken minimum set.
 * (Lokal: `npm run dev` çalışırken `npx playwright test tests/e2e/core-flows.spec.ts`)
 */
test.describe('Core flows — smoke', () => {
  test('ana sayfa yüklenir ve başlık görüntülenir', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible({ timeout: 15000 });
    await expect(h1).not.toHaveText('');
  });

  test('hesaplama detay sayfası (kredi-hesaplama) yüklenir ve form içerir', async ({ page }) => {
    await page.goto('/hesaplama/kredi-hesaplama');

    // Sayfa başlığı — SPA render'ı bekleyerek kontrol
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible({ timeout: 15000 });
    await expect(h1).not.toHaveText('');

    // Hesaplama formu mevcut olmalı (native veya custom HTML iframe)
    const nativeForm = page.locator('form, input[type="number"], input[type="text"]');
    const customHtmlFrame = page.locator('iframe.custom-html-calculator');
    const formVisible = (await nativeForm.count()) > 0;
    const frameVisible = (await customHtmlFrame.count()) > 0;
    expect(formVisible || frameVisible).toBe(true);

    // Canonical URL: query-string/hash içermemeli (paylaşım ?d= paramı canonical'ı kirletmemeli)
    const canonicalHref = await page
      .locator('link[rel="canonical"]')
      .getAttribute('href')
      .catch(() => null);
    if (canonicalHref) {
      expect(canonicalHref).not.toContain('?');
      expect(canonicalHref).toContain('/hesaplama/');
    }
  });

  test('blog listesi yüklenir', async ({ page }) => {
    const response = await page.goto('/blog');
    expect(response?.status()).toBeLessThan(400);
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible({ timeout: 15000 });
  });

  test('sitemap.xml geçerli XML üretir', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('<urlset');
    expect(body).toContain('/hesaplama/');
  });

  test('/api/calculations hesaplama listesini döndürür', async ({ request }) => {
    const res = await request.get('/api/calculations?limit=5');
    expect(res.status()).toBe(200);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data?.data;
    expect(Array.isArray(list)).toBe(true);
    if (list.length > 0) {
      expect(list[0]).toHaveProperty('slug');
    }
  });

  test('readiness probe bağımlılıkları raporlar', async ({ request }) => {
    const res = await request.get('/ready');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.checks.database).toBe(true);
  });
});
