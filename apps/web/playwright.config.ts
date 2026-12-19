import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3100',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'Mobile Chrome (Galaxy S24)',
      use: { ...devices['Galaxy S24'] },
    },
    {
      name: 'Mobile Safari (iPhone SE)',
      use: { ...devices['iPhone SE (3rd gen)'] },
    },
    {
      name: 'Mobile Safari (iPhone 15)',
      use: { ...devices['iPhone 15'] },
    },
    {
      name: 'Mobile Chrome (Pixel 7)',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'Desktop Chrome',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm exec serve out -l 3100 --no-clipboard',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: !process.env.CI,
    timeout: 30 * 1000,
  },
});
