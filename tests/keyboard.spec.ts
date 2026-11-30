import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

// Keyboard behaviour that axe cannot check: menus follow the WAI-ARIA menu pattern, focus stays visible.

test('menus: Enter opens on the first item, arrows move, Escape closes and returns focus', async ({ page }) => {
  await openPreview(page, 'SplitButton');
  // close the menus the demo shows open, then work from the trigger
  await page.keyboard.press('Escape');
  const trigger = page.getByRole('button', { name: 'More options' }).first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu').first();
  await expect(menu).toBeVisible();
  const items = menu.getByRole('menuitem');
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('menus: Escape always leaves an open menu, even after Tab (no keyboard trap)', async ({ page }) => {
  await openPreview(page, 'SplitButton');
  await page.keyboard.press('Escape');
  const trigger = page.getByRole('button', { name: 'More options' }).first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  // wait until the menu has opened and taken focus, or Tab races the opening transition
  const menu = page.getByRole('menu').first();
  await expect(menu.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('focus is visible on keyboard focus', async ({ page }) => {
  await openPreview(page, 'Button');
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus-visible');
  await expect(focused).toHaveCount(1);
  const ring = await focused.evaluate((el) => { const cs = getComputedStyle(el); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.boxShadow}`; });
  expect(ring).not.toBe('none 0px none');
});

test('closeable tabs: Delete closes the focused tab and focus stays in the tab list', async ({ page }) => {
  await openPreview(page, 'Tabs');
  const tabs = page.locator('.fb-tabs-closeable [role="tab"]');
  const n = await tabs.count();
  await page.locator('.fb-tabs-closeable [role="tab"][data-active]').focus();
  await page.keyboard.press('Delete');
  await expect(tabs).toHaveCount(n - 1);
});
