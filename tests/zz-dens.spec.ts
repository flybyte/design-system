import { test } from '@playwright/test';
import fs from 'node:fs';
import { CARDS, openPreview } from './helpers';
test.setTimeout(600_000);
test('density audit', async ({ page }) => {
  const out: string[] = [];
  for (const c of CARDS) {
    if (c.platforms.desktop === 'no') continue;
    await openPreview(page, c.name);
    const measure = () => page.evaluate(() => [...document.querySelectorAll('button, [role="button"], input:not([type="hidden"]), [role="tab"], [role="menuitem"], [role="option"], [role="radio"], [role="checkbox"], a[href], .mantine-SegmentedControl-label, .mantine-Chip-label, .mantine-Pill-root')]
      .filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && !(e as HTMLInputElement).closest('[aria-hidden="true"]'); })
      .map((e) => { const r = e.getBoundingClientRect(); return { k: (e.className && typeof e.className === 'string' ? (e.className.match(/mantine-[A-Za-z]+-(root|input|label|tab|option|item)|fb-[a-z-]+/) || [e.tagName])[0] : e.tagName), h: Math.round(r.height) }; }));
    const a = await measure();
    await page.evaluate(() => document.documentElement.setAttribute('data-density', 'comfortable'));
    await page.waitForTimeout(150);
    const b = await measure();
    const bad = new Map<string, string>();
    b.forEach((x, i) => { const y = a[i]; if (!y) return; if (x.h <= y.h && x.h < 40 && !["A","mantine-Text-root"].includes(x.k)) bad.set(x.k, `${y.h}→${x.h}`); });
    if (bad.size) out.push(`${c.name}: ${[...bad].map(([k, v]) => `${k} ${v}`).join(', ')}`);
  }
  fs.writeFileSync('/tmp/density-audit.txt', out.join('\n'));
});
