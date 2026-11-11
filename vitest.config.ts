import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react() as any],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./client/src/test/setup.ts'],
    include: ['client/src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
    env: {
      JWT_SECRET: 'test-jwt-secret-for-testing-at-least-32-chars',
      PASSWORD_PEPPER: 'test-pepper-for-testing',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['client/src/lib/**', 'server/lib/**', 'shared/formulaEngine.ts'],
      exclude: ['**/*.test.*', '**/node_modules/**'],
      // Ratchet floor: matches current baseline (~27%). Raise as coverage grows;
      // never lower.
      thresholds: {
        statements: 25,
        branches: 25,
        functions: 20,
        lines: 25,
      },
    },
    server: {
      deps: {
        // Skip processing optional dependencies that may not be installed
        external: ['resend'],
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
      '@shared': path.resolve(__dirname, 'shared'),
      // Alias resend to a stub for tests (optional package)
      resend: path.resolve(__dirname, 'test-stubs/resend-stub.ts'),
    },
  },
});
