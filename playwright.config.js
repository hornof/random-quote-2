import { defineConfig, devices } from '@playwright/test';

// One browser at one width (TDD, "Test plan"): Chromium at 375 x 667 px.
export default defineConfig({
  testDir: './tests/browser',
  timeout: 30_000,
  globalTimeout: 5 * 60_000,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
  },
  projects: [
    {
      name: 'chromium-375',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 667 } },
    },
  ],
  webServer: {
    command: 'python3 -m http.server 4173 --directory site',
    url: 'http://localhost:4173',
    timeout: 30_000,
    reuseExistingServer: !process.env.CI,
  },
});
