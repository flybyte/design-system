import { expect, test } from '@playwright/test';
import { openSite } from './helpers';

test.describe('showcase chrome', () => {
  test('defaults to light, sun/moon switch changes page and preview and is remembered', async ({ page }) => {
    await page.goto('/components/Button.html');
    const html = page.locator('html');
    const frameHtml = page.frameLocator('iframe').locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(frameHtml).toHaveAttribute('data-theme', 'light');
    await page.locator('[data-theme-set="dark"]').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(frameHtml).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('[data-theme-set="dark"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('accent picker recolours previews, darker checkbox swaps to 11–19, choice persists', async ({ page }) => {
    await openSite(page, '/components/Button.html');
    const filled = page.frameLocator('iframe').locator('[data-variant="filled"]').first();
    const before = await filled.evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.locator('#accent-btn').click();
    await expect(page.locator('[data-set="base"] .accent-sw')).toHaveCount(9);
    await page.locator('[data-accent="fbBlue"]').click();
    await expect(page.locator('#accent-btn')).toContainText('6 · Blue');
    await expect.poll(() => filled.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(before);
    await page.locator('#accent-deep').check();
    await expect(page.locator('#accent-btn')).toContainText('16 · Blue deep');
    await expect(page.locator('[data-set="deep"]')).toBeVisible();
    await page.goto('/components/Switch.html');
    await expect(page.locator('#accent-btn')).toContainText('16 · Blue deep');
  });

  test('asset URLs are versioned (no stale browser cache after a deploy)', async ({ page }) => {
    await page.goto('/preview.html?c=Button');
    const src = await page.locator('script[src*="bundle.js"]').getAttribute('src');
    expect(src).toMatch(/bundle\.js\?v=[0-9a-f]{10}$/);
  });

  test('header sections: Docs, Components, Templates; the sidebar lists only the current section', async ({ page }) => {
    const sections = page.getByRole('navigation', { name: 'Sections' });
    await page.goto('/index.html');
    await expect(sections.getByRole('link')).toHaveText(['Docs', 'Components', 'Templates']);
    await expect(sections.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('aside.side').getByRole('link', { name: 'Foundations' })).toBeVisible();
    await expect(page.locator('aside.side').getByRole('link', { name: 'Button', exact: true })).toHaveCount(0);

    await sections.getByRole('link', { name: 'Components' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Components');
    await expect(page.locator('aside.side').getByRole('link', { name: 'Button', exact: true })).toBeVisible();
    await expect(page.locator('aside.side').getByRole('link', { name: 'DashboardScreen' })).toHaveCount(0);

    await page.goto('/components/DashboardScreen.html');
    await expect(sections.getByRole('link', { name: 'Templates' })).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('aside.side').getByRole('link', { name: 'DashboardScreen' })).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('aside.side').getByRole('link', { name: 'MasterDetail' })).toBeVisible();
  });

  test('search: / focuses it, results are a listbox, Enter opens the first result', async ({ page }) => {
    await page.goto('/index.html');
    await page.keyboard.press('/');
    const box = page.getByRole('combobox', { name: 'Search components and guides' });
    await expect(box).toBeFocused();
    await box.fill('approval');
    await expect(page.getByRole('listbox', { name: 'Results' }).getByRole('option').first()).toContainText('ApprovalRequest');
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    await box.press('Enter');
    await expect(page).toHaveURL(/components\/ApprovalRequest\.html$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Beta');
  });

  test('component pages show the API read from the source', async ({ page }) => {
    await page.goto('/components/ToolExecution.html');
    const api = page.getByRole('region', { name: 'API' });
    await expect(api.getByRole('table').first()).toContainText('defaultOpen');
    await expect(api.getByRole('table').first()).toContainText('Tool identifier, shown in mono');
  });

  test('skip link moves focus to the content', async ({ page }) => {
    await page.goto('/components/Button.html');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#content')).toBeFocused();
  });

  test('start page shows the hero and the guide', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('.hero h1')).toHaveText('Flybyte UI');
    await expect(page.locator('.content')).toContainText('interface language for every Flybyte product.');
  });
});
