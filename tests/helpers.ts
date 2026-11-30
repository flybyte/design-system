import { expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

export type Status = 'yes' | 'adapt' | 'no';
export type Card = {
  name: string; group: string; summary: string; source: string; preview: { height: number; wide: boolean };
  platforms: { web: Status; desktop: Status; mobile: Status };
  mobileAlternatives: string[]; desktopAlternatives: string[]; mobileNote: string; desktopNote: string;
};
/** components/registry.json — the single source for the component list. */
export const CARDS: Card[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'components/registry.json'), 'utf8')).components;

/** Collects uncaught errors and console errors (ignoring network noise such as a missing favicon). */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource|net::ERR_|favicon/i.test(t)) return;
    errors.push(`console: ${t}`);
  });
  return errors;
}

/** Opens a component preview in the given scheme and waits until it has rendered and fonts are ready. */
export async function openPreview(page: Page, name: string, theme: 'light' | 'dark' = 'light', accent?: string, platform?: 'mobile' | 'desktop' | 'web') {
  await page.addInitScript(([t, a]) => {
    if (sessionStorage.getItem('fb-test-init')) return; // only on the first load, so tests can change it afterwards
    sessionStorage.setItem('fb-test-init', '1');
    localStorage.setItem('fb-theme', t);
    if (a) localStorage.setItem('fb-accent', a); else localStorage.removeItem('fb-accent');
  }, [theme, accent ?? ''] as const);
  await page.goto(`/preview.html?c=${encodeURIComponent(name)}${platform ? `&platform=${platform}` : ''}`);
  await expect(page.locator('#root > :not(style)').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** Opens a showcase page with a stored theme/accent and waits for its preview iframe (if any) to render. */
export async function openSite(page: Page, url: string, theme: 'light' | 'dark' = 'light') {
  await page.addInitScript((t) => {
    if (sessionStorage.getItem('fb-test-init')) return; // only on the first load, so tests can change it afterwards
    sessionStorage.setItem('fb-test-init', '1');
    localStorage.setItem('fb-theme', t); localStorage.removeItem('fb-accent');
  }, theme);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const frame = page.frameLocator('iframe').first();
  if (await page.locator('iframe').count()) {
    await expect(frame.locator('#root > :not(style)').first()).toBeVisible();
    // Preview frames resize to their content by message; under load the first (unstyled, taller) height can arrive
    // late. Wait until every frame has the height of its current content, twice in a row.
    let last = '';
    await expect.poll(async () => {
      const now = await page.locator('iframe').evaluateAll((fs) => fs.map((f) => {
        const d = (f as HTMLIFrameElement).contentDocument;
        const want = Math.max(+((f as HTMLElement).dataset.min || 0), d ? d.documentElement.scrollHeight : 0);
        return Math.abs(parseFloat((f as HTMLElement).style.height) - want) < 2 ? want : -1;
      }).join(','));
      const stable = !now.includes('-1') && now === last;
      last = now;
      return stable;
    }, { intervals: [100, 150, 250, 250, 500] }).toBe(true);
  }
}

/** Scrolls an element to the middle of its scroll container (so pinned/sticky columns don't cover it). */
export async function centre(locator: import('@playwright/test').Locator) {
  await locator.evaluate((e) => e.scrollIntoView({ block: 'nearest', inline: 'center' }));
}
