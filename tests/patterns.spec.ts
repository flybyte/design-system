import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test('MasterDetail: selecting moves aria-current; on phones the detail replaces the list and Back returns', async ({ page }) => {
  await openPreview(page, 'MasterDetail');
  const desk = page.getByRole('navigation', { name: 'Tickets', exact: true });
  await desk.getByRole('button', { name: /SUP-1039/ }).click();
  await expect(desk.getByRole('button', { name: /SUP-1039/ })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('heading', { name: 'Export to CSV misses the notes column' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Tickets (phone)' }).getByRole('button', { name: /SUP-1042/ }).click();
  await expect(page.getByRole('button', { name: 'Tickets', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tickets', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Tickets (phone)' })).toBeVisible();
});

test('UnsavedChanges: save bar appears; leaving asks; Keep editing keeps, Discard leaves', async ({ page }) => {
  await openPreview(page, 'UnsavedChanges');
  await page.getByLabel('Service name').fill('Billing API');
  const bar = page.getByRole('region', { name: 'Unsaved changes' });
  await expect(bar).toBeVisible();
  await page.getByRole('button', { name: 'Members' }).click();
  const dialog = page.getByRole('dialog', { name: 'Discard unsaved changes?' });
  await dialog.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Service name')).toHaveValue('Billing API');
  await page.getByRole('button', { name: 'Members' }).click();
  await page.getByRole('dialog', { name: 'Discard unsaved changes?' }).getByRole('button', { name: 'Discard changes' }).click();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  await expect(bar).toBeHidden();
});

test('ErrorRetry: details disclose the request; Try again loads the data', async ({ page }) => {
  await openPreview(page, 'ErrorRetry');
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.getByText('request 7f3a-92c1')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Revenue this month')).toBeVisible();
});

test('PermissionDenied: request access; disabled control explains why until allowed', async ({ page }) => {
  await openPreview(page, 'PermissionDenied');
  await page.getByRole('button', { name: 'Request access' }).click();
  await expect(page.getByText(/Request sent to/)).toBeVisible();
  const del = page.getByRole('button', { name: 'Delete project' });
  await expect(del).toBeDisabled();
  await expect(page.locator('.fb-perm')).toHaveAccessibleDescription('Only workspace admins can delete projects.');
  await page.getByRole('switch', { name: 'Signed in as an admin' }).click();
  await expect(del).toBeEnabled();
});

test('SearchFilters: chips, add/remove filters, search, empty result', async ({ page }) => {
  await openPreview(page, 'SearchFilters');
  const count = page.getByRole('status').filter({ hasText: /result/ });
  await expect(count).toHaveText('3 results');
  await page.getByRole('button', { name: 'Remove filter Status: Open' }).click();
  await expect(count).toHaveText('5 results');
  await page.getByRole('button', { name: 'Add filter' }).click();
  await page.getByRole('menuitem', { name: 'High' }).click();
  await expect(count).toHaveText('2 results');
  await page.getByLabel('Search tickets').fill('zzz');
  await expect(page.getByText('No tickets match')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  await expect(count).toHaveText('5 results');
});

test('Shortcuts: a single key runs its action outside fields; ? opens the list', async ({ page }) => {
  await openPreview(page, 'Shortcuts');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('n');
  await expect(page.getByText('N → new ticket')).toBeVisible();
  await page.keyboard.press('Shift+?');
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
});

test('OfflineUndo: offline banner; archive then Undo restores the row', async ({ page }) => {
  await openPreview(page, 'OfflineUndo');
  await expect(page.getByText("You're offline.")).toBeVisible();
  await page.getByRole('switch', { name: 'Online' }).click();
  await expect(page.getByText('Back online.')).toBeVisible();
  const row = page.locator('.fb-row-line', { hasText: 'SSO login loops on Safari' });
  await row.getByRole('button', { name: 'Archive' }).click();
  await expect(row).toHaveCount(0);
  const toast = page.getByRole('alert').filter({ hasText: 'was archived' });
  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(row).toBeVisible();
});
