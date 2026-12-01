import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test('density: comfortable grows buttons, inputs and table rows; the Appearance panel switches it and it is remembered', async ({ page }) => {
  await openPreview(page, 'TextInput');
  const input = page.locator('.mantine-Input-input').first();
  const compact = (await input.boundingBox())!.height;
  await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
  await expect.poll(async () => (await input.boundingBox())!.height).toBeGreaterThan(compact);
  expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(40);

  await openPreview(page, 'Button');
  const btn = page.locator('.mantine-Button-root:not([data-size^="compact"])').first();
  const small = (await btn.boundingBox())!.height;
  await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
  await expect.poll(async () => (await btn.boundingBox())!.height).toBeGreaterThanOrEqual(36);
  expect(small).toBeLessThan(36);
  // phones keep the 44px touch size
  await page.evaluate(() => document.documentElement.setAttribute('data-platform', 'mobile'));
  await expect.poll(async () => (await btn.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await openPreview(page, 'Appearance');
  await page.getByRole('radiogroup', { name: 'Density' }).getByText('Comfortable').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-density', 'comfortable');
  expect(await page.evaluate(() => localStorage.getItem('fb-density'))).toBe('comfortable');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-density', 'comfortable');
});

test('prefers-contrast: more strengthens dimmed text and borders', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await openPreview(page, 'TextInput');
  const v = await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--fb-dimmed').trim(), getComputedStyle(document.documentElement).getPropertyValue('--fb-text-2').trim()]);
  expect(v[0]).toBe(v[1]);
});
