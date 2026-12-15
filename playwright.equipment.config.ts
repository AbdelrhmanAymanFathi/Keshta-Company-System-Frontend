import { defineConfig, devices } from '@playwright/test';

// Dedicated config for the equipment-search verification.
// The worktree frontend dev server is started separately and proxies /api to the
// worktree backend (http://127.0.0.1:3006). No webServer block here so we do not
// depend on the (stale) paths in the default playwright.config.ts.
export default defineConfig({
  testDir: './tests/e2e',
  baseURL: 'http://127.0.0.1:8083',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8083',
    viewport: { width: 1366, height: 768 },
    trace: 'off',
    screenshot: 'only-on-failure',
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
