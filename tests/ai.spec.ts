import { expect, test } from '@playwright/test';
import { openPreview } from './helpers';

test('Message: turns are named articles; citations are named links; error offers Retry', async ({ page }) => {
  await openPreview(page, 'Message');
  await expect(page.getByRole('article', { name: 'You, 14:02' })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Ops agent, 14:02' }).getByRole('link', { name: /^Source 1: CI run #4812/ })).toBeVisible();
  await expect(page.getByRole('note', { name: 'System' })).toContainText('read access');
  await expect(page.locator('.fb-msg[data-status="streaming"]')).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('alert').filter({ hasText: 'did not respond' }).getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('PromptInput: Send waits for uploads; Enter sends and Send turns into Stop; Shift+Enter adds a line', async ({ page }) => {
  await openPreview(page, 'PromptInput');
  const send = page.getByRole('button', { name: 'Send message' });
  await expect(send).toBeDisabled(); // architecture.png is still uploading
  await page.getByRole('button', { name: 'Remove architecture.png' }).click();
  await expect(send).toBeEnabled();
  const box = page.getByRole('textbox', { name: 'Message' });
  await box.press('Shift+Enter');
  await expect(box).toHaveValue(/\n/);
  await box.press('Enter');
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(box).toHaveValue('');
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(send).toBeVisible();
});

test('ToolExecution: header discloses input and output; state is text', async ({ page }) => {
  await openPreview(page, 'ToolExecution');
  const head = page.getByRole('button', { name: /Open a pull request/ });
  await expect(head).toHaveAttribute('aria-expanded', 'false');
  await expect(head).toContainText('Failed');
  await head.click();
  await expect(head).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Branch protection: the token cannot push')).toBeVisible();
  await expect(page.getByText('Waiting for approval')).toBeVisible();
});

test('ApprovalRequest: Approve replaces the buttons with the outcome', async ({ page }) => {
  await openPreview(page, 'ApprovalRequest');
  const req = page.getByRole('region', { name: 'Deploy billing-service 2.19.0 to production' });
  await req.getByRole('button', { name: 'Approve and deploy' }).click();
  await expect(req.getByRole('status')).toHaveText('Approved. The agent continues.');
  await expect(req.getByRole('button')).toHaveCount(0);
});

test('AgentPlan: the running step is the current step; a proposed plan can be run', async ({ page }) => {
  await openPreview(page, 'AgentPlan');
  const plan = page.getByRole('region', { name: 'Plan', exact: true });
  await expect(plan.locator('li[aria-current="step"]')).toContainText('Add a default and open a pull request');
  await expect(plan).toContainText('2 of 5 done');
  await expect(page.getByRole('region', { name: 'Proposed plan' }).getByRole('button', { name: 'Run plan' })).toBeVisible();
});

test('TaskProgress: labelled progress, Cancel while running, Retry after an error', async ({ page }) => {
  await openPreview(page, 'TaskProgress');
  const task = page.getByRole('region', { name: 'Upgrade dependencies in 14 repositories' });
  await expect(task.getByRole('progressbar')).toHaveAccessibleName(/43%/);
  await expect(task.getByRole('button', { name: 'Cancel' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Nightly cost report' }).getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('Attachment: remove takes the item away; errors are announced in the name', async ({ page }) => {
  await openPreview(page, 'Attachment');
  await expect(page.getByRole('group', { name: /customers\.xlsx, Too large/ })).toBeVisible();
  await page.getByRole('button', { name: 'Remove deploy-4812.log' }).click();
  await expect(page.getByRole('group', { name: /deploy-4812\.log/ })).toHaveCount(0);
});

test('ModelSelector: options are grouped by provider and can be chosen', async ({ page }) => {
  await openPreview(page, 'ModelSelector');
  await page.getByRole('combobox', { name: 'Model for this agent' }).click();
  await page.getByRole('option', { name: /Local 8B/ }).click();
  await expect(page.getByRole('combobox', { name: 'Model for this agent' })).toHaveValue('Local 8B');
});

test('AgentRunScreen: approving the deploy starts it and moves the plan on', async ({ page }) => {
  await openPreview(page, 'AgentRunScreen');
  await expect(page.getByRole('heading', { level: 1, name: 'Fix the billing deploy' })).toBeVisible();
  await page.getByRole('button', { name: 'Approve and deploy' }).click();
  await expect(page.getByRole('region', { name: 'Deploy to production' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Run overview' }).locator('li[aria-current="step"]')).toContainText('Deploy to production');
});
