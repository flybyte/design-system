import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH });
const ctx = await b.newContext({ viewport: { width: 1320, height: 900 } });
const pages = ['index', 'foundations', 'theming', 'patterns', 'mobile', 'mantine', 'tokens', 'agents', 'components/Button', 'components/Menu', 'components/MobileScreen'];
for (const theme of ['light', 'dark']) for (const pg of pages) {
  const p = await ctx.newPage();
  await p.addInitScript((t) => localStorage.setItem('fb-theme', t), theme);
  await p.goto(`http://localhost:4173/${pg}.html`); await p.waitForTimeout(400);
  const r = await new AxeBuilder({ page: p }).exclude('iframe').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']).analyze();
  for (const v of r.violations) console.log(`${theme} ${pg}: ${v.id} (${v.impact}) x${v.nodes.length} ${v.nodes.slice(0, 2).map((n) => n.target.join(' ').slice(0, 70) + (n.any[0]?.data?.contrastRatio ? ` [${n.any[0].data.contrastRatio} ${n.any[0].data.fgColor}/${n.any[0].data.bgColor}]` : '')).join(' | ')}`);
  await p.close();
}
await b.close();
