import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Konfigürasyonu
 *
 * Dokümantasyon: https://playwright.dev/docs/intro
 *
 * Test dosyalari: tests/e2e/ dizininde
 * Page Object'ler: tests/support/ dizininde
 */

export default defineConfig({
  testDir: './tests/e2e',
  
  // Test timeout (ms)
  timeout: 30 * 1000,
  
  // Her test için expectation timeout
  expect: {
    timeout: 5000
  },
  
  // Tamamen paralel çalıştırma
  fullyParallel: true,
  
  // CI'da flaky test'leri tekrar çalıştır
  retries: process.env.CI ? 2 : 0,
  
  // Worker sayısı (CI'da daha az)
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter - HTML + Terminal
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list']
  ],
  
  // Shared settings
  use: {
    // Base URL (testlerde relative path kullanabilirsiniz)
    baseURL: process.env.VITE_BASE_URL || 'http://localhost:5555',
    
    // Her test sonrası browser context temizle
    trace: 'on-first-retry',
    
    // Video kaydı (sadece başarısız testlerde)
    video: 'retain-on-failure',
    
    // Screenshot (sadece başarısız testlerde)
    screenshot: 'only-on-failure',
    
    // Tarayıcı davranışları
    viewport: { width: 1280, height: 720 },
    actionTimeout: 10 * 1000,
    navigationTimeout: 30 * 1000,
  },
  
  // Projeler - Farklı tarayıcılarda test
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    // Mobil tarayıcılar (isteğe bağlı)
    /*
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
    */
  ],
  
  // Local sunucu başlatma (opsiyonel)
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:5555',
  //   reuseExistingServer: !process.env.CI,
  // },
});
