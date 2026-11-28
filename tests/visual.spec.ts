import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { CARDS, openPreview, openSite } from './helpers';

/**
 * Visual regression: each screenshot is compared with its baseline in tests/__screenshots__/<project>/.
 * - visual-desktop: every component preview in light and dark, plus the showcase pages.
 * - visual-tablet / visual-mobile: the showcase pages (the responsive layouts).
 * Baselines are made by the "Update visual baselines" workflow (or `npm run test:docker:update`), inside the
 * same Playwright Docker image that CI compares in. Without baselines for a project the tests are skipped.
 */
const PAGES: { name: string; url: string }[] = [
  { name: 'start', url: '/index.html' },
  { name: 'theming', url: '/theming.html' },
  { name: 'tokens', url: '/tokens.html' },
  { name: 'page-button', url: '/components/Button.html' },
  { name: 'page-datagrid', url: '/components/DataGrid.html' },
  { name: 'page-sidebar', url: '/components/Sidebar.html' },
];

test.beforeEach(async ({}, info) => {
  const dir = path.join(process.cwd(), 'tests', '__screenshots__', info.project.name);
  const updating = info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed';
  test.skip(!updating && !fs.existsSync(dir), `No baselines for ${info.project.name} yet: run the "Update visual baselines" workflow.`);
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(`pages (${theme})`, () => {
    for (const p of PAGES) {
      test(p.name, async ({ page }) => {
        await openSite(page, p.url, theme);
        await page.waitForTimeout(300);
        await expect(page).toHaveScreenshot(`page-${p.name}-${theme}.png`, { fullPage: true });
      });
    }
  });

  test.describe(`components (${theme})`, () => {
    for (const card of CARDS) {
      test(card.name, async ({ page }, info) => {
        test.skip(info.project.name !== 'visual-desktop', 'Component previews are compared at desktop size only.');
        await page.setViewportSize({ width: card.wide ? 1320 : 1000, height: card.height + 40 });
        await openPreview(page, card.name, theme);
        await page.waitForTimeout(300);
        await expect(page).toHaveScreenshot(`component-${card.name}-${theme}.png`, { fullPage: true });
      });
    }
  });
}
