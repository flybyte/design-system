import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const cards = JSON.parse(fs.readFileSync('components/registry.json', 'utf8')).components;
const only = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH });
const ctx = await b.newContext({ viewport: { width: 1320, height: 900 } });
const agg = {};
for (const theme of ['light', 'dark']) {
  for (const c of cards.filter((c) => !only.length || only.includes(c.name))) {
    const p = await ctx.newPage();
    await p.addInitScript((t) => { localStorage.setItem('fb-theme', t); }, theme);
    await p.goto(`http://localhost:4173/preview.html?c=${c.name}`); await p.waitForTimeout(500);
    const r = await new AxeBuilder({ page: p }).include('#root').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']).analyze();
    for (const v of r.violations) {
      const k = v.id; agg[k] ??= { impact: v.impact, help: v.help, comps: {} };
      const e = (agg[k].comps[c.name] ??= { n: 0, t: new Set() });
      e.n = Math.max(e.n, v.nodes.length); v.nodes.slice(0, 4).forEach((n) => e.t.add(n.target.join(' ').slice(0, 90) + (n.any[0]?.data?.contrastRatio ? ` [${n.any[0].data.contrastRatio} ${n.any[0].data.fgColor}/${n.any[0].data.bgColor} ${theme}]` : '')));
    }
    await p.close();
  }
}
for (const [k, v] of Object.entries(agg)) {
  console.log(`\n## ${k} (${v.impact}) ${v.help}`);
  for (const [c, e] of Object.entries(v.comps)) console.log(`  ${c} x${e.n}: ${[...e.t].slice(0, 4).join(' | ')}`);
}
await b.close();
