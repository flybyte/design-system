import { expect, test } from '@playwright/test';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';

// Each Flybyte lint rule fires on a typical mistake and stays quiet on the correct version.
const eslint = new ESLint({ cwd: process.cwd(), overrideConfigFile: 'eslint.config.js', ignore: false });
async function lint(code: string, file = 'code/_fixture.tsx') {
  const [r] = await eslint.lintText(code, { filePath: file });
  return r.messages.map((m) => `${m.ruleId}: ${m.message}`);
}

test('no-hardcoded-colors: literals fail, tokens and semantic colours pass', async () => {
  expect(await lint(`<Text c="#ff0000">x</Text>`)).toEqual([expect.stringMatching(/^flybyte\/no-hardcoded-colors: Hard-coded colour "#ff0000"/)]);
  expect(await lint(`<Box style={{ borderColor: 'rgb(0, 0, 0)' }} />`)).toEqual([expect.stringContaining('flybyte/no-hardcoded-colors')]);
  expect(await lint(`<Badge color="teal">x</Badge>`)).toEqual([expect.stringContaining('"teal"')]);
  expect(await lint(`<><Text c="dimmed">a</Text><Badge color="fbOk">b</Badge><Box style={{ color: 'var(--fb-text)' }} /><ColorSwatch color="#ff0000" /></>`)).toEqual([]);
});

test('valid-variant: only themed variants', async () => {
  expect(await lint(`<Button variant="gradient">Go</Button>`)).toEqual([expect.stringMatching(/valid-variant: Button variant "gradient".*Use one of: default, filled/)]);
  expect(await lint(`<Button variant="danger-outline">Delete</Button>`)).toEqual([]);
});

test('platform-components: mobile files get the mobile alternative, desktop files the desktop one', async () => {
  const mobile = await lint(`<Menu><Menu.Target><Button>More</Button></Menu.Target></Menu>`, 'code/inbox.mobile.tsx');
  expect(mobile.join('\n')).toMatch(/platform-components: Menu is not used in the mobile app\..*Use: ActionSheet/);
  const desktop = await lint(`// @flybyte-platform desktop\n<MobileTabBar items={[]} value="a" onChange={() => {}} />`);
  expect(desktop.join('\n')).toMatch(/MobileTabBar is not used in the desktop app\..*Use: Sidebar, AppShell/);
  expect(await lint(`<Menu />`, 'code/inbox.tsx')).toEqual([]); // no platform: no restriction
  // only the names a restriction is about: Pagination is out on mobile, Anchor (same guide) is fine
  expect((await lint(`<><Pagination total={3} /><Anchor href="#">Docs</Anchor><Pill>tag</Pill></>`, 'code/list.mobile.tsx')).join('\n')).toMatch(/^flybyte\/platform-components: Pagination is not used[^\n]*$/);
});

test('require-accessible-name and aria-patterns', async () => {
  expect(await lint(`<ActionIcon><IconX /></ActionIcon>`)).toEqual([expect.stringContaining('ActionIcon needs an accessible name')]);
  expect(await lint(`<TextInput placeholder="Search" />`)).toEqual([expect.stringContaining('TextInput needs a label')]);
  expect(await lint(`<RangeSlider defaultValue={[1, 2]} />`)).toEqual([expect.stringContaining('thumbFromLabel and thumbToLabel')]);
  expect(await lint(`<NavLink label="Settings"><NavLink label="General" /></NavLink>`)).toEqual([expect.stringContaining('component="button"')]);
  expect(await lint(`<Tabs.List><Tabs.Tab value="a">A</Tabs.Tab><ActionIcon aria-label="Add" /></Tabs.List>`)).toEqual([expect.stringContaining('may only contain Tabs.Tab')]);
  expect(await lint(`<Rating value={4} readOnly aria-label="Rated 4" />`)).toEqual([expect.stringContaining('role="img"')]);
  expect(await lint(`<><ActionIcon aria-label="Close"><IconX /></ActionIcon><TextInput label="Name" /><Progress value={4} aria-label="Upload" /></>`)).toEqual([]);
});

test('prefer-ds-components, spacing-scale and no-restricted-components', async () => {
  expect(await lint(`<button onClick={f}>Go</button>`)).toEqual([expect.stringContaining('Raw <button>')]);
  expect(await lint(`<Stack gap={7} />`)).toEqual([expect.stringContaining('Spacing 7 is off the scale')]);
  expect(await lint(`<Stack gap={8} p="md" mt={48} />`)).toEqual([]);
  expect(await lint(`<TimeInput label="Start" />`)).toEqual([expect.stringContaining('TimePicker format="24h"')]);
});

test('stylelint: colour literals only in token definitions', async () => {
  const bad = await stylelint.lint({ code: '.x { color: #ff0000; }', configFile: 'stylelint.config.js' });
  expect(bad.errored).toBe(true);
  const good = await stylelint.lint({ code: ':root { --fb-x: #ff0000; } .x { color: var(--fb-x); }', configFile: 'stylelint.config.js' });
  expect(good.errored).toBe(false);
});

test('no-invalid-token: unknown --fb-* tokens fail with a suggestion; real and runtime tokens pass', async () => {
  expect(await lint(`<Text c="var(--fb-dimed)">x</Text>`)).toEqual([expect.stringMatching(/no-invalid-token: Unknown token --fb-dimed\. Did you mean --fb-dimmed\?/)]);
  expect(await lint(`<Box style={{ border: '1px solid var(--fb-border-strong)', color: 'var(--fb-primary-text)' }} />`)).toEqual([]);
  expect(await lint('const c = (k: string) => `var(--fb-accent-text-${k})`;')).toEqual([]);
});
