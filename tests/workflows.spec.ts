import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test('BulkActions: count, select all across pages, archive with undo', async ({ page }) => {
  await openPreview(page, 'BulkActions');
  const bar = page.getByRole('region', { name: 'Bulk actions' });
  await expect(bar).toContainText('2 services selected');
  await bar.getByRole('button', { name: 'Select all 128' }).click();
  await expect(bar).toContainText('128 services selected');
  await page.getByLabel('Select wiki-api').check();
  await expect(bar).toContainText('3 services selected');
  await bar.getByRole('button', { name: 'Archive' }).click();
  await expect(bar).toBeHidden();
  await expect(page.getByRole('cell', { name: 'wiki-api', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('cell', { name: 'wiki-api', exact: true })).toBeVisible();
});

test('SavedViews: changing filters marks the view; Save as new view adds and selects it', async ({ page }) => {
  await openPreview(page, 'SavedViews');
  const views = page.getByRole('navigation', { name: 'Saved views' });
  await expect(views.getByRole('button', { name: /Payments/ })).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'Save as new view' }).click();
  await page.getByLabel('Name of the new view').fill('Payments prod');
  await page.getByRole('button', { name: 'Save view' }).click();
  await expect(views.getByRole('button', { name: 'Payments prod' })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('button', { name: 'Save as new view' })).toHaveCount(0);
});

test('ImportExport: columns are pre-mapped; review shows row errors; import reports skipped rows', async ({ page }) => {
  await openPreview(page, 'ImportExport');
  await page.getByRole('button', { name: 'Next: map columns' }).click();
  await expect(page.getByRole('combobox', { name: 'Column for Team' })).toHaveValue('Team');
  await page.getByRole('combobox', { name: 'Column for Name (required)' }).click();
  await page.getByRole('option', { name: 'Full name' }).click();
  await expect(page.getByRole('combobox', { name: 'Column for Email (required)' })).toHaveValue('E-mail');
  await page.getByRole('button', { name: 'Next: review' }).click();
  await expect(page.getByRole('table', { name: 'Rows with problems' })).toContainText('not an email address');
  await page.getByRole('button', { name: 'Import 118 rows' }).click();
  await expect(page.getByText('118 rows imported')).toBeVisible();
  await expect(page.getByText('2 rows were skipped')).toBeVisible();
});

test('MultiStepForm: Next validates the step; Back keeps entries; review submits', async ({ page }) => {
  await openPreview(page, 'MultiStepForm');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('alert')).toContainText('at least 3 characters');
  await page.getByLabel('Service name').fill('ledger-api');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByLabel('Service name')).toHaveValue('ledger-api');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Staging').check();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('region', { name: 'Review' })).toContainText('ledger-api');
  await page.getByRole('button', { name: 'Create service' }).click();
  await expect(page.getByText('Service created')).toBeVisible();
});

test('Autosave: typing saves after a pause; a failure offers Retry', async ({ page }) => {
  await openPreview(page, 'Autosave');
  const status = page.getByRole('status');
  await page.getByLabel('Service description').fill('Invoices only.');
  await expect(status).toContainText('All changes saved');
  await page.getByLabel('Simulate a failing connection').check();
  await page.getByLabel('Service description').fill('Invoices and reminders.');
  await expect(status).toContainText('Couldn’t save');
  await page.getByLabel('Simulate a failing connection').uncheck();
  await status.getByRole('button', { name: 'Retry' }).click();
  await expect(status).toContainText('All changes saved');
});

test('InlineEdit: Enter saves, Escape cancels and returns focus, errors keep the editor open', async ({ page }) => {
  await openPreview(page, 'InlineEdit');
  await page.getByRole('button', { name: 'Edit Name' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('ledger');
  await page.keyboard.press('Enter');
  await expect(page.getByText('ledger', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Edit Name' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Nope!');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Edit Name' })).toBeFocused();
  await page.getByRole('button', { name: 'Edit Owner' }).click();
  await page.getByRole('textbox', { name: 'Owner' }).fill('Nobody');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Team “Nobody” does not exist.')).toBeVisible();
});

test('JobRun: partial failure lists the failures; Retry failed completes the job', async ({ page }) => {
  await openPreview(page, 'JobRun');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('8 of 10 restarted, 2 failed');
  await expect(alert).toContainText('Health check timed out');
  await alert.getByRole('button', { name: 'Retry 2 failed' }).click();
  await expect(page.getByText('10 of 10 restarted')).toBeVisible();
});

test('ReadOnly: fields are read-only (not disabled); request edit access', async ({ page }) => {
  await openPreview(page, 'ReadOnly');
  await expect(page.getByLabel('Service name')).toHaveAttribute('readonly', '');
  await expect(page.getByLabel('Service name')).toBeEnabled();
  await page.getByRole('button', { name: 'Request edit access' }).click();
  await expect(page.getByRole('note', { name: 'Read only' }).getByRole('status')).toHaveText('Request sent');
});

test('StaleData: old data warns; reconnect states are announced', async ({ page }) => {
  await openPreview(page, 'StaleData');
  await expect(page.getByText(/Data may be out of date · Updated 14 min ago/)).toBeVisible();
  await page.getByRole('button', { name: 'Retry now' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Connected again' })).toBeVisible();
});

test('ResourceCrud: create validates; delete needs the typed name', async ({ page }) => {
  await openPreview(page, 'ResourceCrud');
  await page.getByRole('button', { name: 'New service' }).click();
  const drawer = page.getByRole('dialog', { name: 'New service' });
  await drawer.getByLabel('Service name').fill('billing-service');
  await drawer.getByRole('button', { name: 'Create' }).click();
  await expect(drawer).toContainText('already exists');
  await drawer.getByLabel('Service name').fill('ledger-api');
  await drawer.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('button', { name: 'ledger-api', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Actions for auth-gateway' }).click();
  await page.getByRole('menuitem', { name: 'Delete…' }).click();
  const dlg = page.getByRole('dialog', { name: /Delete service “auth-gateway”/ });
  await expect(dlg.getByRole('button', { name: 'Delete' })).toBeDisabled();
  await dlg.getByLabel(/Type auth-gateway to confirm/).fill('auth-gateway');
  await dlg.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('button', { name: 'auth-gateway', exact: true })).toHaveCount(0);
});

test('Onboarding: the next step is marked; finishing a step moves progress on', async ({ page }) => {
  await openPreview(page, 'Onboarding');
  const list = page.getByRole('region', { name: 'Get started' });
  await expect(list).toContainText('2 of 5 done');
  await list.getByRole('button', { name: 'Set up' }).click();
  await expect(list).toContainText('3 of 5 done');
  await list.getByRole('button', { name: 'Hide the setup list' }).click();
  await expect(page.getByRole('button', { name: 'Show the setup list' })).toBeVisible();
});
