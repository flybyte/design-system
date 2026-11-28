import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CARDS, openPreview } from './helpers';

// Automated accessibility scan (axe-core) of every preview in both schemes.
// Fails on "critical" and "serious" issues. Rules listed in KNOWN are reported but don't fail yet.
// Backlog found by the first scan (Nov 2026), being fixed component by component (see tests/A11Y-BACKLOG.md).
// Remove a rule from this list once it no longer occurs; any rule not listed fails the build.
const KNOWN: string[] = [
  'button-name', 'color-contrast', 'label', 'aria-input-field-name', 'aria-allowed-attr', 'label-content-name-mismatch',
  'aria-prohibited-attr', 'aria-required-children', 'aria-progressbar-name', 'scrollable-region-focusable', 'nested-interactive',
];

for (const theme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${theme})`, () => {
    for (const card of CARDS) {
      test(card.name, async ({ page }) => {
        await openPreview(page, card.name, theme);
        await page.waitForTimeout(200);
        const result = await new AxeBuilder({ page }).include('#root').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        const blocking = result.violations.filter((v) => (v.impact === 'critical' || v.impact === 'serious') && !KNOWN.includes(v.id));
        const summary = blocking.map((v) => `${v.impact} ${v.id}: ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n  ')}`).join('\n');
        const known = result.violations.filter((v) => (v.impact === 'critical' || v.impact === 'serious') && KNOWN.includes(v.id));
        if (known.length) test.info().annotations.push({ type: 'a11y-backlog', description: known.map((v) => `${v.id} (${v.nodes.length})`).join(', ') });
        expect(blocking, summary).toEqual([]);
      });
    }
  });
}
