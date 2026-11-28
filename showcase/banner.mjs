// Flybyte UI hero banner: a modular tile grid (52px pitch, 44px tiles, radius-sm) in the brand colours.
// Used inline (theme-aware, CSS variables) on the showcase start page, and as static SVGs for the GitHub README.
// Run `npm run banner` to regenerate assets/banner-dark.svg and assets/banner-light.svg.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TITLE = 'Flybyte UI';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The Flybyte logo (assets/flybyte-logo.svg), cropped to the mark. Mask ids get a suffix so several copies can share a page.
const LOGO_SRC = fs.readFileSync(path.join(ROOT, 'assets/flybyte-logo.svg'), 'utf8');
const LOGO_INNER = LOGO_SRC.slice(LOGO_SRC.indexOf('>') + 1, LOGO_SRC.lastIndexOf('</svg>'));
const LOGO_VIEWBOX = '108 52 296 196';
export const logoSvg = (id, attrs) =>
  `<svg viewBox="${LOGO_VIEWBOX}" ${attrs} role="img" aria-label="Flybyte">${LOGO_INNER.replaceAll('infinity-mask', `fb-logo-${id}`)}</svg>`;
export const TAGLINE = 'One calm, dense interface for every Flybyte app.';

// [fill, x, y, w, h] in a 960×300 frame; tiles bleed off the right edge.
export const TILES = [
  ['blue', 500, 76, 96, 200], ['violet', 604, 24, 96, 96], ['amber', 708, 24, 44, 96], ['coral', 604, 128, 96, 44],
  ['blueDeep', 760, 128, 96, 96], ['violetDeep', 864, 24, 96, 44], ['coral', 708, 180, 44, 44], ['violet', 864, 180, 44, 96],
  ['neutral', 500, 24, 44, 44], ['neutral', 552, 24, 44, 44], ['well', 604, 180, 44, 44], ['well', 604, 232, 44, 44],
  ['well', 656, 180, 44, 44], ['neutral', 656, 232, 44, 44], ['neutral', 708, 128, 44, 44], ['well', 708, 232, 44, 44],
  ['well', 760, 24, 44, 44], ['neutral', 760, 76, 44, 44], ['well', 812, 76, 44, 44], ['neutral', 812, 232, 44, 44],
  ['neutral', 864, 76, 44, 44], ['neutral', 864, 128, 44, 44], ['well', 916, 76, 44, 44], ['well', 916, 128, 44, 44],
  ['well', 916, 180, 44, 44],
];

const VARS = {
  blue: 'var(--brand-blue)', blueDeep: 'var(--brand-blue-deep)', violet: 'var(--brand-violet)', violetDeep: 'var(--brand-violet-deep)',
  coral: 'var(--brand-coral)', amber: 'var(--brand-amber)', neutral: 'var(--fb-surface-2)', well: 'var(--fb-surface)',
};
const BRAND = { blue: '#2b6cf6', blueDeep: '#2155c9', violet: '#7c3aed', violetDeep: '#5b21b6', coral: '#f85a56', amber: '#f59e0b' };
const THEMES = {
  dark: { ...BRAND, neutral: '#2f3239', well: '#292c32', body: '#1c2027', border: '#373b43', text: '#eceef1', dimmed: '#a3aab4' },
  light: { ...BRAND, neutral: '#e8eaed', well: '#f0f1f3', body: '#f7f8fa', border: '#e1e3e5', text: '#1b1e26', dimmed: '#5c636d' },
};

const rects = (fill) => TILES.map(([c, x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill(c)}"/>`).join('');

/** Theme-aware hero for the showcase start page (colours follow data-theme via tokens.css). */
export function heroHtml() {
  return `<section class="hero" aria-label="${TITLE}">
<svg class="hero-tiles" viewBox="480 0 480 300" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${rects((c) => VARS[c])}</svg>
<div class="hero-name">${logoSvg('hero', 'class="hero-logo" height="64"')}<h1>${TITLE}</h1><p>${TAGLINE}</p></div>
</section>`;
}

/** Static banner for the GitHub README. */
export function bannerSvg(theme) {
  const t = THEMES[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="300" viewBox="0 0 960 300" role="img" aria-label="${TITLE}: ${TAGLINE}">
<defs><clipPath id="r"><rect width="960" height="300" rx="16"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="960" height="300" fill="${t.body}"/>${rects((c) => t[c])}</g>
<rect x="0.5" y="0.5" width="959" height="299" rx="16" fill="none" stroke="${t.border}"/>
${logoSvg(theme, 'x="46" y="40" height="64" width="97"')}
<g font-family="Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif">
<text x="46" y="200" font-size="72" font-weight="700" letter-spacing="-1.4" fill="${t.text}">${TITLE}</text>
<text x="48" y="238" font-size="15" fill="${t.dimmed}">${TAGLINE}</text></g>
</svg>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  for (const t of ['dark', 'light']) fs.writeFileSync(path.join(root, `assets/banner-${t}.svg`), bannerSvg(t));
  console.log('Wrote assets/banner-dark.svg and assets/banner-light.svg');
}
