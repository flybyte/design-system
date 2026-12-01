import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { CARDS, openPreview, openSite } from './helpers';

// ---------------------------------------------------------------- platform metadata
test('every component declares its platforms, and every "no" names an existing alternative', async () => {
  const names = new Set(CARDS.map((c) => c.name));
  for (const c of CARDS) {
    for (const p of ['web', 'desktop', 'mobile'] as const) expect(['yes', 'adapt', 'no'], `${c.name}.${p}`).toContain(c.platforms?.[p]);
    for (const a of [...c.mobileAlternatives, ...c.desktopAlternatives]) expect(names, `${c.name} → ${a}`).toContain(a);
    if (c.platforms.mobile === 'no') expect(c.mobileAlternatives.length > 0 || c.mobileNote.length > 0, `${c.name}: mobile "no" needs an alternative or a note`).toBeTruthy();
    if (c.platforms.mobile === 'adapt') expect(c.mobileNote, `${c.name}: mobile "adapt" needs a note`).not.toBe('');
    if (c.platforms.desktop === 'no') expect(c.desktopAlternatives.length, `${c.name}: desktop "no" needs alternatives`).toBeGreaterThan(0);
  }
});

test('platforms.json, components.json and the guides agree', async ({ request }) => {
  const file = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'platforms.json'), 'utf8')).components;
  const index = (await (await request.get('/components.json')).json()).components as any[];
  for (const c of CARDS) {
    expect(file[c.name]?.mobile, c.name).toBe(c.platforms.mobile);
    const entry = index.find((x) => x.name === c.name);
    expect(entry.platforms, c.name).toEqual(c.platforms);
    expect(entry.mobileAlternatives, c.name).toEqual(c.mobileAlternatives);
    expect(fs.readFileSync(path.join(process.cwd(), 'components', c.name, 'README.md'), 'utf8'), c.name).toContain('**Platforms:**');
  }
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('Mobile and platforms');
  expect(llms).toMatch(/\[Menu\]\([^)]*\): .*not on mobile: use ActionSheet/);
});

// ---------------------------------------------------------------- platform layer
test('mobile platform: 44px controls, 16px input text, 44px icon-button touch area', async ({ page }) => {
  await openPreview(page, 'Button', 'light', undefined, 'mobile');
  const h = await page.locator('.mantine-Button-root').first().evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeGreaterThanOrEqual(44);
  await openPreview(page, 'TextInput', 'light', undefined, 'mobile');
  const input = page.locator('input.mantine-Input-input').first();
  expect(await input.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  expect(await input.evaluate((el) => getComputedStyle(el).fontSize)).toBe('16px');
  await openPreview(page, 'ActionIcon', 'light', undefined, 'mobile');
  const area = await page.locator('.mantine-ActionIcon-root').first().evaluate((el) => {
    const cs = getComputedStyle(el, '::after');
    return Math.min(parseFloat(cs.width), parseFloat(cs.height));
  });
  expect(area).toBeGreaterThanOrEqual(44);
});

test('web platform keeps the compact desktop sizes', async ({ page }) => {
  await openPreview(page, 'Button');
  const h = await page.locator('.mantine-Button-root').first().evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeLessThan(44);
});

// ---------------------------------------------------------------- mobile components
test('MobileTabBar: the tapped section becomes current', async ({ page }) => {
  await openPreview(page, 'MobileTabBar');
  const bar = page.getByRole('navigation', { name: 'Main', exact: true });
  await expect(bar.getByRole('button', { name: /Inbox/ })).toHaveAttribute('aria-current', 'page');
  await bar.getByRole('button', { name: 'Agents' }).click();
  await expect(bar.getByRole('button', { name: 'Agents' })).toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('button', { name: /Inbox/ })).not.toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('button', { name: /Inbox/ })).toHaveAccessibleName(/^Inbox\s*, 3 new$/);
});

test('BottomSheet: footer actions, close button, info sheet with Escape', async ({ page }) => {
  await openPreview(page, 'BottomSheet');
  const filter = page.getByRole('dialog', { name: 'Filter' });
  await expect(filter).toBeVisible();
  await expect(filter.getByRole('checkbox', { name: 'Needs you' })).toBeChecked();
  await filter.getByRole('button', { name: 'Clear' }).click();
  await expect(filter.getByRole('checkbox', { name: 'Needs you' })).not.toBeChecked();
  await filter.getByRole('button', { name: 'Close' }).click();
  await expect(filter).toBeHidden();
  await page.getByRole('button', { name: /Why was it slow/ }).click();
  const info = page.getByRole('dialog', { name: 'Why was it slow?' });
  await expect(info).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(info).toBeHidden();
});

test('ActionSheet: an action runs and closes the sheet; More reopens it', async ({ page }) => {
  await openPreview(page, 'ActionSheet');
  const sheet = page.getByRole('dialog', { name: 'Deploy billing-service' });
  await expect(sheet.getByRole('button', { name: 'Delete' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Copy link' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Last action: Link copied')).toBeVisible();
  await page.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('dialog', { name: 'Deploy billing-service' })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('MobileScreen: list → detail → back, filter sheet, long-press actions', async ({ page }) => {
  await openPreview(page, 'MobileScreen');
  const phone = page.getByRole('group', { name: 'Mobile app, list' });
  await phone.getByRole('button', { name: /Review PR #418/ }).click();
  await expect(phone.getByRole('heading', { level: 1, name: 'Review PR #418' })).toBeVisible();
  await phone.getByRole('button', { name: 'Back to Inbox' }).click();
  await expect(phone.getByRole('heading', { level: 1, name: 'Inbox' })).toBeVisible();

  await phone.getByRole('button', { name: 'Filter', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Filter' });
  await sheet.getByRole('checkbox', { name: 'Failed' }).check();
  await expect(sheet.getByRole('button', { name: 'Show 1 result' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Show 1 result' }).click();
  await expect(phone.getByRole('button', { name: 'Filter, 1 active' })).toBeVisible();
  await expect(phone.getByRole('button', { name: /Invoice sync/ })).toBeVisible();
  await expect(phone.getByRole('button', { name: /Nightly data import/ })).toHaveCount(0);

  await phone.getByRole('button', { name: /Invoice sync/ }).click({ button: 'right' }); // long-press / context-menu gesture
  const actions = page.getByRole('dialog', { name: 'Invoice sync' });
  await expect(actions.getByRole('button', { name: 'Mute notifications' })).toBeVisible();
  await actions.getByRole('button', { name: 'Cancel' }).click();
  await expect(actions).toBeHidden();
});

test('MobileScreen detail: Approve sits in the footer above the tab bar', async ({ page }) => {
  await openPreview(page, 'MobileScreen');
  const phone = page.getByRole('group', { name: 'Mobile app, detail' });
  const approve = phone.getByRole('button', { name: 'Approve' });
  const tabs = phone.getByRole('navigation', { name: 'Main' });
  const a = await approve.boundingBox(); const t = await tabs.boundingBox();
  expect(a!.y + a!.height).toBeLessThanOrEqual(t!.y);
  await approve.click();
  await expect(phone.getByRole('status')).toHaveText('Approved: deploy started');
});

// ---------------------------------------------------------------- appearance
test('Appearance: header popover switches accent, darker variants and theme', async ({ page }) => {
  await openPreview(page, 'Appearance');
  const trigger = page.getByRole('button', { name: /^Appearance \d+:/ }).first();
  await trigger.click();
  // the popover this button opens: the preview also shows the account submenu and a phone with the same swatches
  const pop = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
  await pop.getByRole('button', { name: '3. Yellow', exact: true }).click();
  await expect(pop.getByRole('button', { name: '3. Yellow', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /^Appearance 3:.*accent 3 · Yellow/ })).toBeVisible();
  await pop.getByRole('checkbox', { name: /Darker colours/ }).check();
  await expect(page.getByRole('button', { name: /^Appearance 13:.*accent 13 · Yellow deep/ })).toBeVisible();
  await pop.locator('label').filter({ hasText: /^Dark$/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('Appearance: account menu has an Appearance submenu with theme radio items', async ({ page }) => {
  await openPreview(page, 'Appearance');
  await expect(page.getByRole('menuitem', { name: /Appearance/ })).toBeVisible();
  const dark = page.getByRole('menuitemradio', { name: /Dark/ });
  await expect(page.getByRole('menuitemradio', { name: /Automatic/ })).toBeVisible();
  await dark.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(dark).toHaveAttribute('aria-checked', 'true');
});

// ---------------------------------------------------------------- showcase
test('showcase: platform badges, mobile note with link, mobile preview switch', async ({ page }) => {
  await openSite(page, '/components/Menu.html');
  await expect(page.locator('.plat-b[data-s="no"]')).toContainText('Mobile app');
  const note = page.locator('.plat-note[data-s="no"]');
  await expect(note).toContainText("don't use");
  await note.getByRole('link', { name: 'ActionSheet' }).click();
  await expect(page).toHaveURL(/components\/ActionSheet\.html$/);
  await expect(page.locator('.plat-note[data-s="no"]')).toContainText('Desktop');

  // components not used in the mobile app have no phone views
  await openSite(page, '/components/DataGrid.html');
  await expect(page.getByRole('group', { name: 'Preview viewport' }).getByRole('button')).toHaveText(['Desktop', 'iPad · 820']);

  await openSite(page, '/components/Button.html');
  const views = page.getByRole('group', { name: 'Preview viewport' });
  await expect(views.getByRole('button')).toHaveText(['Desktop', 'iPad · 820', 'iPhone · 393', 'Galaxy · 360']);
  const frame = page.locator('iframe#p-main');
  await views.getByRole('button', { name: 'iPad · 820' }).click();
  await expect(frame).toHaveAttribute('src', /pointer=coarse/);
  expect(Math.round((await frame.boundingBox())!.width)).toBe(820);
  await views.getByRole('button', { name: 'Galaxy · 360' }).click();
  await expect(frame).toHaveAttribute('src', /platform=mobile/);
  expect(Math.round((await frame.boundingBox())!.width)).toBe(360);
  await views.getByRole('button', { name: 'iPhone · 393' }).click();
  await expect(frame).toHaveAttribute('src', /platform=mobile/);
  expect(Math.round((await frame.boundingBox())!.width)).toBe(393);
  const h = await page.frameLocator('iframe#p-main').locator('.mantine-Button-root').first().evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeGreaterThanOrEqual(44);
});
