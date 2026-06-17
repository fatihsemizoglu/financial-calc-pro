import { test as base, expect, Page, Locator } from '@playwright/test';

/**
 * Page Object Model - Ana Sayfa
 *
 * Kullanım:
 * const homePage = new HomePage(page);
 * await homePage.goto();
 * await homePage.clickCalculatorLink();
 */

export class HomePage {
  readonly page: Page;
  readonly url: string;

  // Lokatörler
  readonly h1Heading: Locator;
  readonly navLinks: Locator;
  readonly searchInput: Locator;
  readonly heroSection: Locator;

  constructor(page: Page) {
    this.page = page;
    this.url = '/';

    // Sayfa elementleri
    this.h1Heading = page.locator('h1').first();
    this.navLinks = page.locator('nav a, header a');
    this.searchInput = page
      .locator('input[type="search"], input[placeholder*="Ara"], input[placeholder*="Search"]')
      .first();
    this.heroSection = page.locator('[class*="hero"], section').first();
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async isLoaded() {
    await expect(this.h1Heading).toBeVisible();
  }

  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async clickNavLink(text: string) {
    const link = this.page
      .locator(`nav a:has-text("${text}"), header a:has-text("${text}")`)
      .first();
    await link.click();
  }
}

/**
 * Page Object Model - Admin Login Sayfası
 */

export class AdminLoginPage {
  readonly page: Page;
  readonly url: string;

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.url = '/admin/login';

    // Form elementleri
    this.emailInput = page
      .locator(
        'input[type="email"], input[name*="email"], input[placeholder*="E-posta"], input[placeholder*="Email"]',
      )
      .first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.submitButton = page.locator('button[type="submit"], input[type="submit"]').first();
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

/**
 * Extended test fixture ile Page Object'leri kullanın
 */

type MyFixtures = {
  homePage: HomePage;
  adminLoginPage: AdminLoginPage;
};

export const test = base.extend<MyFixtures>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },

  adminLoginPage: async ({ page }, use) => {
    const adminLoginPage = new AdminLoginPage(page);
    await use(adminLoginPage);
  },
});

export { expect } from '@playwright/test';
