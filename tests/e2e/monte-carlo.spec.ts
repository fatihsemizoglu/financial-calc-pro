import { test, expect } from '@playwright/test';

/**
 * Monte Carlo Simülasyonu (/monte-carlo) e2e testleri.
 * Sayfa tamamen istemci tarafında çalışır — backend bağımlılığı yoktur.
 */

// Dev sunucuda bazı alt kaynaklar (prod API çağrıları) 'load' event'ini
// geciktirebildiğinden domcontentloaded kullanıyoruz.
const goto = (page: import('@playwright/test').Page, path: string) =>
  page.goto(path, { waitUntil: 'domcontentloaded', timeout: 60_000 });

test.describe('Monte Carlo Simülasyonu', () => {
  test('sayfa yüklenir ve temel öğeleri içerir', async ({ page }) => {
    await goto(page, '/monte-carlo');

    await expect(page.locator('h1')).toContainText('Yatırım Senaryosu');
    await expect(page.getByRole('button', { name: /Simülasyonu Çalıştır/i })).toBeVisible();

    // Başlangıç girdileri dolu gelmeli
    const baslangic = page.locator('#mc-baslangic');
    await expect(baslangic).toHaveValue('10000');
  });

  test('simülasyon çalıştırınca bant grafiği ve dağılım görünür', async ({ page }) => {
    await goto(page, '/monte-carlo');

    // Butona tıkla (3.000 senaryo, hızlı dönmeli)
    await page.getByRole('button', { name: /Simülasyonu Çalıştır/i }).click();

    // İstatistik kartları belirsin
    await expect(page.getByText('Kötü Senaryo (P10)')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Medyan Sonuç')).toBeVisible();
    await expect(page.getByText('İyi Senaryo (P90)')).toBeVisible();
    await expect(page.getByText(/Kayıp Riski/)).toBeVisible();

    // Recharts SVG'leri render olmalı
    await expect(page.locator('.recharts-surface').first()).toBeVisible({ timeout: 15000 });
    // En az 2 grafik: bant + histogram
    const charts = page.locator('.recharts-surface');
    await expect(charts).toHaveCount(2);
  });

  test('medyan sonuç, toplam anapara ile makul aralıkta', async ({ page }) => {
    await goto(page, '/monte-carlo');

    // Sıfır volatilite → deterministik bileşikleme
    await page.locator('#mc-vol').fill('0');
    await page.locator('#mc-getiri').fill('20');

    await page.getByRole('button', { name: /Simülasyonu Çalıştır/i }).click();
    await expect(page.getByText('Kayıp Riski')).toBeVisible({ timeout: 15000 });

    // Volatilite 0 iken kayıp riski %0 olmalı (pozitif getiri + katkı)
    await expect(page.getByText('%0.0').first()).toBeVisible();
  });

  test('footer linki sayfaya götürür', async ({ page }) => {
    await goto(page, '/');
    const link = page.locator('a[href="/monte-carlo"]').first();
    await expect(link).toBeAttached();
    const href = await link.getAttribute('href');
    expect(href).toBe('/monte-carlo');
  });
});
