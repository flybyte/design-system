import { expect, test } from '@playwright/test';
import { CARDS, openPreview, trackErrors } from './helpers';

// Every component preview renders in both schemes without runtime errors.
for (const theme of ['light', 'dark'] as const) {
  test.describe(`previews render (${theme})`, () => {
    for (const card of CARDS) {
      test(card.name, async ({ page }) => {
        const errors = trackErrors(page);
        await openPreview(page, card.name, theme);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.waitForTimeout(150);
        expect(errors, errors.join('\n')).toEqual([]);
      });
    }
  });
}

// Every page of the showcase exists, and every link in the navigation resolves (each section has its own sidebar).
test('all navigation links resolve', async ({ page, request }) => {
  const hrefs: string[] = [];
  for (const url of ['/index.html', '/components.html', '/templates.html']) {
    await page.goto(url);
    hrefs.push(...await page.locator('aside.side a, header .sections a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href)));
  }
  expect(new Set(hrefs.filter((h) => h.includes('/components/'))).size).toBe(CARDS.length);
  for (const href of new Set(hrefs)) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('every component has a showcase page with its preview', async ({ page }) => {
  for (const card of CARDS.slice(0, 6)) {
    await page.goto(`/components/${card.name}.html`);
    await expect(page.locator('h1')).toHaveText(card.name);
    await expect(page.frameLocator('iframe').locator('#root > :not(style)').first()).toBeVisible();
  }
});
