import { test } from '@playwright/test';
import { openPreview } from './helpers';
const names = (process.env.SHOT || '').split(',');
for (const theme of ['dark', 'light'] as const) for (const n of names) test(`${n} ${theme}`, async ({ page }) => {
  await openPreview(page, n, theme);
  await page.screenshot({ path: `/tmp/shot-${n}-${theme}.png`, fullPage: true });
});
