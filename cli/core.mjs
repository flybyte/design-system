// Flybyte UI — the design system as queries. Shared by the CLI (bin/flybyte.mjs) and the MCP server
// (bin/flybyte-mcp.mjs), so both answer from the same files the docs site is built from:
//   components/registry.json   names, groups, summaries, platforms, status, sources
//   components/api.json        props, types, defaults (generated from the TypeScript source)
//   components/<Name>/README.md  usage guide (when to use, behaviour, do / don't, accessibility)
//   tokens.json                colour, spacing, radius, size, type tokens
// Every function returns plain data; `md.*` turns it into short Markdown for people and agents.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
let cache = null;
function data() {
  if (cache) return cache;
  const registry = json('components/registry.json');
  const api = fs.existsSync(path.join(ROOT, 'components/api.json')) ? json('components/api.json').components : {};
  const templates = new Set(registry.templateGroups ?? []);
  const components = registry.components.map((c) => ({ ...c, status: c.status ?? 'stable', section: templates.has(c.group) ? 'templates' : 'components' }));
  cache = { components, api, tokens: json('tokens.json'), byName: new Map(components.map((c) => [c.name.toLowerCase(), c])) };
  return cache;
}
const guide = (name) => {
  const f = path.join(ROOT, 'components', name, 'README.md');
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/<!-- generated:platforms -->[\s\S]*<!-- \/generated:platforms -->\s*/, '').trim() : '';
};

/** Every component and template, optionally filtered. */
export function list({ section, group, platform } = {}) {
  return data().components.filter((c) => (!section || c.section === section) && (!group || c.group.toLowerCase() === group.toLowerCase()) && (!platform || c.platforms[platform] !== 'no'))
    .map(({ name, section: s, group: g, summary, rule, status, platforms }) => ({ name, section: s, group: g, summary, rule, status, platforms }));
}

/** Ranked search over names, groups, summaries and guides. With a platform, components that are not used there are
 *  replaced by their alternatives. */
export function search(query, { platform, limit = 8 } = {}) {
  // Words are matched by their stem ("hierarchical" → "hierarc"), plus a few synonyms people and agents use.
  const SYN = { hierarch: ['tree', 'nested'], nested: ['tree'], grid: ['table', 'datagrid'], table: ['grid', 'datagrid'], dialog: ['modal'], popup: ['modal', 'popover'], dropdown: ['select', 'menu'], toast: ['notification'], wizard: ['multistep', 'stepper'], confirm: ['approval', 'confirmdialog'], approve: ['approval'] };
  const stem = (w) => { const r = w.replace(/(ational|ation|ical|able|ible|ing|ed|es|s)$/, ''); return r.length >= 4 ? r : w; };
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).map(stem);
  const scored = data().components.map((c) => {
    const name = c.name.toLowerCase(), head = `${c.name} ${c.group} ${c.summary}`.toLowerCase(), body = guide(c.name).toLowerCase();
    let score = 0, matched = 0;
    for (const w of words) {
      let s = 0;
      for (const v of [w, ...(SYN[w] ?? [])]) {
        const k = v === w ? 1 : 0.6;
        if (name === v) s = Math.max(s, 10 * k); else if (name.includes(v)) s = Math.max(s, 6 * k);
        if (head.includes(v)) s = Math.max(s, s + 3 * k);
        const hits = body.split(v).length - 1; if (hits) s = Math.max(s, s + Math.min(hits, 3) * 0.7 * k);
      }
      if (s > 0) matched++;
      score += s;
    }
    // reward covering all the words of the query over one strong word
    score *= (matched / words.length) ** 2;
    return { c, score: Math.round(score * 10) / 10 };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  const out = [];
  for (const { c, score } of scored) {
    if (platform && c.platforms[platform] === 'no') {
      const alts = platform === 'mobile' ? c.mobileAlternatives : c.desktopAlternatives;
      out.push({ name: c.name, section: c.section, summary: c.summary, status: c.status, score, notOn: platform, useInstead: alts, note: platform === 'mobile' ? c.mobileNote : c.desktopNote });
    } else out.push({ name: c.name, section: c.section, summary: c.summary, status: c.status, score, ...(platform && c.platforms[platform] === 'adapt' ? { adapt: platform === 'mobile' ? c.mobileNote : c.desktopNote } : {}) });
    if (out.length >= limit) break;
  }
  return out;
}

/** Everything about one component: metadata, platform rules, API and the usage guide. */
export function component(name, { platform } = {}) {
  const c = data().byName.get(String(name).toLowerCase());
  if (!c) {
    const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
    const near = [...new Set([...data().components.filter((x) => lev(x.name.toLowerCase(), String(name).toLowerCase()) <= 2).map((x) => x.name), ...search(String(name), { limit: 3 }).map((x) => x.name)])].slice(0, 3);
    return { error: `No component named "${name}".`, didYouMean: near };
  }
  const res = {
    name: c.name, section: c.section, group: c.group, status: c.status, summary: c.summary, rule: c.rule, source: c.source,
    platforms: c.platforms, mobileNote: c.mobileNote || undefined, mobileAlternatives: c.mobileAlternatives, desktopNote: c.desktopNote || undefined, desktopAlternatives: c.desktopAlternatives,
    api: data().api[c.name]?.exports, guide: guide(c.name),
    page: `https://flybyte.github.io/design-system/components/${c.name}.html`,
  };
  if (platform) {
    const s = c.platforms[platform];
    res.onPlatform = { platform, status: s, rule: s === 'yes' ? 'Use as is.' : s === 'adapt' ? `Adapt: ${platform === 'mobile' ? c.mobileNote : c.desktopNote}` : `Don't use on ${platform}. Use instead: ${(platform === 'mobile' ? c.mobileAlternatives : c.desktopAlternatives).join(', ') || 'see note'}. ${platform === 'mobile' ? c.mobileNote : c.desktopNote}` };
  }
  return res;
}

/** Design tokens. category: color | spacing | radius | size | shadow | type. scheme: light | dark (colours). */
export function tokens({ category, scheme, query } = {}) {
  const t = data().tokens, q = query?.toLowerCase();
  const pick = (arr, cat) => arr.filter((x) => !q || `${x.name} ${x.usage ?? ''}`.toLowerCase().includes(q)).map((x) => ({
    category: cat, name: x.name, css: `var(--${x.name})`,
    value: typeof x.value === 'object' ? (scheme ? x.value[scheme] : x.value) : x.value, usage: x.usage,
  }));
  const all = {
    color: () => pick(t.color.tokens, 'color'), spacing: () => pick(t.spacing.tokens, 'spacing'), radius: () => pick(t.radius.tokens, 'radius'),
    size: () => pick(t.size.tokens, 'size'), shadow: () => pick(t.shadow.tokens, 'shadow'),
    type: () => t.type.groups.flatMap((g) => g.styles.map((s) => ({ category: 'type', name: s.name, css: `.${s.name}`, value: `${s.fontSize}/${s.lineHeight} ${s.fontWeight}`, usage: s.usage ?? g.name }))),
  };
  if (category && !all[category]) return { error: `Unknown category "${category}". Use one of: ${Object.keys(all).join(', ')}.` };
  return category ? all[category]() : Object.values(all).flatMap((f) => f());
}

/** Lint files or folders of an app with the Flybyte ESLint rules (the same rules CI runs on code/). */
export async function doctor(targets = ['.'], { cwd = process.cwd() } = {}) {
  const { ESLint } = await import('eslint');
  const babelParser = (await import('@babel/eslint-parser')).default;
  const flybyte = (await import(path.join(ROOT, 'eslint', 'index.js'))).default;
  const eslint = new ESLint({
    cwd, overrideConfigFile: true, errorOnUnmatchedPattern: false,
    overrideConfig: [
      { ignores: ['**/node_modules/**', '**/dist/**', '**/build/**'] },
      { files: ['**/*.{ts,tsx,js,jsx}'], languageOptions: { parser: babelParser, parserOptions: { requireConfigFile: false, babelOptions: { babelrc: false, configFile: false, parserOpts: { plugins: ['typescript', 'jsx'] } } } } },
      { files: ['**/*.{ts,tsx,js,jsx}'], ...flybyte.configs.recommended },
    ],
  });
  const results = await eslint.lintFiles(targets);
  const problems = results.flatMap((r) => r.messages.map((m) => ({ file: path.relative(cwd, r.filePath), line: m.line, column: m.column, rule: m.ruleId, severity: m.severity === 2 ? 'error' : 'warning', message: m.message })));
  return { files: results.length, errors: problems.filter((p) => p.severity === 'error').length, warnings: problems.filter((p) => p.severity === 'warning').length, problems };
}

/* ------------------------------------------------------------------------------------------ Markdown */
const platLine = (p) => `web ${p.web} · desktop ${p.desktop} · mobile ${p.mobile}`;
export const md = {
  list(items) {
    if (!items.length) return 'Nothing found.';
    const groups = [...new Set(items.map((i) => `${i.section}|${i.group}`))];
    return groups.map((g) => { const [s, name] = g.split('|'); return `### ${name} (${s})\n${items.filter((i) => `${i.section}|${i.group}` === g).map((i) => `- **${i.name}**${i.status !== 'stable' ? ` _${i.status}_` : ''}: ${i.summary}${i.rule ? `\n  Key rule: ${i.rule}` : ''}`).join('\n')}`; }).join('\n\n');
  },
  search(items, q) {
    if (!items.length) return `No match for "${q}". Try fewer or other words, or \`flybyte list\`.`;
    return items.map((i) => `- **${i.name}** (${i.section}${i.status !== 'stable' ? `, ${i.status}` : ''}): ${i.summary}${i.notOn ? `\n  Not used on ${i.notOn}. Use instead: ${i.useInstead.join(', ') || '—'}. ${i.note ?? ''}` : ''}${i.adapt ? `\n  On this platform: ${i.adapt}` : ''}`).join('\n');
  },
  component(c) {
    if (c.error) return `${c.error}${c.didYouMean?.length ? ` Did you mean: ${c.didYouMean.join(', ')}?` : ''}`;
    const L = [`# ${c.name}${c.status !== 'stable' ? ` (${c.status})` : ''}`, '', `${c.summary}. ${c.section === 'templates' ? 'Template' : 'Component'} in “${c.group}”. Source: \`${c.source}\`. Page: ${c.page}`, '', ...(c.rule ? [`**Key rule:** ${c.rule}`, ''] : []), `**Platforms:** ${platLine(c.platforms)}`];
    if (c.mobileNote) L.push(`**On mobile:** ${c.mobileNote}${c.mobileAlternatives.length ? ` Alternatives: ${c.mobileAlternatives.join(', ')}.` : ''}`);
    if (c.desktopNote || c.desktopAlternatives.length) L.push(`**On desktop:** ${c.desktopNote ?? ''} ${c.desktopAlternatives.length ? `Alternatives: ${c.desktopAlternatives.join(', ')}.` : ''}`.trim());
    if (c.onPlatform) L.push(`**For ${c.onPlatform.platform}:** ${c.onPlatform.rule}`);
    if (c.api?.length) {
      L.push('', '## API');
      for (const e of c.api) {
        L.push('', `### ${e.name} (${e.kind})`, e.description ?? '');
        if (e.props?.length) { L.push('', '| Prop | Type | Default | Description |', '| --- | --- | --- | --- |', ...e.props.map((p) => `| \`${p.name}\`${p.required ? ' (required)' : ''} | \`${p.type.replace(/\|/g, '\\|')}\` | ${p.default ? `\`${p.default}\`` : '—'} | ${p.description ?? ''} |`)); }
        if (e.params) L.push('', `\`${e.name}(${e.params.join(', ')})${e.returns ? `: ${e.returns}` : ''}\``);
        if (e.definition) L.push('', '```ts', e.definition, '```');
      }
    } else L.push('', '_Mantine component styled by the Flybyte theme: use the Mantine props (https://mantine.dev). The guide below says which variants and sizes to use._');
    L.push('', '## Guide', '', c.guide);
    return L.join('\n');
  },
  tokens(list) {
    if (list.error) return list.error;
    return list.map((t) => `- \`${t.css}\` ${typeof t.value === 'object' ? `dark ${t.value.dark} · light ${t.value.light}` : t.value}${t.usage ? ` — ${t.usage}` : ''}`).join('\n');
  },
  doctor(r) {
    if (!r.problems.length) return `Checked ${r.files} files: no Flybyte UI problems.`;
    return [`Checked ${r.files} files: ${r.errors} errors, ${r.warnings} warnings.`, '', ...r.problems.map((p) => `- ${p.file}:${p.line}:${p.column} ${p.severity} ${p.message} (${p.rule})`)].join('\n');
  },
};
