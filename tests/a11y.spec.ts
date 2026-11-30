import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { CARDS, openPreview, openSite } from './helpers';

// Automated accessibility gate: axe-core against WCAG 2.0, 2.1 and 2.2, levels A and AA, every impact level.
// There is no exception list: any violation fails the build. Every preview is scanned in light and dark,
// and so are the showcase pages (without the preview frames, which are scanned on their own).
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

async function expectNoViolations(page: Page, build: (b: AxeBuilder) => AxeBuilder) {
  const result = await build(new AxeBuilder({ page }).withTags(WCAG)).analyze();
  const summary = result.violations.map((v) => `${v.impact} ${v.id}: ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n  ')}`).join('\n');
  expect(result.violations, summary).toEqual([]);
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${theme})`, () => {
    for (const card of CARDS) {
      test(card.name, async ({ page }) => {
        await openPreview(page, card.name, theme);
        await page.waitForTimeout(200);
        await expectNoViolations(page, (b) => b.include('#root'));
      });
    }
  });

  test.describe(`accessibility of the showcase (${theme})`, () => {
    for (const url of ['/index.html', '/foundations.html', '/theming.html', '/patterns.html', '/mobile.html', '/mantine.html', '/tokens.html', '/agents.html', '/accessibility.html', '/components.html', '/templates.html', '/components/DashboardScreen.html', '/components/Button.html', '/components/Menu.html', '/components/MobileScreen.html']) {
      test(url, async ({ page }) => {
        await openSite(page, url, theme);
        await expectNoViolations(page, (b) => b.exclude('iframe'));
      });
    }
  });
}
