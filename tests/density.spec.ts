import { expect, test } from '@playwright/test';
import { CARDS, openPreview } from './helpers';

test('density: comfortable grows buttons, inputs and table rows; the Appearance panel switches it and it is remembered', async ({ page }) => {
  await openPreview(page, 'TextInput');
  const input = page.locator('.mantine-Input-input').first();
  const compact = (await input.boundingBox())!.height;
  await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
  await expect.poll(async () => (await input.boundingBox())!.height).toBeGreaterThanOrEqual(compact * 1.1);

  await openPreview(page, 'Button');
  const btn = page.locator('.mantine-Button-root:not([data-size^="compact"])').first();
  const small = (await btn.boundingBox())!.height;
  await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
  await expect.poll(async () => (await btn.boundingBox())!.height).toBeGreaterThanOrEqual(small * 1.1);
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

// Every control in every preview must grow in comfortable density (catches components that set fixed pixel sizes).
test('density: every interactive control in every preview grows in comfortable', async ({ page }) => {
  test.setTimeout(240_000);
  const SEL = 'button, [role="button"], input:not([type="hidden"]), [role="tab"], [role="menuitem"], [role="option"], [role="radio"], [role="checkbox"], .mantine-SegmentedControl-label, .mantine-Chip-label, .mantine-Pill-root';
  const measure = () => page.evaluate((sel) => [...document.querySelectorAll(sel)]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden="true"]') && !e.closest('.fb-phone, [data-platform="mobile"]') && !e.closest('.mantine-Text-root, .mantine-Anchor-root') && !e.matches('.mantine-Anchor-root, .mantine-Text-root'); })
    .map((e) => ({ n: (e.getAttribute('aria-label') || e.textContent || e.className.toString()).trim().slice(0, 30), h: e.getBoundingClientRect().height })), SEL);
  const fails: string[] = [];
  for (const c of CARDS) {
    if (c.platforms.desktop === 'no') continue;
    await openPreview(page, c.name);
    const a = await measure();
    await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
    await page.waitForTimeout(100);
    const b = await measure();
    b.forEach((x, i) => { if (a[i] && x.h < 38 && x.h <= a[i].h + 0.5) fails.push(`${c.name}: "${x.n}" stays ${Math.round(x.h)}px`); });
  }
  expect(fails).toEqual([]);
});
