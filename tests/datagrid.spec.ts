import { expect, test, type Page } from '@playwright/test';
import { centre, openPreview } from './helpers';

const footer = (page: Page) => page.locator('.fb-grid-footer').first();
const bodyRows = (page: Page) => page.locator('.fb-grid-table tbody tr:not(.fb-grid-detail-row)');

test.describe('DataGrid', () => {
  test.beforeEach(async ({ page }) => { await openPreview(page, 'DataGrid'); });

  test('pagination with row numbers that continue across pages', async ({ page }) => {
    await expect(footer(page)).toContainText('Showing 1–20 of 87');
    await expect(bodyRows(page)).toHaveCount(20);
    await page.getByRole('button', { name: 'Page 2', exact: true }).click();
    await expect(bodyRows(page).first().locator('td').first()).toHaveText('21');
    await page.getByRole('combobox', { name: 'Rows per page' }).click();
    await page.getByRole('option', { name: '50' }).click();
    await expect(footer(page)).toContainText('Showing 1–50 of 87');
    await page.getByRole('switch', { name: 'Row numbers' }).click();
    await expect(page.locator('th[data-util="num"]')).toHaveCount(0);
  });

  test('sorting cycles and sets aria-sort', async ({ page }) => {
    const sort = page.getByLabel('Sort by Budget');
    await centre(sort);
    await sort.click();
    // numbers sort descending first, text ascending first (TanStack default); the second click flips the direction
    const th = page.locator('th', { has: sort });
    await expect(th).toHaveAttribute('aria-sort', /ascending|descending/);
    const dir1 = await th.getAttribute('aria-sort');
    const first = await bodyRows(page).first().innerText();
    await centre(sort);
    await sort.click();
    await expect(th).toHaveAttribute('aria-sort', dir1 === 'ascending' ? 'descending' : 'ascending');
    expect(await bodyRows(page).first().innerText()).not.toBe(first);
  });

  test('quick filter, advanced number filter, list filter, chips and clear all', async ({ page }) => {
    await page.getByLabel('Filter Project name').fill('portal');
    await expect(footer(page)).toContainText(/Showing 1–\d+ of \d+/);
    expect(Number((await footer(page).innerText()).match(/of (\d+)/)![1])).toBeLessThan(87);
    await expect(page.locator('.fb-grid-chip')).toContainText('contains “portal”');
    await page.getByLabel('Filter Project name').fill('');

    await centre(page.getByLabel('Filter options for Budget'));
    await page.getByLabel('Filter options for Budget').click();
    await page.getByRole('combobox', { name: 'Filter type' }).click();
    await page.getByRole('option', { name: 'Greater than', exact: true }).click();
    await page.getByLabel('Value').fill('100000');
    await page.getByRole('button', { name: 'Apply' }).click();
    const budgetCount = Number((await footer(page).innerText()).match(/of (\d+)/)![1]);
    expect(budgetCount).toBeLessThan(87);

    await centre(page.getByLabel('Filter Status'));
    await page.getByLabel('Filter Status').click();
    await page.locator('.mantine-Popover-dropdown').getByLabel('Active', { exact: true }).check();
    await page.getByRole('button', { name: 'Apply' }).click();
    const both = Number((await footer(page).innerText()).match(/of (\d+)/)![1]);
    expect(both).toBeLessThanOrEqual(budgetCount);
    await expect(page.locator('.fb-grid-chip')).toHaveCount(2);

    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(footer(page)).toContainText('of 87');
  });

  test('double-click editing saves with Enter and cancels with Escape; Hours are always inputs', async ({ page }) => {
    const name = page.locator('[aria-label^="Project name:"]').first();
    await name.dblclick();
    const input = page.getByRole('textbox', { name: 'Project name, row 1' });
    await input.fill('Renamed project');
    await input.press('Enter');
    await expect(page.locator('.fb-grid-table')).toContainText('Renamed project');
    await page.locator('[aria-label^="Project name:"]').first().dblclick();
    await page.getByRole('textbox', { name: 'Project name, row 1' }).fill('Should not stick');
    await page.keyboard.press('Escape');
    await expect(page.locator('.fb-grid-table')).not.toContainText('Should not stick');
    await expect(page.locator('[aria-label^="Hours (editable), row"]')).toHaveCount(20);
  });

  test('detail panel, pinning, resizing, column chooser, selection', async ({ page }) => {
    await page.getByLabel('Expand details').first().click();
    await expect(page.locator('.fb-grid-detail')).toContainText('Hours logged this week');

    await page.getByLabel('Sort by Assignee').hover();
    await page.getByLabel('Pin Assignee left').click();
    await expect(page.locator('thead tr').first().locator('th[data-pin="left"]')).toHaveCount(4);

    const handle = page.getByLabel('Resize Assignee');
    const w0 = Number(await handle.getAttribute('aria-valuenow'));
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', String(w0 + 10));

    await page.getByRole('button', { name: 'Columns' }).click();
    await page.getByRole('checkbox', { name: 'Category' }).uncheck();
    await expect(page.getByLabel('Sort by Category')).toHaveCount(0);
    // click alternatives to dragging (WCAG 2.5.7): width and order from the column's menu
    await page.getByRole('button', { name: 'Category column options' }).click();
    await page.getByRole('menuitem', { name: 'Wider' }).click();
    await page.getByRole('checkbox', { name: 'Category' }).check();
    const catHandle = page.getByRole('separator', { name: 'Resize Category' });
    await expect(catHandle).toHaveAttribute('aria-valuenow', /\d+/);
    const wCat = Number(await catHandle.getAttribute('aria-valuenow'));
    await page.getByRole('button', { name: 'Category column options' }).click();
    await page.getByRole('menuitem', { name: 'Narrower' }).click();
    await expect(catHandle).toHaveAttribute('aria-valuenow', String(wCat - 40));
    await page.keyboard.press('Escape');

    await page.getByLabel('Select all rows').check();
    await expect(footer(page)).toContainText('87 selected');
    await expect(page.locator('.fb-grid-toolbar').getByRole('button', { name: /Delete 87/ })).toBeVisible();
  });
});

test.describe('DataGridTree', () => {
  test('aligned tree rows expand, infinite loading adds the next batch', async ({ page }) => {
    await openPreview(page, 'DataGridTree');
    const rows = bodyRows(page);
    const before = await rows.count();
    await page.locator('.fb-grid-expander').first().click();
    await expect.poll(() => rows.count()).toBeGreaterThan(before);
    await expect(page.locator('tr[data-depth="1"]').first()).toBeVisible();
    await expect(footer(page)).toContainText('Loaded 15 of 60');
    await page.locator('.fb-grid-scroll').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await expect(footer(page)).toContainText('Loaded 30 of 60', { timeout: 5000 });
  });
});
