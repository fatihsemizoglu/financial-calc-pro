import { test, expect } from '../support/pages';

test.describe('Ana Sayfa - Page Object Model', () => {
  test('ana sayfa Page Object ile yüklenir', async ({ homePage }) => {
    await homePage.goto();
    await homePage.isLoaded();
    
    // Başlık kontrolü
    await expect(homePage.page).toHaveTitle(/FinancialCalcPro/);
  });

  test('hero bölümü görünmelidir', async ({ homePage }) => {
    await homePage.goto();
    await expect(homePage.heroSection).toBeVisible();
  });
});

test.describe('Admin Login - Page Object Model', () => {
  test('admin login sayfası formu görünür', async ({ adminLoginPage }) => {
    await adminLoginPage.goto();
    
    // Form alanlarının varlığını kontrol et
    await expect(adminLoginPage.emailInput).toBeVisible();
    await expect(adminLoginPage.passwordInput).toBeVisible();
    await expect(adminLoginPage.submitButton).toBeVisible();
  });
});
