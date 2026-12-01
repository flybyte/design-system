import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { CARDS, openPreview, openSite } from './helpers';

/**
 * Visual regression: each screenshot is compared with its baseline in tests/__screenshots__/<project>/.
 * - visual-desktop: every component preview in light and dark, plus the showcase pages.
 * - visual-tablet / visual-mobile: the showcase pages (the responsive layouts).
 * - visual-mobile also: every component that adapts on phones (mobile "adapt"), in the mobile app at 393px, light.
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
  { name: 'foundations', url: '/foundations.html' },
  { name: 'page-chat-template', url: '/components/ChatScreen.html' },
  { name: 'components-overview', url: '/components.html' },
  { name: 'templates-overview', url: '/templates.html' },
];

test.beforeEach(async ({ page }, info) => {
  // Same picture on every run: a fixed clock (relative times, timers, date presets) and live demos frozen.
  await page.clock.setFixedTime(new Date('2026-11-30T09:00:00Z'));
  await page.addInitScript(() => { (window as any).FLYBYTE_STILL = true; });
  const dir = path.join(process.cwd(), 'tests', '__screenshots__', info.project.name);
  const updating = info.config.updateSnapshots === 'all' || info.config.updateSnapshots === 'changed';
  test.skip(!updating && !fs.existsSync(dir), `No baselines for ${info.project.name} yet: run the "Update visual baselines" workflow.`);
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(`pages (${theme})`, () => {
    for (const p of PAGES) {
      test(p.name, async ({ page }, info) => {
        await openSite(page, p.url, theme);
        await page.waitForTimeout(300);
        const file = `page-${p.name}-${theme}.png`;
        test.skip(info.config.updateSnapshots === 'none' && !fs.existsSync(path.join(process.cwd(), 'tests', '__screenshots__', info.project.name, file)), `No baseline for ${file} yet`);
        await expect(page).toHaveScreenshot(file, { fullPage: true });
      });
    }
  });

  test.describe(`components (${theme})`, () => {
    for (const card of CARDS) {
      test(card.name, async ({ page }, info) => {
        test.skip(info.project.name !== 'visual-desktop', 'Component previews are compared at desktop size only.');
        await page.setViewportSize({ width: card.preview.wide ? 1320 : 1000, height: card.preview.height + 40 });
        await openPreview(page, card.name, theme);
        await page.waitForTimeout(300);
        const file = `component-${card.name}-${theme}.png`;
        // A component added after the baselines were made has no master yet: skip it (reported) instead of failing.
        test.skip(info.config.updateSnapshots === 'none' && !fs.existsSync(path.join(process.cwd(), 'tests', '__screenshots__', info.project.name, file)), `No baseline for ${file} yet`);
        await expect(page).toHaveScreenshot(file, { fullPage: true });
      });
    }
  });
}

// Phone variants: components that change on phones, rendered as the mobile app at iPhone width.
test.describe('components on phones (light)', () => {
  for (const card of CARDS.filter((c) => c.platforms.mobile === 'adapt')) {
    test(card.name, async ({ page }, info) => {
      test.skip(info.project.name !== 'visual-mobile', 'Phone variants are compared at phone size only.');
      await page.setViewportSize({ width: 393, height: Math.max(card.preview.height + 40, 600) });
      await openPreview(page, card.name, 'light', undefined, 'mobile');
      await page.waitForTimeout(300);
      const file = `phone-${card.name}.png`;
      test.skip(info.config.updateSnapshots === 'none' && !fs.existsSync(path.join(process.cwd(), 'tests', '__screenshots__', info.project.name, file)), `No baseline for ${file} yet`);
      await expect(page).toHaveScreenshot(file, { fullPage: true });
    });
  }
});
