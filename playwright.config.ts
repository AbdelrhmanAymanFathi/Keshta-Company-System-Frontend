import { defineConfig, devices } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const backendDir = resolve(__dirname, '../equipment-search');
const testEnvPath = resolve(backendDir, '.env.test');
for (const line of readFileSync(testEnvPath, 'utf8').split(/\r?\n/)) {
  const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
  if (!match || process.env[match[1]] !== undefined) continue;
  process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
}

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './playwright.global-setup.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Run E2E tests sequentially to avoid database transaction conflicts
  reporter: 'html',
  use: {
    baseURL: 'http://127.0.0.1:18765',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run dev:test',
      url: 'http://127.0.0.1:18766/ping',
      cwd: backendDir,
      timeout: 240000,
      reuseExistingServer: false,
      env: {
        ...process.env,
        PORT: '18766',
        CORS_ORIGIN: 'http://127.0.0.1:18765',
      },
    },
    {
      command: 'VITE_DEV_API_PROXY=http://127.0.0.1:18766 npm run serve -- --host 127.0.0.1 --port 18765',
      url: 'http://127.0.0.1:18765',
      cwd: __dirname,
      timeout: 240000,
      reuseExistingServer: false,
    },
  ],
});
