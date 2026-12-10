import { defineConfig, devices } from '@playwright/test';

/**
 * Visual check: smoke tests and screenshots of the key pages, run against a built site.
 * CI (.github/workflows/visual.yml) builds main and this branch, takes main's screenshots as the baseline,
 * then compares. Locally: `npm run build`, then `npm run test:visual` (the first run records a baseline).
 * SITE_DIR picks the built folder to serve (default dist).
 */
const PORT = 4400;
// BASE_URL points the tests at a running site instead (the live check: .github/workflows/live-check.yml).
const LIVE = process.env.BASE_URL;
// On the live site, our browsers say who they are, like the page crawler (scripts/live-pages.mjs), so our own checks
// can be filtered out of Cloudflare's traffic analytics with one filter: user agent does not contain "AIToolVerse".
const tagged = (userAgent: string) => (LIVE ? { userAgent: `${userAgent} AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/about/)` } : {});

export default defineConfig({
  testDir: 'tests/visual',
  // Baselines are never committed: CI makes them fresh from main on the same machine, so fonts match.
  snapshotPathTemplate: '.visual-baseline/{projectName}/{arg}{ext}',
  outputDir: 'test-results',
  fullyParallel: true,
  workers: process.env.CI ? 4 : undefined,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['json', { outputFile: 'test-results/results.json' }]],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  use: {
    baseURL: LIVE || `http://127.0.0.1:${PORT}`,
    reducedMotion: 'reduce',
    colorScheme: 'dark',
    locale: 'en-GB',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, ...tagged(devices['Desktop Chrome'].userAgent) } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...tagged(devices['Pixel 7'].userAgent) } },
  ],
  webServer: LIVE
    ? undefined
    : {
        command: 'node scripts/serve-dist.mjs',
        url: `http://127.0.0.1:${PORT}/`,
        env: { PORT: String(PORT), SITE_DIR: process.env.SITE_DIR || 'dist' },
        reuseExistingServer: !process.env.CI,
      },
});
