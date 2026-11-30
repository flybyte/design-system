// Generates everything that is derived from components/registry.json, so it never has to be kept in sync by hand:
//   platforms.json                      platform data per component (for tools and agents)
//   components/<Name>/README.md         the "Platforms" and "Covers" block at the end of each guide
//   mobile.md                           the desktop → mobile table and the availability table
//   tokens.css, code/flybyte.css        CSS variables from tokens.json (colour blocks in flybyte.css between markers)
// Usage: `npm run generate` (writes) · `npm run check:generated` (fails when a file is out of date; runs in CI).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CHECK = process.argv.includes('--check');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const registry = JSON.parse(read('components/registry.json'));
const { components } = registry;
const names = new Set(components.map((c) => c.name));

// ---- validate the registry first: a broken registry must never be written out
const errors = [];
for (const c of components) {
  for (const p of ['web', 'desktop', 'mobile']) if (!['yes', 'adapt', 'no'].includes(c.platforms?.[p])) errors.push(`${c.name}: platforms.${p} must be yes | adapt | no`);
  for (const a of [...c.mobileAlternatives, ...c.desktopAlternatives]) if (!names.has(a)) errors.push(`${c.name}: alternative "${a}" is not a component`);
  if (c.platforms.mobile === 'adapt' && !c.mobileNote) errors.push(`${c.name}: mobile "adapt" needs a mobileNote`);
  if (c.platforms.mobile === 'no' && !c.mobileNote && !c.mobileAlternatives.length) errors.push(`${c.name}: mobile "no" needs a note or alternatives`);
  if (c.platforms.desktop === 'no' && !c.desktopAlternatives.length) errors.push(`${c.name}: desktop "no" needs desktopAlternatives`);
  if (!fs.existsSync(path.join(ROOT, c.source))) errors.push(`${c.name}: source ${c.source} does not exist`);
  if (c.jsx && (!Array.isArray(c.jsx) || !c.jsx.every((n) => /^[A-Z]\w*(\.[A-Z]\w*)?$/.test(n)))) errors.push(`${c.name}: jsx must be a list of component names`);
  if (!fs.existsSync(path.join(ROOT, 'components', c.name, 'README.md'))) errors.push(`${c.name}: components/${c.name}/README.md is missing`);
}
if (names.size !== components.length) errors.push('registry has duplicate names');
const usedGroups = new Set(components.map((c) => c.group));
for (const g of registry.templateGroups ?? []) if (!usedGroups.has(g)) errors.push(`templateGroups: no component is in group "${g}"`);
if (errors.length) { console.error(`components/registry.json is invalid:\n- ${errors.join('\n- ')}`); process.exit(1); }

const LABEL = { web: 'Web', desktop: 'Desktop app', mobile: 'Mobile app' };
const bold = (list) => list.map((a) => `**${a}**`).join(', ');

function platformBlock(c) {
  const out = [`**Platforms:** ${['web', 'desktop', 'mobile'].map((k) => `${LABEL[k]}: ${c.platforms[k]}`).join(' · ')}.`];
  if (c.platforms.mobile === 'no') out.push(`**On mobile:** don't use. ${c.mobileNote}${c.mobileAlternatives.length ? ` Use instead: ${bold(c.mobileAlternatives)}.` : ''}`);
  else if (c.platforms.mobile === 'adapt') out.push(`**On mobile:** ${c.mobileNote}${c.mobileAlternatives.length ? ` See ${bold(c.mobileAlternatives)}.` : ''}`);
  else if (c.mobileNote) out.push(`**On mobile:** ${c.mobileNote}`);
  if (c.platforms.desktop === 'no') out.push(`**On desktop:** don't use. ${c.desktopNote} Use instead: ${bold(c.desktopAlternatives)}.`);
  out.push(`**Covers:** ${c.summary}. Source: \`${c.source}\`.`);
  return out.join('\n\n');
}

const cell = (s) => (s === 'no' ? '**no**' : s);
function availabilityTable() {
  const rows = ['| Component | Web | Desktop | Mobile | On mobile |', '| --- | --- | --- | --- | --- |'];
  for (const c of components) {
    let what = c.mobileNote;
    if (c.platforms.mobile === 'no') what = (c.mobileAlternatives.length ? `use ${c.mobileAlternatives.join(', ')}. ` : '') + c.mobileNote;
    else if (c.platforms.desktop === 'no') what = `${c.mobileNote} (Desktop: ${c.desktopAlternatives.join(', ')}.)`;
    rows.push(`| ${c.name} | ${cell(c.platforms.web)} | ${cell(c.platforms.desktop)} | ${cell(c.platforms.mobile)} | ${what.trim()} |`);
  }
  return rows.join('\n');
}
function swapsTable() {
  const rows = ['| Desktop / web | On mobile use |', '| --- | --- |'];
  for (const c of components) if (c.platforms.mobile === 'no' && c.mobileAlternatives.length) rows.push(`| ${c.name} | ${c.mobileAlternatives.join(', ')} |`);
  return rows.join('\n');
}

// Replace the text between <!-- generated:KEY --> and <!-- /generated:KEY --> markers.
function fill(text, key, body, file) {
  const re = new RegExp(`(<!-- generated:${key} -->)[\\s\\S]*?(<!-- /generated:${key} -->)`);
  if (!re.test(text)) throw new Error(`${file}: missing <!-- generated:${key} --> markers`);
  return text.replace(re, (_m, a, b) => `${a}\n${body}\n${b}`);
}

const outputs = new Map();
outputs.set('platforms.json', JSON.stringify({
  $comment: 'Generated from components/registry.json by scripts/generate.mjs. Do not edit.',
  statuses: { yes: 'use as is', adapt: 'use with the change in the note', no: "don't use; use the alternatives" },
  platforms: { web: 'browser', desktop: 'Electron app', mobile: 'Capacitor app (iOS, Android)' },
  components: Object.fromEntries(components.map((c) => [c.name, { ...c.platforms, mobileNote: c.mobileNote, mobileAlternatives: c.mobileAlternatives, desktopNote: c.desktopNote, desktopAlternatives: c.desktopAlternatives }])),
}, null, 1) + '\n');
for (const c of components) {
  const f = `components/${c.name}/README.md`;
  outputs.set(f, fill(read(f), 'platforms', platformBlock(c), f));
}
let mobile = read('mobile.md');
mobile = fill(mobile, 'swaps', swapsTable(), 'mobile.md');
mobile = fill(mobile, 'availability', availabilityTable(), 'mobile.md');
outputs.set('mobile.md', mobile);

// ---- tokens: tokens.json is the source for tokens.css and the colour blocks in code/flybyte.css
const tokens = JSON.parse(read('tokens.json'));
const colours = tokens.color.tokens;
const shadows = tokens.shadow.tokens;
// Accent-driven tokens follow the user's accent at runtime (defined once in flybyte.css from Mantine's primary colour);
// tokens.json keeps their default (Gray) values for reference only.
const ACCENT_DRIVEN = new Set(['fb-primary', 'fb-on-primary', 'fb-focus', 'fb-nav-active-from', 'fb-nav-active-to', 'fb-nav-active-border']);
const decl = (n, v) => `  --${n}: ${v};`;
const scheme = (t, s) => (typeof t.value === 'object' ? t.value[s] : t.value);
{
  const L = ['/* Flybyte UI — generated from tokens.json by scripts/generate.mjs. Do not edit. */'];
  L.push(':root, [data-theme="dark"] {', ...colours.map((t) => decl(t.name, scheme(t, 'dark'))), ...shadows.map((t) => decl(t.name, scheme(t, 'dark'))), '}');
  L.push('[data-theme="light"] {', ...colours.filter((t) => typeof t.value === 'object').map((t) => decl(t.name, t.value.light)), ...shadows.map((t) => decl(t.name, scheme(t, 'light'))), '}');
  L.push(':root {', ...[...tokens.spacing.tokens, ...tokens.radius.tokens, ...tokens.size.tokens].map((t) => decl(t.name, t.value)),
    ...Object.entries(tokens.type.families).map(([k, v]) => decl(`font-${k}`, v)), '}');
  for (const g of tokens.type.groups) for (const st of g.styles) {
    const fam = st.family || g.family;
    L.push(`.${st.name} { font-family: var(--font-${fam}); font-size: ${st.fontSize}; line-height: ${st.lineHeight}; font-weight: ${st.fontWeight};${st.letterSpacing ? ` letter-spacing: ${st.letterSpacing};` : ''} }`);
  }
  outputs.set('tokens.css', L.join('\n') + '\n');
  const block = (s) => colours.filter((t) => t.name.startsWith('fb-') && !ACCENT_DRIVEN.has(t.name)).map((t) => decl(t.name, scheme(t, s))).join('\n');
  let css = read('code/flybyte.css');
  for (const s of ['dark', 'light']) {
    const re = new RegExp(`(/\\* generated:tokens-${s} \\*/)[\\s\\S]*?(  /\\* /generated:tokens-${s} \\*/)`);
    if (!re.test(css)) throw new Error(`code/flybyte.css: missing /* generated:tokens-${s} */ markers`);
    css = css.replace(re, (_m, a, b) => `${a}\n${block(s)}\n${b}`);
  }
  outputs.set('code/flybyte.css', css);
}

let stale = 0;
for (const [f, content] of outputs) {
  const full = path.join(ROOT, f);
  const before = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
  if (before === content) continue;
  stale++;
  if (CHECK) console.error(`out of date: ${f}`); else fs.writeFileSync(full, content);
}
if (CHECK && stale) { console.error(`\n${stale} generated file(s) are out of date: run \`npm run generate\` and commit the result.`); process.exit(1); }
console.log(CHECK ? 'Generated files are up to date.' : `Generated ${outputs.size} files (${stale} changed).`);
