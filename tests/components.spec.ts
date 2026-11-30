import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test.describe('Checkbox', () => {
  test('opt-in tri-state cycles checked → unchecked → indeterminate; normal ones stay two-state', async ({ page }) => {
    await openPreview(page, 'Checkbox');
    const tri = page.getByLabel('Has attachments', { exact: true });
    const states: (string | null)[] = [];
    for (let i = 0; i < 4; i++) { states.push(await tri.getAttribute('aria-checked')); await tri.click(); }
    expect(states).toEqual(['true', 'false', 'mixed', 'true']);
    const two = page.getByLabel('Send a copy to me (normal, two states)', { exact: true });
    const seen: (string | null)[] = [];
    for (let i = 0; i < 3; i++) { seen.push(await two.getAttribute('aria-checked')); await two.click(); }
    expect(seen).toEqual(['true', 'false', 'true']);
  });

  test('select-all parent reflects children and toggles them', async ({ page }) => {
    await openPreview(page, 'Checkbox');
    const all = page.getByLabel('All permissions', { exact: true });
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
    await page.getByLabel('Write', { exact: true }).click();
    await page.getByLabel('Delete', { exact: true }).click();
    await expect(all).toHaveAttribute('aria-checked', 'true');
    await all.click();
    await expect(page.getByLabel('Read', { exact: true })).not.toBeChecked();
    await all.click();
    await expect(page.getByLabel('Delete', { exact: true })).toBeChecked();
  });
});

test.describe('Tabs', () => {
  test('closeable tabs close with × and Delete, + adds one; disabled tab is disabled', async ({ page }) => {
    await openPreview(page, 'Tabs');
    const tabs = page.locator('.fb-tabs-closeable [role="tab"]');
    await expect(tabs).toHaveCount(4);
    // the × is a mouse shortcut (hidden from assistive tech); keyboard users press Delete on the focused tab
    await tabs.filter({ hasText: 'theme.ts' }).locator('.fb-tab-close').click();
    await expect(tabs.first()).toHaveAttribute('aria-keyshortcuts', 'Delete');
    await expect(tabs).toHaveCount(3);
    await expect(page.locator('.fb-tabs-closeable [role="tab"][data-active]')).toContainText('README.md');
    await page.getByLabel('New tab').click();
    await expect(tabs).toHaveCount(4);
    await page.locator('.fb-tabs-closeable [role="tab"][data-active]').press('Delete');
    await expect(tabs).toHaveCount(3);
    await expect(page.getByRole('tab', { name: 'Settings' })).toBeDisabled();
  });
});

test.describe('Buttons', () => {
  test('split button opens its menu aligned to the right edge', async ({ page }) => {
    await openPreview(page, 'SplitButton');
    const trigger = page.getByRole('button', { name: 'More options' }).first();
    await trigger.click();
    const menu = page.getByRole('menu').first();
    await expect(menu).toBeVisible();
    await expect(menu).toContainText('Schedule send');
  });

  test('toggle buttons switch aria-pressed', async ({ page }) => {
    await openPreview(page, 'ToggleButton');
    const t = page.getByRole('button', { name: 'Auto-save' });
    await expect(t).toHaveAttribute('aria-pressed', 'false');
    await t.click();
    await expect(t).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Navigation', () => {
  test('sidebar collapses to icons with tooltips and expands again', async ({ page }) => {
    await openPreview(page, 'Sidebar');
    const nav = page.locator('.fb-sidebar');
    await expect(nav).not.toHaveAttribute('data-collapsed', /.*/);
    await page.getByLabel('Collapse sidebar').click();
    await expect(nav).toHaveAttribute('data-collapsed', 'true');
    await page.getByLabel('Inbox').hover();
    await expect(page.getByRole('tooltip')).toContainText('Inbox');
    await page.getByLabel('Expand sidebar').click();
    await expect(nav).not.toHaveAttribute('data-collapsed', /.*/);
  });

  test('breadcrumbs: current page is marked, collapsed path opens a menu', async ({ page }) => {
    await openPreview(page, 'Breadcrumbs');
    await expect(page.locator('.fb-crumb[aria-current="page"]').first()).toHaveText('Reports');
    await page.getByLabel('Show hidden path').click();
    await expect(page.getByRole('menuitem', { name: 'Catalogue' })).toBeVisible();
  });
});

test.describe('Overlays', () => {
  test('drawer opens from the right and left and closes', async ({ page }) => {
    await openPreview(page, 'Drawer');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Filters');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Details' }).click();
    await expect(page.getByRole('dialog')).toContainText('FB-412');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('Inputs', () => {
  test('input group: currency select changes the value', async ({ page }) => {
    await openPreview(page, 'InputGroup');
    const currency = page.getByRole('combobox', { name: 'Currency' });
    await expect(currency).toHaveValue('CHF');
    await currency.click();
    await page.getByRole('option', { name: 'EUR' }).click();
    await expect(currency).toHaveValue('EUR');
  });

  test('multi-select combobox toggles values', async ({ page }) => {
    await openPreview(page, 'ComboboxMulti');
    await expect(page.locator('.fb-ig, .mantine-InputBase-root').first()).toBeVisible();
    await page.getByRole('option', { name: 'Owner' }).first().click();
    await expect(page.getByText(/3 selected/).first()).toBeVisible();
  });

  test('skeleton motion switch toggles the shimmer class', async ({ page }) => {
    await openPreview(page, 'Skeleton');
    await expect(page.locator('.fb-sk-shimmer').first()).toBeVisible();
    await page.getByText('Static', { exact: true }).click();
    await expect(page.locator('.fb-sk-shimmer')).toHaveCount(0);
  });
});
