import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { CARDS } from './helpers';
import { FLYBYTE_ACCENTS, FLYBYTE_ACCENT_LIST } from '../code/theme';

// Guards for the single sources: generated files are current, the registry matches the demos,
// tokens.json matches the theme, and the colour rules hold for every accent and surface.

const tokens = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'tokens.json'), 'utf8'));
const T: Record<string, any> = Object.fromEntries(tokens.color.tokens.map((t: any) => [t.name, t.value]));
const lum = (hex: string) => {
  const c = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const INK = '#1b1e26';

test('generated files are up to date (npm run generate)', () => {
  execFileSync('node', ['scripts/generate.mjs', '--check'], { cwd: process.cwd(), stdio: 'pipe' });
});

test('every accent fill has a text colour with at least 4.5:1', () => {
  for (const a of FLYBYTE_ACCENT_LIST) {
    const fill = (FLYBYTE_ACCENTS as any)[a.key][4];
    const best = Math.max(contrast(fill, '#ffffff'), contrast(fill, INK));
    expect(best, `${a.number} ${a.label} (${fill})`).toBeGreaterThanOrEqual(4.5);
  }
});

test('tokens.json accent values match the theme', () => {
  for (const a of FLYBYTE_ACCENT_LIST) {
    const name = `accent-${a.key.replace(/^fb/, '').replace(/Deep$/, '').toLowerCase()}${a.key.endsWith('Deep') ? '-deep' : ''}`;
    expect(T[name], name).toBe((FLYBYTE_ACCENTS as any)[a.key][4]);
  }
});

test('text tokens reach 4.5:1 on every content surface, in both schemes', () => {
  const surfaces = ['fb-body', 'fb-surface', 'fb-surface-2', 'fb-band', 'fb-well', 'fb-card', 'fb-input', 'fb-sidebar', 'fb-code-bg'];
  for (const scheme of ['light', 'dark'] as const) {
    for (const fg of ['fb-text', 'fb-text-2', 'fb-dimmed', 'fb-err']) {
      for (const bg of surfaces) {
        const ratio = contrast(T[fg][scheme], T[bg][scheme]);
        expect(ratio, `${fg} on ${bg} (${scheme})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});

test('the registry and the demos list the same components', async ({ page }) => {
  await page.goto('/preview.html?c=Button');
  const demos: string[] = await page.evaluate(() => (window as any).FlybyteUI.names);
  const registry = CARDS.map((c) => c.name);
  expect([...demos].sort()).toEqual([...registry].sort());
});

test('input borders reach 3:1 on the surfaces inputs sit on, in both schemes (WCAG 1.4.11)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const bg of ['fb-body', 'fb-input', 'fb-surface', 'fb-card']) {
      const ratio = contrast(T['fb-input-border'][scheme], T[bg][scheme]);
      expect(ratio, `fb-input-border on ${bg} (${scheme})`).toBeGreaterThanOrEqual(3);
    }
  }
});
