import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

// Phone variants: the mobile app at iPhone width. Tablets keep the desktop layout (last test).
test.describe('on phones', () => {
  test.use({ viewport: { width: 393, height: 852 } });
  const open = (page: any, name: string) => openPreview(page, name, 'light', undefined, 'mobile');

  test('dropdowns and menus open as bottom sheets', async ({ page }) => {
    await open(page, 'Select');
    await page.locator('.mantine-Select-input').first().click();
    const sheet = page.locator('.mantine-Select-dropdown').first();
    await expect(sheet).toBeVisible();
    // measured after the opening transition (it scales in)
    await expect.poll(async () => { const b = (await sheet.boundingBox())!; return [Math.round(b.x), Math.round(b.width), Math.round(b.y + b.height) >= 850]; }).toEqual([0, 393, true]);

    await open(page, 'SplitButton');
    await page.getByRole('button', { name: 'More options' }).first().click();
    const menu = page.getByRole('menu').first();
    await expect(menu).toBeVisible();
    await expect.poll(async () => Math.round((await menu.boundingBox())!.width)).toBe(393);
  });

  test('screens switch to their phone layout', async ({ page }) => {
    await open(page, 'DashboardScreen');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();

    await open(page, 'SettingsScreen');
    await page.getByRole('button', { name: /Security/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Security' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to Settings' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();

    await open(page, 'ChatScreen');
    await page.getByRole('button', { name: /Rotate API keys/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Rotate API keys' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to Chats' }).click();

    await open(page, 'WikiScreen');
    await page.getByRole('button', { name: 'Pages' }).click();
    await expect(page.getByRole('dialog', { name: 'Marketing space' })).toBeVisible();
  });

  test('patterns use their phone versions', async ({ page }) => {
    await open(page, 'MultiStepForm');
    await expect(page.getByText('Step 1 of 3')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Step 1 of 3' })).toBeVisible();

    await open(page, 'SavedViews');
    await expect(page.getByRole('combobox', { name: 'Saved view' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Saved views' })).toHaveCount(0);

    await open(page, 'PermissionDenied');
    await expect(page.locator('.fb-perm[data-phone]').first()).toBeVisible();

    await open(page, 'DiffViewer');
    await expect(page.getByRole('radiogroup', { name: 'Diff view' })).toHaveCount(0);
  });
});

test('tablets keep the desktop layout with touch sizes', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await openPreview(page, 'DashboardScreen', 'light', undefined, 'mobile');
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  const h = await page.locator('.mantine-Button-root').first().evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeGreaterThanOrEqual(44);
});
