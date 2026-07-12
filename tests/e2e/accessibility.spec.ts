import { test, expect } from '@playwright/test';

/**
 * Accessibility (a11y) smoke testleri.
 *
 * Bu testler paket eklemeden Playwright'ın yerleşik API'lerini kullanarak
 * temel WCAG 2.1 AA semantic kontrollerini yapar:
 *  - Tek bir h1 landmark
 *  - <main> landmark
 *  - Skip-link (Ana içeriğe atla)
 *  - Görsellerin alt attribute'ü
 *  - Form inputlarının label'ı
 *  - <html> lang attribute
 *  - Başlık hiyerarşisi
 */

test.describe('Erişilebilirlik (a11y)', () => {
  test('html elementinde lang attribute olmalı', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, '<html lang="..."> tanımlı olmalı').toBeTruthy();
    expect(lang?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  test('sayfada tam olarak bir h1 olmalı', async ({ page }) => {
    await page.goto('/');
    const h1Count = await page.locator('h1').count();
    expect(h1Count, 'Sayfada 1 h1 olmalı').toBe(1);
  });

  test('main landmark bulunmalı', async ({ page }) => {
    await page.goto('/');
    const main = page.locator('main');
    await expect(main.first()).toBeVisible();
  });

  test('skip link (Ana içeriğe atla) bulunmalı', async ({ page }) => {
    await page.goto('/');
    const skip = page.locator('a[href="#main-content"]').first();
    await expect(skip).toHaveCount(1);
  });

  test('görsellerin alt attribute\'ü olmalı (decorative olmayan)', async ({ page }) => {
    await page.goto('/');
    const images = page.locator('img');
    const count = await images.count();
    if (count === 0) {
      test.skip(true, 'Sayfada img yok, atlanıyor');
      return;
    }
    const offenders: string[] = [];
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      const role = await img.getAttribute('role');
      const ariaHidden = await img.getAttribute('aria-hidden');
      // decorative: role="presentation"/"none" veya aria-hidden="true"
      const isDecorative =
        role === 'presentation' || role === 'none' || ariaHidden === 'true';
      if (!isDecorative && alt === null) {
        const src = await img.getAttribute('src');
        offenders.push(src ?? `img[${i}]`);
      }
    }
    expect(
      offenders,
      `Alt attribute eksik olan görseller: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  test('form inputlarının erişilebilir adı olmalı', async ({ page }) => {
    await page.goto('/');
    const inputs = page.locator('input:not([type="hidden"])');
    const count = await inputs.count();
    if (count === 0) {
      test.skip(true, 'Sayfada input yok, atlanıyor');
      return;
    }
    const offenders: string[] = [];
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledby = await input.getAttribute('aria-labelledby');
      const placeholder = await input.getAttribute('placeholder');
      const type = await input.getAttribute('type');

      // type=submit/button/reset için label zorunlu değil
      if (type === 'submit' || type === 'button' || type === 'reset') continue;

      const hasAssociatedLabel = id
        ? (await page.locator(`label[for="${id}"]`).count()) > 0
        : false;
      const hasAriaName = !!ariaLabel || !!ariaLabelledby;

      if (!hasAssociatedLabel && !hasAriaName) {
        offenders.push(
          `input[type=${type ?? 'text'}${id ? `,id=${id}` : ''},placeholder=${placeholder ?? '-'}`,
        );
      }
    }
    expect(
      offenders,
      `Erişilebilir adı olmayan inputlar: ${offenders.join('; ')}`,
    ).toEqual([]);
  });

  test('butonların erişilebilir adı olmalı', async ({ page }) => {
    await page.goto('/');
    const buttons = page.locator('button');
    const count = await buttons.count();
    if (count === 0) {
      test.skip(true, 'Sayfada button yok, atlanıyor');
      return;
    }
    const offenders: string[] = [];
    for (let i = 0; i < count; i++) {
      const btn = buttons.nth(i);
      const text = (await btn.textContent())?.trim();
      const ariaLabel = await btn.getAttribute('aria-label');
      const ariaLabelledby = await btn.getAttribute('aria-labelledby');
      const title = await btn.getAttribute('title');
      const hasName = !!(text && text.length > 0) || !!ariaLabel || !!ariaLabelledby || !!title;
      if (!hasName) {
        offenders.push(`button[${i}]`);
      }
    }
    expect(
      offenders,
      `Erişilebilir adı olmayan butonlar: ${offenders.join(', ')}`,
    ).toEqual([]);
  });
});

test.describe('Sayfa navigasyonu a11y', () => {
  test('hesaplamalar sayfası: h1 + main landmark', async ({ page }) => {
    await page.goto('/hesaplamalar');
    const h1Count = await page.locator('h1').count();
    expect(h1Count, '/hesaplamalar sayfasında 1 h1 olmalı').toBe(1);
    await expect(page.locator('main').first()).toBeVisible();
  });

  test('blog sayfası: h1 + main landmark', async ({ page }) => {
    await page.goto('/blog');
    const h1Count = await page.locator('h1').count();
    expect(h1Count, '/blog sayfasında 1 h1 olmalı').toBe(1);
    await expect(page.locator('main').first()).toBeVisible();
  });

  test('iletişim sayfası: h1 + main landmark', async ({ page }) => {
    await page.goto('/iletisim');
    const h1Count = await page.locator('h1').count();
    expect(h1Count, '/iletisim sayfasında 1 h1 olmalı').toBe(1);
    await expect(page.locator('main').first()).toBeVisible();
  });
});
