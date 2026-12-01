import { test } from '@playwright/test';
import { openPreview } from './helpers';
test.use({ viewport: { width: 393, height: 852 } });
const N = (process.env.SHOT || '').split(',');
for (const n of N) test(n, async ({ page }) => {
  await openPreview(page, n, 'light', undefined, 'mobile');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `/tmp/ph-${n}.png` });
});
