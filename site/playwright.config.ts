import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    // Optional: point CHROMIUM_PATH at a Chromium that is already installed,
    // for machines where `npx playwright install` is not wanted. CI leaves it unset.
    ...(process.env.CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } } : {}),
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  // Tests run against the built site, never the dev server.
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    // Astro starts its servers in the background when it detects an AI coding
    // agent, and the command then exits at once. Playwright needs it to stay.
    env: { ASTRO_PREVIEW_BACKGROUND: '0' },
  },
});
