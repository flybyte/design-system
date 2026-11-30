import { defineConfig, devices } from '@playwright/test';

/**
 * Flybyte UI tests run against the built showcase (`npm run build` → dist/), served on :4173.
 *
 * Projects
 * - smoke: every preview and page renders without errors (desktop viewport).
 * - functional: behaviour, keyboard, patterns, site and consistency tests (desktop viewport).
 * - a11y: axe-core WCAG 2.2 AA checks on every preview and page (desktop viewport).
 * - visual-desktop / visual-tablet / visual-mobile: screenshot comparison against the baselines in
 *   tests/__screenshots__/<project>/. Baselines are only valid for the environment that made them, so they are
 *   created and compared inside the official Playwright Docker image (CI and `npm run test:docker`).
 *
 * Locally without the Playwright browsers installed, point PW_CHROMIUM_PATH at a Chrome/Chromium binary.
 */
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;
const browser = { launchOptions: { executablePath } };
const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...browser };

export default defineConfig({
  testDir: 'tests',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 4,  // GitHub's runners for public repos have 4 CPUs
  // In CI a missing baseline is an error; the "Update visual baselines" workflow (or --update-snapshots) creates them.
  updateSnapshots: process.env.CI ? 'none' : 'missing',
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css', maxDiffPixels: 50, threshold: 0.2 },
  },
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure', ...browser },
  webServer: { command: 'node tests/serve.mjs', url: 'http://localhost:4173/index.html', reuseExistingServer: !process.env.CI, timeout: 30_000 },
  projects: [
    { name: 'smoke', testMatch: /smoke\.spec\.ts/, use: desktop },
    { name: 'functional', testIgnore: /(visual|smoke|a11y)\.spec\.ts/, use: desktop },
    { name: 'a11y', testMatch: /a11y\.spec\.ts/, use: desktop },
    { name: 'visual-desktop', testMatch: /visual\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...browser } },
    { name: 'visual-tablet', testMatch: /visual\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 834, height: 1112 }, hasTouch: true, ...browser } },
    { name: 'visual-mobile', testMatch: /visual\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...browser } },
  ],
});
