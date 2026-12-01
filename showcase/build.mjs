// Builds the static Flybyte UI showcase (GitHub Pages) into ./dist.
// Every component page renders its live Mantine preview twice: dark and light.
import { build } from 'esbuild';
import { marked } from 'marked';
import { heroHtml } from './banner.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const REPO_URL = 'https://github.com/flybyte/design-system';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => { const f = path.join(DIST, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

// ---- JS bundle (all previews) ----
await build({
  entryPoints: [path.join(ROOT, 'showcase/entry.tsx')],
  bundle: true, minify: true, format: 'iife', target: 'es2020', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: path.join(DIST, 'assets/bundle.js'), logLevel: 'warning',
});

// ---- CSS: Mantine styles, then flybyte.css (fonts @import must come first) ----
// Fonts are self-hosted (no Google Fonts request): identical text rendering on every machine, which visual tests rely on.
const FONT_FILES = {
  'inter-latin.woff2': 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'inter-latin-ext.woff2': 'node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2',
  'jetbrains-mono-400.woff2': 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
  'jetbrains-mono-500.woff2': 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2',
  'jetbrains-mono-700.woff2': 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2',
};
fs.mkdirSync(path.join(DIST, 'assets/fonts'), { recursive: true });
for (const [name, src] of Object.entries(FONT_FILES)) fs.copyFileSync(path.join(ROOT, src), path.join(DIST, 'assets/fonts', name));
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const face = (family, file, weight, range) => `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(fonts/${file}) format('woff2');${range ? `unicode-range:${range};` : ''}}`;
const FONTS = [
  face('Inter', 'inter-latin.woff2', '100 900', LATIN), face('Inter', 'inter-latin-ext.woff2', '100 900', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'),
  face('JetBrains Mono', 'jetbrains-mono-400.woff2', 400), face('JetBrains Mono', 'jetbrains-mono-500.woff2', 500), face('JetBrains Mono', 'jetbrains-mono-700.woff2', 700),
].join('\n');
const MANTINE = ['core', 'dates', 'charts', 'notifications', 'spotlight', 'dropzone', 'carousel', 'code-highlight', 'nprogress'];
const css = [FONTS, ...MANTINE.map((p) => `/* @mantine/${p} */\n` + read(`node_modules/@mantine/${p}/styles.css`)), read('code/flybyte.css')]
  .join('\n').replace(/^@import url\([^)]*\);\s*$/gm, '');
write('assets/bundle.css', css);
write('assets/tokens.css', read('tokens.css'));
write('assets/fonts.css', FONTS.replace(/url\(fonts\//g, 'url(fonts/'));
for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) if (f.endsWith('.svg')) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(DIST, 'assets', f));

// ---- Accent presets (numbered 1-20), read from the generated theme ----
const ACCENTS = [...read('code/theme.ts').matchAll(/^\s+(fb\w+): \[([^\]]+)\], \/\/ (\d+)\. (.+)$/gm)]
  .map(([, key, shades, n, label]) => ({ key, n: +n, label, swatch: shades.split(',')[4].trim().replace(/'/g, '') }))
  .sort((a, b) => a.n - b.n);
const PRESETS = ACCENTS.filter((a) => a.n < 10), DEEPS = ACCENTS.filter((a) => a.n > 10);
if (!PRESETS.length || PRESETS.length !== DEEPS.length) throw new Error(`Accent list in code/theme.ts looks wrong (${ACCENTS.length} entries)`);
const DEFAULT_ACCENT = 'fbGray';
const DEFAULT_N = ACCENTS.find((a) => a.key === DEFAULT_ACCENT)?.n;

// Cache-busting: GitHub Pages lets browsers cache files for 10 minutes, so asset URLs carry a content hash.
const hashOf = (p) => crypto.createHash('sha1').update(fs.readFileSync(path.join(DIST, p))).digest('hex').slice(0, 10);
const V = { js: hashOf('assets/bundle.js'), css: hashOf('assets/bundle.css'), tokens: hashOf('assets/tokens.css') };

// ---- Preview host: preview.html?c=Button&theme=dark ----
write('preview.html', `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Flybyte UI preview</title>
<script>var q=new URLSearchParams(location.search),H=document.documentElement;
function setTheme(t){H.setAttribute('data-theme',t==='dark'?'dark':'light')}
if(q.get('platform'))H.setAttribute('data-platform',q.get('platform'));if(q.get('pointer'))H.setAttribute('data-pointer',q.get('pointer'));
var th=q.get('theme');try{th=localStorage.getItem('fb-theme')||th}catch(e){}setTheme(th);
try{var a=localStorage.getItem('fb-accent');if(a)window.FLYBYTE_ACCENT=a}catch(e){}
function setAccent(a){if(a)window.dispatchEvent(new CustomEvent('flybyte:accent',{detail:a}))}
function setDensity(d){H.setAttribute('data-density',d==='comfortable'?'comfortable':'compact')}
try{setDensity(localStorage.getItem('fb-density'))}catch(e){}
addEventListener('message',function(e){var d=e.data||{};if(d.fbAccent)setAccent(d.fbAccent);if(d.fbTheme)setTheme(d.fbTheme);if(d.fbDensity)setDensity(d.fbDensity)});
addEventListener('storage',function(e){if(e.key==='fb-accent')setAccent(e.newValue);if(e.key==='fb-theme')setTheme(e.newValue);if(e.key==='fb-density')setDensity(e.newValue)});</script>
<link rel="stylesheet" href="assets/tokens.css?v=${V.tokens}"><link rel="stylesheet" href="assets/bundle.css?v=${V.css}">
<style>html,body{margin:0;background:var(--fb-body)}</style></head>
<body><div id="root"></div><script src="assets/bundle.js?v=${V.js}"></script>
<script>
FlybyteUI.mount(q.get('c')||'Button',document.getElementById('root'));
var id=q.get('id');function post(){parent.postMessage({fbPreview:id,height:document.documentElement.scrollHeight},'*')}
new ResizeObserver(post).observe(document.body);setTimeout(post,300);setTimeout(post,1200);
</script></body></html>`);

// ---- Docs pages ----
const SITE_V = crypto.createHash('sha1').update(read('showcase/site.css')).digest('hex').slice(0, 10);
// Component list: components/registry.json is the single source (see scripts/generate.mjs).
const REGISTRY = JSON.parse(read('components/registry.json'));
const TEMPLATE_GROUPS = new Set(REGISTRY.templateGroups ?? []);
const cards = REGISTRY.components.map((c) => ({ ...c, covers: c.summary, height: c.preview.height, wide: c.preview.wide,
  section: TEMPLATE_GROUPS.has(c.group) ? 'templates' : 'components' }));
const groups = [...new Set(cards.map((c) => c.group))];
const API = JSON.parse(read('components/api.json')).components;
const groupsOf = (section) => groups.filter((g) => cards.some((c) => c.group === g && c.section === section));
const DOCS = [['index', 'Overview', 'README.md'], ['brand', 'Brand', 'brand.md'], ['foundations', 'Foundations', 'foundations.md'], ['theming', 'Theming & accents', 'theming.md'], ['mobile', 'Mobile and platforms', 'mobile.md'], ['accessibility', 'Accessibility', 'ACCESSIBILITY.md'], ['mantine', 'Mantine inventory', 'mantine.md'], ['tokens', 'Tokens', null], ['agents', 'For AI agents', 'AGENTS.md']];
// Brand page: the real marks from assets/, on both grounds, with downloads.
const BRAND_SHOWCASE = (pre) => `<div class="brand-show">
<figure class="brand-tile"><div class="brand-grounds"><div class="brand-ground light"><img src="${pre}assets/flybyte-logo.svg" alt="Flybyte logo mark on a light ground" height="44"></div><div class="brand-ground dark"><img src="${pre}assets/flybyte-logo.svg" alt="Flybyte logo mark on a dark ground" height="44"></div></div><figcaption><b>Logo mark</b> · the identity · <a href="${pre}assets/flybyte-logo.svg" download>flybyte-logo.svg</a></figcaption></figure>
<figure class="brand-tile"><div class="brand-icons">${[16, 24, 32, 40, 48].map((s) => `<span><img src="${pre}assets/flybyte-icon.svg" alt="" width="${s}" height="${s}"><small>${s}</small></span>`).join('')}</div><figcaption><b>App icon</b> · square slots: rail, favicon · <a href="${pre}assets/flybyte-icon.svg" download>flybyte-icon.svg</a></figcaption></figure>
<figure class="brand-tile"><div class="brand-lockups"><span class="brand-lockup"><img src="${pre}assets/flybyte-logo.svg" alt="" height="26">Flybyte</span><span class="brand-lockup"><img src="${pre}assets/flybyte-logo.svg" alt="" height="26">Flybyte <em>Wiki</em></span></div><figcaption><b>Lockup</b> · mark + name, product name optional</figcaption></figure>
<figure class="brand-tile"><div class="brand-mascot"><img src="${pre}assets/flybyte-mascot.svg" alt="" width="88" height="88"><div><b>Welcome to Flybyte Wiki</b><span>Create your first page to get started.</span></div></div><figcaption><b>Mascot</b> · the personality, never the app icon · <a href="${pre}assets/flybyte-mascot.svg" download>flybyte-mascot.svg</a></figcaption></figure>
</div>`;
// Wireframe of the Mission Control app shell (themed with the site tokens).
const MOCK_APP_SHELL = (pre) => `<figure class="mock" aria-label="App shell layout: workspace rail, sub-navigation, page header and content">
<div class="mock-shell">
  <div class="mock-rail" data-n="1">
    <img class="mock-logo" src="${pre}assets/flybyte-icon.svg" alt=""><span class="mock-sep"></span>
    <span class="mock-tile">MK</span><span class="mock-tile is-active">AC<i>3</i></span><span class="mock-tile">FN</span><span class="mock-tile is-add">+</span>
  </div>
  <div class="mock-subnav" data-n="2">
    <span class="mock-over">DOCUMENTS</span>
    <span class="mock-nav is-active"><b></b>All documents<em>128</em></span>
    <span class="mock-nav"><b></b>Shared with me<em>6</em></span>
    <span class="mock-nav"><b></b>Recent</span>
    <span class="mock-nav"><b></b>Trash</span>
  </div>
  <div class="mock-main">
    <div class="mock-header" data-n="3">
      <div><span class="mock-title">Page title</span><span class="mock-sub">One-line subtitle</span></div>
      <div class="mock-actions"><span class="mock-btn">Action</span><span class="mock-btn is-filled">Primary</span><span class="mock-seg"><i></i><i></i></span><span class="mock-avatar"></span></div>
    </div>
    <div class="mock-content" data-n="4"><span class="mock-card"></span><span class="mock-card"></span><span class="mock-card"></span><span class="mock-card is-wide"></span></div>
  </div>
</div>
<figcaption>
  <span><b>1</b> Workspace rail · 70px</span>
  <span><b>2</b> Sub-navigation · 216px · optional</span>
  <span><b>3</b> Page header</span>
  <span><b>4</b> Content · padding 18 / 36 / 36px</span>
</figcaption>
</figure>`;
const md = (s, pre = '') => marked.parse(s)
  .replace(/href="(?!https?:)([^"#]+)\.md(#[^"]*)?"/g, (m, p, h) => `href="${path.basename(p) === 'README' ? 'index' : path.basename(p)}.html${h || ''}"`)
  // layout mockups replace their placeholder comments
  .replace(/<!-- mockup:app-shell -->/g, () => MOCK_APP_SHELL(pre)).replace(/<!-- brand:showcase -->/g, () => BRAND_SHOWCASE(pre))
  // wide code blocks scroll: make them reachable by keyboard
  .replace(/<pre>/g, '<pre tabindex="0">')
  // inline colour codes get a swatch: `#3c7bff` -> [■ #3c7bff]
  .replace(/<code>(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))<\/code>/g, '<code class="hex"><span class="sw-hex" style="background:$1" aria-hidden="true"></span>$1</code>');

// Top-level sections (header tabs). The sidebar lists the pages of the current section only.
const SECTIONS = [
  { key: 'docs', label: 'Docs', href: 'index.html', intro: '' },
  { key: 'components', label: 'Components', href: 'components.html',
    intro: 'Building blocks: one Mantine component or a small Flybyte composition, with its props, states, platforms and usage guide.' },
  { key: 'templates', label: 'Templates', href: 'templates.html',
    intro: 'Compositions of components: application patterns (how a feature behaves, with its key rule) and example screens (whole pages, with their layout rules in the guide). Start a new screen from the closest one.' },
];
const sectionOf = (active) => (DOCS.some(([k]) => k === active) ? 'docs' : SECTIONS.some((x) => x.key === active) ? active : cards.find((c) => c.name === active)?.section ?? 'docs');
const link = (href, label, isActive) => `<a href="${href}"${isActive ? ' class="active" aria-current="page"' : ''}>${label}</a>`;
const nav = (active, pre) => {
  const section = sectionOf(active);
  const brand = `<a class="brand" href="${pre}index.html"><img src="${pre}assets/flybyte-icon.svg" alt="" width="28" height="28"><span>Flybyte UI</span></a>`;
  if (section === 'docs') return `${brand}<nav aria-label="Docs">${DOCS.map(([k, t]) => link(`${pre}${k}.html`, t, active === k)).join('')}</nav>`;
  const sec = SECTIONS.find((x) => x.key === section);
  return `${brand}<nav aria-label="${sec.label}">${link(`${pre}${sec.href}`, 'Overview', active === section)}
${groupsOf(section).map((g) => `<div class="nav-label">${esc(g)}</div>${cards.filter((c) => c.group === g).map((c) => link(`${pre}components/${c.name}.html`, esc(c.name), active === c.name)).join('')}`).join('')}</nav>`;
};
const sectionTabs = (active, pre) => {
  const cur = sectionOf(active);
  return `<nav class="sections" aria-label="Sections">${SECTIONS.map((x) => `<a href="${pre}${x.href}"${x.key === cur ? ' class="active" aria-current="true"' : ''}>${x.label}</a>`).join('')}</nav>`;
};

const accentPicker = () => {
  const sw = (a) => `<button type="button" class="accent-sw" data-accent="${a.key}" title="${a.n}. ${esc(a.label)}" aria-label="${a.n}. ${esc(a.label)}" aria-pressed="false"><span style="background:${a.swatch}"></span><small>${a.n}</small></button>`;
  return `<div class="accent-picker"><button class="icon-btn" id="accent-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Accent" title="Accent"><span class="sw-dot"></span></button>
<div class="accent-pop" id="accent-pop" hidden>
<p class="accent-pop-label">Accent <span class="accent-num"></span></p>
<div class="accent-row" data-set="base">${PRESETS.map(sw).join('')}</div>
<div class="accent-row" data-set="deep" hidden>${DEEPS.map(sw).join('')}</div>
<label class="accent-deep"><input type="checkbox" id="accent-deep"> Darker colours <small>(${DEEPS[0].n}–${DEEPS[DEEPS.length - 1].n})</small></label>
<p class="accent-hint">Applies to every preview on every page. ${DEFAULT_N} (Gray) is the default.</p></div></div>`;
};

const SUN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M3 12h1m8-9v1m8 8h1m-9 8v1M5.6 5.6l.7.7m12.1-.7-.7.7m0 11.4.7.7m-12.1-.7-.7.7"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446A9 9 0 1 1 12 2.992z"/></svg>';
const DENSITY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><path d="M9 3l3-2 3 2M9 21l3 2 3-2"/></svg>';
// Density toggle for the previews: pressed = comfortable (larger controls, 36–40px), not pressed = compact (default).
const densityToggle = () => `<button type="button" class="icon-btn" id="density-btn" aria-label="Comfortable density" aria-pressed="false">${DENSITY}</button>`;
// One round button: shows the moon in light mode (click: dark) and the sun in dark mode (click: light).
const themeSwitch = () => `<button type="button" class="icon-btn" id="theme-btn" aria-label="Switch to dark theme" title="Switch to dark theme"><span class="ic-moon">${MOON}</span><span class="ic-sun">${SUN}</span></button>`;

const page = (title, active, body, pre = '') => `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Flybyte UI</title>
<script>try{var t=localStorage.getItem('fb-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="icon" href="${pre}assets/flybyte-icon.svg"><link rel="stylesheet" href="${pre}assets/fonts.css?v=${V.css}"><link rel="stylesheet" href="${pre}assets/tokens.css?v=${V.tokens}"><link rel="stylesheet" href="${pre}site.css?v=${SITE_V}">
</head><body>
<a class="skip-link" href="#content">Skip to content</a>
<aside class="side">${nav(active, pre)}</aside>
<main class="main">
<header class="top">${sectionTabs(active, pre)}<span class="spacer"></span>
<div class="site-search"><input id="site-search" type="search" role="combobox" aria-label="Search components and guides" aria-autocomplete="list" aria-expanded="false" aria-controls="site-search-list" placeholder="Search  /" autocomplete="off" spellcheck="false"><ul id="site-search-list" role="listbox" aria-label="Results" hidden></ul></div>
<a class="btn" href="${REPO_URL}">GitHub</a>${densityToggle()}${accentPicker()}${themeSwitch()}</header>
<article class="content" id="content" tabindex="-1">${body}</article></main>
<script>
(function(){var inp=document.getElementById('site-search'),list=document.getElementById('site-search-list'),idx=null,items=[],cur=-1,pre=${JSON.stringify(pre)};
function load(){if(idx)return Promise.resolve(idx);return fetch(pre+'search.json').then(function(r){return r.json()}).then(function(j){idx=j;return j})}
function score(e,q){var n=e.n.toLowerCase(),t=(e.n+' '+(e.g||'')+' '+(e.d||'')).toLowerCase(),w=q.split(/\s+/).filter(Boolean);if(!w.every(function(x){return t.indexOf(x)>=0}))return 0;return n===q?100:n.indexOf(q)===0?60:n.indexOf(q)>=0?40:10}
function close(){list.hidden=true;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');cur=-1}
function mark(i){cur=i;[].forEach.call(list.children,function(li,k){li.setAttribute('aria-selected',String(k===i))});if(i>=0){inp.setAttribute('aria-activedescendant','ss-'+i);list.children[i].scrollIntoView({block:'nearest'})}}
function render(){var q=inp.value.trim().toLowerCase();if(!q){close();return}load().then(function(ix){items=ix.map(function(e){return[score(e,q),e]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,8).map(function(x){return x[1]});
list.innerHTML=items.length?items.map(function(e,i){return '<li role="option" id="ss-'+i+'" aria-selected="false" data-u="'+e.u+'"><b>'+e.n+(e.b?' <small class="status-b" data-s="beta">Beta</small>':'')+'</b><span>'+e.s+(e.g?' · '+e.g:'')+'</span>'+(e.d?'<em>'+e.d+'</em>':'')+'</li>'}).join(''):'<li class="none" role="option" aria-disabled="true">No results</li>';
list.hidden=false;inp.setAttribute('aria-expanded','true');mark(items.length?0:-1)})}
function go(i){var e=items[i];if(e)location.href=pre+e.u}
inp.addEventListener('input',render);inp.addEventListener('focus',function(){load();if(inp.value)render()});
inp.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();if(list.hidden)render();else mark(Math.min(cur+1,items.length-1))}else if(e.key==='ArrowUp'){e.preventDefault();mark(Math.max(cur-1,0))}else if(e.key==='Enter'){if(cur>=0){e.preventDefault();go(cur)}}else if(e.key==='Escape'){if(!list.hidden){e.stopPropagation();close()}else inp.value=''}});
list.addEventListener('mousedown',function(e){var li=e.target.closest('[data-u]');if(li){e.preventDefault();location.href=pre+li.dataset.u}});
inp.addEventListener('blur',function(){setTimeout(close,100)});
document.addEventListener('keydown',function(e){if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();inp.focus()}})})();
function frames(msg){document.querySelectorAll('iframe').forEach(function(f){f.contentWindow&&f.contentWindow.postMessage(msg,'*')})}
(function(){var H=document.documentElement,b=document.getElementById('theme-btn');
function mark(t){var l='Switch to '+(t==='dark'?'light':'dark')+' theme';b.setAttribute('aria-label',l);b.title=l}
b.onclick=function(){var t=H.getAttribute('data-theme')==='dark'?'light':'dark';H.setAttribute('data-theme',t);try{localStorage.setItem('fb-theme',t)}catch(e){}mark(t);frames({fbTheme:t})};
mark(H.getAttribute('data-theme')==='dark'?'dark':'light')})();
(function(){var A=${JSON.stringify(ACCENTS.map(({ key, n, label, swatch }) => ({ key, n, label, swatch })))},cur='${DEFAULT_ACCENT}';
try{cur=localStorage.getItem('fb-accent')||cur}catch(e){}
var btn=document.getElementById('accent-btn'),pop=document.getElementById('accent-pop'),deep=document.getElementById('accent-deep');
function isDeep(k){return /Deep$/.test(k)}
function showSet(d){deep.checked=d;pop.querySelector('[data-set=base]').hidden=d;pop.querySelector('[data-set=deep]').hidden=!d}
deep.onchange=function(){var d=deep.checked,k=d?(isDeep(cur)?cur:cur+'Deep'):cur.replace(/Deep$/,'');showSet(d);apply(k)};
function show(k){var a=A.find(function(x){return x.key===k})||A.find(function(x){return x.key==='${DEFAULT_ACCENT}'});btn.querySelector('.sw-dot').style.background=a.swatch;pop.querySelector('.accent-num').textContent=a.n+' · '+a.label;btn.setAttribute('aria-label','Accent: '+a.n+' · '+a.label);btn.title='Accent: '+a.n+' · '+a.label;
pop.querySelectorAll('[data-accent]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.accent===a.key))})}
function apply(k){cur=k;try{localStorage.setItem('fb-accent',k)}catch(e){}show(k);frames({fbAccent:k})}
btn.onclick=function(e){e.stopPropagation();var o=pop.hidden;pop.hidden=!o;btn.setAttribute('aria-expanded',String(o))};
pop.onclick=function(e){var t=e.target.closest('[data-accent]');if(t)apply(t.dataset.accent)};
document.addEventListener('click',function(e){if(!pop.hidden&&!pop.contains(e.target)){pop.hidden=true;btn.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){pop.hidden=true;btn.setAttribute('aria-expanded','false')}});
showSet(isDeep(cur));show(cur);})();
(function(){var b=document.getElementById('density-btn'),on=false;try{on=localStorage.getItem('fb-density')==='comfortable'}catch(e){}
function mark(){b.setAttribute('aria-pressed',String(on));b.title=on?'Density: comfortable (larger controls in the previews)':'Density: compact (click for larger controls in the previews)'}
b.onclick=function(){on=!on;var d=on?'comfortable':'compact';try{localStorage.setItem('fb-density',d)}catch(e){}mark();frames({fbDensity:d})};mark()})();
document.querySelectorAll('.view-switch').forEach(function(g){var fig=g.closest('figure'),f=fig.querySelector('iframe'),base=f.getAttribute('src');
g.onclick=function(e){var b=e.target.closest('[data-view]');if(!b)return;
g.querySelectorAll('[data-view]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});fig.dataset.view=b.dataset.view;f.src=base+b.dataset.q}});
// Preview frames report their height. A document is never shorter than its frame, so a frame that grew once (e.g. while
// unstyled) could never shrink: shrink it to its minimum first and measure again, in one task so nothing is painted between.
addEventListener('message',function(e){var d=e.data||{};if(!d.fbPreview)return;var f=document.getElementById(d.fbPreview);if(!f)return;var min=+f.dataset.min,h=d.height;try{f.style.height=min+'px';h=f.contentDocument.documentElement.scrollHeight}catch(x){}f.style.height=Math.max(min,h)+'px'});
</script></body></html>`;

for (const [k, t, src] of DOCS) {
  if (!src) continue;
  // Start page: theme-aware hero replaces the README's static banner.
  const body = k === 'index' ? heroHtml() + md(read(src).replace(/<picture>[\s\S]*?<\/picture>\s*/, '')) : md(read(src));
  write(`${k}.html`, page(t, k, body));
}

// The Brand component page moved to Docs → Brand (FlybyteMark stays a component): keep old links working.
write('components/Brand.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved · Flybyte UI</title><meta http-equiv="refresh" content="0; url=../brand.html"><link rel="canonical" href="../brand.html"></head><body><p>Brand is now in the docs: <a href="../brand.html">Brand</a>.</p></body></html>`);
// The App patterns page moved to Templates: keep old links working.
write('patterns.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved · Flybyte UI</title><meta http-equiv="refresh" content="0; url=templates.html"><link rel="canonical" href="templates.html"></head><body><p>App patterns are now part of <a href="templates.html">Templates</a>.</p></body></html>`);

// Tokens page
const tokens = JSON.parse(read('tokens.json'));
const sw = (v) => `<span class="sw" style="background:${esc(v)}"></span><code>${esc(v)}</code>`;
// a token with one value is the same in both schemes
const rows = tokens.color.tokens.map((t) => `<tr><td><code>--${esc(t.name)}</code></td><td>${sw(t.value.dark ?? t.value)}</td><td>${sw(t.value.light ?? t.value)}</td><td>${esc(t.usage || '')}</td></tr>`).join('');
// Typography: font families with a sample, then every text style rendered in its own size and weight
const T = tokens.type;
const typeHtml = `<h2 id="typography">Typography</h2>
<p>Fonts: <b>Inter</b> for interface and reading text, <b>JetBrains Mono</b> for code and machine text. Both load from Google Fonts at the top of <code>code/flybyte.css</code>; system fonts are the fallback. In Mantine use <code>Title</code> / <code>Text</code> sizes (see Typography); in CSS use the families below.</p>
<div class="table-wrap"><table class="tokens"><thead><tr><th>Family</th><th>Stack</th><th>Sample</th></tr></thead><tbody>${Object.entries(T.families).map(([k, v]) => `<tr><td><code>font-${esc(k)}</code></td><td><code>${esc(v)}</code></td><td style="font-family:${esc(v)};font-size:15px">The quick brown fox · 0123456789</td></tr>`).join('')}</tbody></table></div>
${T.groups.map((g) => `<h3>${esc(g.name)}</h3><div class="table-wrap"><table class="tokens type-specimen"><thead><tr><th>Style</th><th>Size / line height / weight</th><th>Sample</th><th>Usage</th></tr></thead><tbody>${g.styles.map((st) => `<tr><td><code>${esc(st.name)}</code></td><td><code>${esc(st.fontSize)} / ${st.lineHeight} / ${st.fontWeight}${st.letterSpacing ? ` · ${esc(st.letterSpacing)}` : ''}</code></td><td style="font-family:${esc(T.families[st.family || g.family] || T.families.ui)};font-size:${esc(st.fontSize)};line-height:${st.lineHeight};font-weight:${st.fontWeight};${st.letterSpacing ? `letter-spacing:${esc(st.letterSpacing)};` : ''}${st.textTransform ? `text-transform:${esc(st.textTransform)};` : ''}">${esc(st.sample || st.name)}</td><td>${esc(st.usage || '')}</td></tr>`).join('')}</tbody></table></div>`).join('')}`;
const other = Object.entries(tokens).filter(([k]) => !['name', 'version', 'color', 'type'].includes(k))
  .map(([k, v]) => `<h2>${esc(k[0].toUpperCase() + k.slice(1))}</h2><pre><code>${esc(JSON.stringify(v, null, 2))}</code></pre>`).join('');
write('tokens.html', page('Tokens', 'tokens', `<h1>Tokens</h1><p>Source: <code>tokens.json</code> and <code>tokens.css</code>. Colours per scheme; use them as <code>var(--fb-*)</code>.</p>
<p>On this page: <a href="#colour">Colour</a> · <a href="#typography">Typography</a> · spacing, radius, sizes and shadows below.</p>
<h2 id="colour">Colour</h2><div class="table-wrap"><table class="tokens"><thead><tr><th>Token</th><th>Dark</th><th>Light</th><th>Usage</th></tr></thead><tbody>${rows}</tbody></table></div>${typeHtml}${other}`));

// Section overviews: components.html and templates.html
const PLAT_SHORT = (c) => (c.platforms.desktop === 'no' ? 'Mobile only' : c.platforms.mobile === 'no' ? 'Not on mobile' : c.platforms.mobile === 'adapt' ? 'Adapts on mobile' : '');
for (const sec of SECTIONS.filter((x) => x.key !== 'docs')) {
  const list = cards.filter((c) => c.section === sec.key);
  // templates.md adds the layouts that have no example screen yet, below the cards.
  const more = sec.key === 'templates' ? md(read('templates.md')) : '';
  const body = `<h1>${sec.label}</h1><p class="covers">${esc(sec.intro)} ${list.length} in total.</p>
${groupsOf(sec.key).map((g) => `<h2>${esc(g)}</h2><ul class="index-grid">${cards.filter((c) => c.group === g).map((c) => `<li><a class="index-card" href="components/${c.name}.html"><b>${esc(c.name)}${c.status === 'beta' ? ' <span class="status-b" data-s="beta">Beta</span>' : ''}</b><span>${esc(c.covers)}</span>${c.rule ? `<span class="rule">${esc(c.rule)}</span>` : ''}${PLAT_SHORT(c) ? `<small>${PLAT_SHORT(c)}</small>` : ''}</a></li>`).join('')}</ul>`).join('')}${more}`;
  write(`${sec.href}`, page(sec.label, sec.key, body));
}

// Component pages
const PLAT = { web: 'Web', desktop: 'Desktop app', mobile: 'Mobile app' };
const cardNames = new Set(cards.map((c) => c.name));
const clink = (n) => (cardNames.has(n) ? `<a href="${n}.html">${esc(n)}</a>` : esc(n));
const VIEWPORTS = [
  { key: 'desktop', label: 'Desktop', q: '', title: 'Full width of this page' },
  { key: 'tablet', label: 'iPad · 820', q: '&pointer=coarse', title: 'iPad Air portrait, 820px, touch' },
  { key: 'iphone', label: 'iPhone · 393', q: '&platform=mobile', title: 'iPhone 16, 393px, mobile app', phone: true },
  { key: 'galaxy', label: 'Galaxy · 360', q: '&platform=mobile', title: 'Samsung Galaxy S24, 360px, mobile app', phone: true },
];
const platformBlock = (c) => {
  const badges = `<ul class="plat" aria-label="Platforms">${Object.keys(PLAT).map((k) => `<li class="plat-b" data-s="${c.platforms[k]}">${PLAT[k]} <b>${c.platforms[k] === 'yes' ? '✓' : c.platforms[k] === 'no' ? 'not used' : 'adapt'}</b></li>`).join('')}</ul>`;
  const alts = (list) => (list.length ? ` Use instead: ${list.map(clink).join(', ')}.` : '');
  let note = '';
  if (c.platforms.mobile === 'no') note = `<p class="plat-note" data-s="no"><strong>Mobile app:</strong> don't use. ${esc(c.mobileNote)}${alts(c.mobileAlternatives)}</p>`;
  else if (c.platforms.mobile === 'adapt') note = `<p class="plat-note" data-s="adapt"><strong>Mobile app:</strong> ${esc(c.mobileNote)}${c.mobileAlternatives.length ? ` See ${c.mobileAlternatives.map(clink).join(', ')}.` : ''}</p>`;
  else if (c.mobileNote) note = `<p class="plat-note" data-s="yes"><strong>Mobile app:</strong> ${esc(c.mobileNote)}</p>`;
  if (c.platforms.desktop === 'no') note += `<p class="plat-note" data-s="no"><strong>Desktop:</strong> don't use. ${esc(c.desktopNote)}${alts(c.desktopAlternatives)}</p>`;
  return `<div class="plat-wrap">${badges}${note}</div>`;
};
// API reference from components/api.json (read from the TypeScript source by scripts/generate.mjs)
const code = (t) => `<code>${esc(t)}</code>`;
function apiSection(c) {
  const a = API[c.name];
  if (!a) return '';
  const one = (e) => {
    const head = `<h3 id="api-${esc(e.name)}">${esc(e.name)} <span class="api-kind">${e.kind}</span></h3>${e.description ? `<p>${md(e.description).replace(/^<p>|<\/p>\s*$/g, '')}</p>` : ''}`;
    if (e.props?.length) return `${head}<div class="api-table-wrap" tabindex="0" role="region" aria-label="${esc(e.name)} props"><table class="api-table"><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead><tbody>${e.props.map((p) => `<tr><td>${code(p.name)}${p.required ? ' <span class="api-req" title="required">required</span>' : ''}</td><td>${code(p.type)}</td><td>${p.default ? code(p.default) : '—'}</td><td>${p.description ? md(p.description).replace(/^<p>|<\/p>\s*$/g, '') : ''}</td></tr>`).join('')}</tbody></table></div>`;
    if (e.params) return `${head}<p>${code(`${e.name}(${e.params.join(', ')})${e.returns ? `: ${e.returns}` : ''}`)}</p>`;
    if (e.definition) return `${head}<pre><code>${esc(e.definition)}</code></pre>`;
    return head;
  };
  return `<section class="api" aria-labelledby="api-h"><h2 id="api-h">API</h2><p class="api-src">Read from <a href="${REPO_URL}/blob/main/${a.source}">${a.source}</a>. Also in <a href="../api.json">api.json</a> and from the CLI: <code>flybyte component ${esc(c.name)}</code>.</p>${a.exports.map(one).join('')}</section>`;
}

for (const c of cards) {
  const readmePath = `components/${c.name}/README.md`;
  // The platform paragraphs of the guide are shown as badges and a note at the top instead.
  const readme = fs.existsSync(path.join(ROOT, readmePath)) ? md(read(readmePath).replace(/^\*\*(Platforms|On mobile|On desktop|Status|API):\*\*.*\n+/gm, ''), '../') : '';
  const mobileOnly = c.platforms.desktop === 'no';
  const src = `../preview.html?c=${encodeURIComponent(c.name)}&amp;id=p-main&amp;v=${V.js}`;
  // Viewports: the full width, a tablet (web app with touch), and two phones (the mobile app). Phones are left out for
  // components that are not used in the mobile app; mobile-only components render in their own phone frame.
  const views = mobileOnly ? '' : `<div class="view-switch" role="group" aria-label="Preview viewport">${VIEWPORTS.filter((v) => !(v.phone && c.platforms.mobile === 'no'))
    .map((v, i) => `<button type="button" data-view="${v.key}" data-q="${v.q}" aria-pressed="${i === 0}" title="${v.title}">${v.label}</button>`).join('')}</div>${c.platforms.mobile === 'no' ? '<span class="view-note">No phone views: not used in the mobile app.</span>' : ''}`;
  const frame = `<figure class="preview${c.wide ? ' wide' : ''}" data-view="desktop">${views}
<div class="frame-wrap" tabindex="0" role="region" aria-label="${esc(c.name)} preview area"><iframe id="p-main" data-min="${c.height}" style="height:${c.height}px" title="${esc(c.name)} preview" src="${src}"></iframe></div></figure>`;
  const status = c.status && c.status !== 'stable' ? ` <span class="status-b" data-s="${c.status}">${c.status === 'beta' ? 'Beta' : 'Deprecated'}</span>` : '';
  write(`components/${c.name}.html`, page(c.name, c.name, `<p class="overline">${esc(c.group)}</p><h1>${esc(c.name)}${status}</h1><p class="covers">${esc(c.covers)}</p>
${c.rule ? `<p class="key-rule"><b>Key rule:</b> ${esc(c.rule)}</p>` : ''}${c.status === 'beta' ? '<p class="status-note">Beta: the API may still change. Feedback from real apps is welcome.</p>' : ''}${c.status === 'deprecated' ? `<p class="status-note" data-s="deprecated">Deprecated: use ${clink(c.replacedBy)} instead.</p>` : ''}
${platformBlock(c)}
${frame}
<section class="readme">${readme}</section>
${apiSection(c)}
<p class="src"><a href="${REPO_URL}/blob/main/${c.source}">Source: ${c.source}</a> · <a href="${REPO_URL}/blob/main/${readmePath}">${readmePath}</a></p>`, '../'));
}

// Machine-readable index for agents and tools: every component with group, summary, guide text and URLs.
const SITE_URL = 'https://flybyte.github.io/design-system/';
const index = cards.map((c) => {
  const guidePath = `components/${c.name}/README.md`;
  const guide = fs.existsSync(path.join(ROOT, guidePath)) ? read(guidePath) : '';
  return { name: c.name, section: c.section, group: c.group, status: c.status ?? 'stable', summary: c.covers, rule: c.rule, api: API[c.name]?.exports ?? undefined, page: `${SITE_URL}components/${c.name}.html`, preview: `${SITE_URL}preview.html?c=${encodeURIComponent(c.name)}`,
    guide: `${REPO_URL}/blob/main/${guidePath}`, source: `${REPO_URL}/blob/main/${c.source}`,
    platforms: c.platforms, mobileAlternatives: c.mobileAlternatives, mobileNote: c.mobileNote, desktopAlternatives: c.desktopAlternatives, desktopNote: c.desktopNote,
    hasDoDont: /\*\*Do\*\*|\*\*Don't\*\*/.test(guide), hasAccessibility: /\*\*Accessibility\*\*/.test(guide), guideText: guide };
});
write('components.json', JSON.stringify({ name: 'Flybyte UI', version: JSON.parse(read('package.json')).version, generated: new Date().toISOString().slice(0, 10),
  platforms: { web: 'browser', desktop: 'Electron app', mobile: 'Capacitor app (iOS, Android)' }, statuses: { yes: 'use as is', adapt: 'use with the change in mobileNote', no: "don't use there; use the alternatives" }, components: index }, null, 1));
write('llms.txt', [
  '# Flybyte UI', '', '> Design system for Flybyte products: Mantine 9 theme, tokens, guidelines, live previews. Start with AGENTS.md.', '',
  '## Guides', ...DOCS.filter(([, , src]) => src).map(([k, t, src]) => `- [${t}](${SITE_URL}${k}.html): ${src}`), `- [Tokens](${SITE_URL}tokens.html)`, `- [Component index (JSON)](${SITE_URL}components.json): every component with platforms (web, desktop, mobile) and mobile alternatives`, `- [Platforms (JSON)](${SITE_URL}platforms.json)`, `- [API (JSON)](${SITE_URL}api.json): props, types, defaults and descriptions of Flybyte's own components, read from the source`, '',
  '## Command line and MCP', 'Query the design system instead of reading files: `node bin/flybyte.mjs search "editable table"`, `… component DataGrid --platform mobile`, `… tokens --category color`, `… doctor src/`. The same commands as MCP tools: `node bin/flybyte-mcp.mjs` (stdio). See AGENTS.md.', '',
  ...['components', 'templates'].flatMap((sec) => [`## ${sec === 'components' ? 'Components' : 'Templates (compositions of components)'}`, ...groupsOf(sec).map((g) => `### ${g}\n` + cards.filter((c) => c.group === g).map((c) => `- [${c.name}](${SITE_URL}components/${c.name}.html): ${c.covers}${c.platforms.mobile === 'no' ? ` (not on mobile: use ${c.mobileAlternatives.join(', ') || 'none'})` : ''}${c.platforms.desktop === 'no' ? ' (mobile only)' : ''}`).join('\n')), '']),
].join('\n') + '\n');

write('platforms.json', read('platforms.json'));
write('api.json', read('components/api.json'));
write('tokens.dtcg.json', read('tokens.dtcg.json'));
// Site search index (header search): guides and every component / template
write('search.json', JSON.stringify([
  ...DOCS.map(([k, t]) => ({ n: t, s: 'Docs', d: '', u: `${k}.html` })),
  ...cards.map((c) => ({ n: c.name, s: c.section === 'templates' ? 'Templates' : 'Components', g: c.group, d: c.covers, u: `components/${c.name}.html`, b: c.status === 'beta' ? 1 : undefined })),
]));
write('site.css', read('showcase/site.css'));  // SITE_V is computed from the source before pages are written
write('.nojekyll', '');
console.log(`Built ${DOCS.length} guide pages, 2 section overviews and ${cards.length} component and template pages into dist/`);
