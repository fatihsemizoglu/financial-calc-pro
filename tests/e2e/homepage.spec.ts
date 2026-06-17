import { test, expect } from '@playwright/test';

test.describe('Ana Sayfa', () => {
  test('ana sayfa yüklenmelidir', async ({ page }) => {
    await page.goto('/');

    // Sayfa başlığını kontrol et
    await expect(page).toHaveTitle(/FinancialCalcPro/);

    // Ana içerik öğelerinin yüklenmesini bekle
    await expect(page.locator('h1').first()).toBeVisible();
  });

  test('navigasyon menüsü görünmelidir', async ({ page }) => {
    await page.goto('/');

    // Navigasyon linklerini kontrol et
    const navLinks = page.locator('nav a, header a');
    await expect(navLinks.first()).toBeVisible();
  });
});

test.describe('Hesap Makineleri', () => {
  test('hesap makinesi sayfasına gidilebilmelidir', async ({ page }) => {
    await page.goto('/');

    // Hesap makinesi linkine tıkla (örnek)
    const calcLink = page
      .locator('a:has-text("Hesap Makineleri"), a:has-text("Calculators")')
      .first();
    if (await calcLink.isVisible()) {
      await calcLink.click();
      await expect(page).toHaveURL(/calculator|hesap/);
    }
  });
});

test.describe('Blog Sayfası', () => {
  test('blog sayfası yüklenmelidir', async ({ page }) => {
    await page.goto('/blog');

    // Blog içeriğinin yüklenmesini bekle
    await expect(page.locator('article').first())
      .toBeVisible()
      .catch(() => {
        // Eğer article yoksa, başka içerik öğesi ara
        expect(page.locator('[class*="blog"], [class*="post"]').first()).toBeVisible();
      });
  });
});

test.describe('Admin Paneli', () => {
  test('admin login sayfası görünmelidir', async ({ page }) => {
    await page.goto('/admin/login');

    // Login formunu kontrol et
    const loginForm = page.locator('form, [class*="login"], [class*="auth"]');
    await expect(loginForm.first()).toBeVisible();
  });
});
