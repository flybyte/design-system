import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test.describe('Chat', () => {
  test('approval runs the pending tool and streams the answer', async ({ page }) => {
    await openPreview(page, 'Chat');
    await expect(page.getByText('Needs your approval', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Approve and run' }).click();
    await expect(page.getByText('Needs your approval', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('log', { name: 'Conversation' })).toContainText('The deploy is running', { timeout: 8000 });
  });

  test('Enter sends, Shift+Enter adds a line, Stop ends a running answer', async ({ page }) => {
    await openPreview(page, 'Chat');
    const box = page.getByRole('textbox', { name: 'Message' });
    await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
    await box.fill('Status of');
    await box.press('Shift+Enter');
    await box.pressSequentially('billing');
    await expect(box).toHaveValue('Status of\nbilling');
    await box.press('Enter');
    await expect(box).toHaveValue('');
    const stop = page.getByRole('button', { name: 'Stop' });
    await expect(stop).toBeVisible();
    await stop.click();
    await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
  });

  test('reasoning is collapsed until opened', async ({ page }) => {
    await openPreview(page, 'Chat');
    const toggle = page.getByRole('button', { name: 'Reasoning' });
    await toggle.scrollIntoViewIfNeeded();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });
});

test('ContextMenu opens on right-click and from the keyboard', async ({ page }) => {
  await openPreview(page, 'ContextMenu');
  await page.getByLabel('design-tokens.json, 24 KB').click({ button: 'right' });
  await expect(page.getByRole('menu')).toContainText('design-tokens.json');
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await expect(page.getByText('Last action: Rename · design-tokens.json')).toBeVisible();
  await page.getByLabel('release-notes.md, 6 KB').focus();
  await page.keyboard.press('Shift+F10');
  await expect(page.getByRole('menu')).toContainText('release-notes.md');
  // wait until the menu has taken focus, or Escape races the opening and focus has nowhere to return from
  await expect(page.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.getByLabel('release-notes.md, 6 KB')).toBeFocused();
});

test('Banner: dismissible ones close, error stays', async ({ page }) => {
  await openPreview(page, 'Banner');
  await expect(page.locator('.fb-banner')).toHaveCount(4);
  await page.getByRole('button', { name: 'Dismiss' }).first().click();
  await expect(page.locator('.fb-banner')).toHaveCount(3);
  await expect(page.getByRole('alert')).toContainText('build servers');
});

test('TagsInput: Enter and separators create tokens, invalid email is named', async ({ page }) => {
  await openPreview(page, 'TagsInput');
  const invite = page.locator('input[placeholder="name@company.com"]');
  await invite.click();
  await invite.pressSequentially('jo@flybyte.io,not-an-email,');
  await expect(page.locator('.mantine-Pill-label', { hasText: 'jo@flybyte.io' })).toBeVisible();
  await expect(page.getByText('Not an email address: not-an-email')).toBeVisible();
});

test('LogStream: lines arrive, filter narrows them, pause stops them', async ({ page }) => {
  await openPreview(page, 'LogStream');
  const log = page.getByRole('log', { name: 'Deploy log' });
  await expect(log.locator('.fb-log-line')).not.toHaveCount(0);
  await expect.poll(() => log.locator('.fb-log-line').count(), { timeout: 8000 }).toBeGreaterThan(6);
  await page.getByRole('button', { name: 'Pause' }).click();
  const n = await log.locator('.fb-log-line').count();
  await page.waitForTimeout(1200);
  expect(await log.locator('.fb-log-line').count()).toBe(n);
  await page.getByRole('textbox', { name: 'Filter log' }).fill('migration');
  await expect(log.locator('mark').first()).toHaveText(/migration/i);
});

test('DiffViewer: counts and both views', async ({ page }) => {
  await openPreview(page, 'DiffViewer');
  await expect(page.locator('.fb-diff-stat[data-kind="add"]')).toHaveText('+3');
  await expect(page.locator('.fb-diff-stat[data-kind="del"]')).toHaveText('−2');
  const firstChange = page.locator('.fb-diff-table tr[data-kind]:not([data-kind="same"])').first();
  await expect(firstChange).toHaveAttribute('data-kind', 'del');
  await page.getByText('Side by side').click();
  await expect(page.getByRole('table', { name: 'Changes, side by side' })).toBeVisible();
});

test('StatusTime: timestamps are relative with an exact time, timer ticks', async ({ page }) => {
  await openPreview(page, 'StatusTime');
  await expect(page.locator('time').first()).toHaveText('just now');
  await expect(page.locator('time[datetime]')).toHaveCount(6);
  const timer = page.getByRole('timer');
  const t1 = await timer.textContent();
  await expect.poll(() => timer.textContent(), { timeout: 3000 }).not.toBe(t1);
});

test('SettingsScreen: editing shows the save bar, saving hides it', async ({ page }) => {
  await openPreview(page, 'SettingsScreen');
  await expect(page.getByText('You have unsaved changes.')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'First name' }).fill('Mira');
  await expect(page.getByText('You have unsaved changes.')).toBeVisible();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('You have unsaved changes.')).toHaveCount(0);
  await page.getByRole('link', { name: 'Security' }).or(page.getByText('Security', { exact: true })).first().click();
  await expect(page.getByRole('heading', { name: 'Security' })).toBeVisible();
});

test('agent index lists every component', async ({ request }) => {
  const res = await request.get('/components.json');
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  expect(json.components.length).toBeGreaterThan(90);
  const chat = json.components.find((c: { name: string }) => c.name === 'Chat');
  expect(chat.hasDoDont && chat.hasAccessibility).toBeTruthy();
  expect(chat.source).toContain('code/extras.tsx');
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('## Components');
});
