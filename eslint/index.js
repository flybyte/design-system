// eslint-plugin-flybyte — enforces Flybyte UI conventions in app code (ESLint 9+ flat config).
// Every message says what to use instead, so people and AI agents can fix it without reading the guides.
//
//   no-invalid-token: var(--fb-…) must name a token that exists (tokens.json, code/flybyte.css, code/theme.ts).
//   import flybyte from './eslint/index.js';           // later: import flybyte from '@flybyte/eslint';
//   export default [flybyte.configs.recommended];
//
// Platform rules read components/registry.json (the design system's single source). A file is a mobile file when its
// name ends in .mobile.tsx, it lives in a mobile/ folder, or it starts with `// @flybyte-platform mobile`
// (same for desktop and web).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REGISTRY = path.join(HERE, '..', 'components', 'registry.json');
const DOCS = 'https://flybyte.github.io/design-system/';

// ---------------------------------------------------------------------------------------------- helpers
const nameOf = (n) => (n.type === 'JSXIdentifier' ? n.name : n.type === 'JSXMemberExpression' ? `${nameOf(n.object)}.${n.property.name}` : n.type === 'JSXNamespacedName' ? `${n.namespace.name}:${n.name.name}` : '');
const attrs = (el) => el.attributes.filter((a) => a.type === 'JSXAttribute');
const attr = (el, name) => attrs(el).find((a) => a.name && nameOf(a.name) === name);
const hasSpread = (el) => el.attributes.some((a) => a.type === 'JSXSpreadAttribute');
const has = (el, ...names) => names.some((n) => attr(el, n));
/** Static string value of an attribute or expression, or undefined when it is dynamic. */
function str(v) {
  if (!v) return undefined;
  if (v.type === 'Literal' && typeof v.value === 'string') return v.value;
  if (v.type === 'StringLiteral') return v.value;
  if (v.type === 'JSXExpressionContainer') return str(v.expression);
  if (v.type === 'TemplateLiteral' && v.expressions.length === 0) return v.quasis.map((q) => q.value.cooked).join('');
  return undefined;
}
function num(v) {
  if (!v) return undefined;
  if (v.type === 'JSXExpressionContainer') return num(v.expression);
  if ((v.type === 'Literal' || v.type === 'NumericLiteral') && typeof v.value === 'number') return v.value;
  return undefined;
}

// Colours
const HEX = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i;
const FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
const NAMED = new Set(['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'violet', 'indigo', 'cyan', 'teal', 'lime', 'grape', 'black', 'gray', 'grey', 'silver', 'maroon', 'navy', 'olive', 'aqua', 'fuchsia', 'brown', 'gold', 'crimson', 'tomato', 'salmon', 'coral', 'khaki', 'lavender', 'magenta', 'turquoise']);
const THEME_COLOURS = new Set(['fbOk', 'fbWarn', 'fbErr', 'fbInfo', 'fbHint', 'fbNeutral', 'gray', 'dark', 'dimmed', 'bright', 'white', 'inherit', 'currentColor', 'transparent', 'initials']);
// Components whose job is to show or pick a colour value: their colour props are data, not styling.
const COLOUR_COMPONENTS = new Set(['ColorSwatch', 'ColorInput', 'ColorPicker', 'HueSlider', 'AlphaSlider']);
const COLOUR_PROPS = /^(color|background|backgroundColor|border|border(Top|Right|Bottom|Left)?Color|borderColor|outline|outlineColor|fill|stroke|caretColor|textDecorationColor|columnRuleColor|accentColor)$/;
const isLiteralColour = (s, colourProp) => HEX.test(s) || FN.test(s) || (colourProp && s.split(/\s+/).some((w) => NAMED.has(w.toLowerCase()) && w !== 'gray'));

// Spacing: Flybyte spacing tokens (px) and Mantine sizes.
const SPACE = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 36]);
const SIZE_WORDS = new Set(['xs', 'sm', 'md', 'lg', 'xl', 'auto', '0']);
const SPACING_PROPS = new Set(['m', 'mt', 'mb', 'ml', 'mr', 'mx', 'my', 'ms', 'me', 'p', 'pt', 'pb', 'pl', 'pr', 'px', 'py', 'ps', 'pe', 'gap', 'rowGap', 'columnGap', 'spacing', 'verticalSpacing', 'horizontalSpacing']);
const SPACING_STYLE = /^(margin|padding)(Top|Right|Bottom|Left|Inline|Block|InlineStart|InlineEnd|BlockStart|BlockEnd)?$|^(gap|rowGap|columnGap)$/;

// Variants the Flybyte theme styles (see components/Button, ActionIcon, Badge).
const VARIANTS = {
  Button: ['default', 'filled', 'light', 'outline', 'subtle', 'transparent', 'danger', 'danger-outline'],
  ActionIcon: ['default', 'filled', 'light', 'outline', 'subtle', 'transparent', 'danger', 'danger-outline'],
  Badge: ['light', 'filled', 'outline', 'dot', 'default'],
};

// Accessible names: component → props that can provide one.
const NAMED_BY = {
  ActionIcon: ['aria-label', 'aria-labelledby'],
  Burger: ['aria-label', 'aria-labelledby'],
  Progress: ['aria-label', 'aria-labelledby'],
  'Progress.Section': ['aria-label', 'aria-labelledby'],
  Slider: ['thumbLabel', 'aria-label', 'aria-labelledby'],
  AngleSlider: ['aria-label', 'aria-labelledby'],
  'Combobox.Options': ['aria-label', 'aria-labelledby'],
  SegmentedControl: ['aria-label', 'aria-labelledby'],
};
const FIELDS = ['TextInput', 'Textarea', 'PasswordInput', 'NumberInput', 'Select', 'MultiSelect', 'Autocomplete', 'TagsInput', 'NativeSelect',
  'DateInput', 'DatePickerInput', 'DateTimePicker', 'MonthPickerInput', 'YearPickerInput', 'TimePicker', 'ColorInput', 'FileInput', 'JsonInput', 'PhoneInput', 'MaskInput'];

const RAW = {
  button: 'Button, ActionIcon or UnstyledButton',
  input: 'TextInput, Checkbox, Radio, Switch or another Mantine input',
  select: 'Select or NativeSelect',
  textarea: 'Textarea',
  table: 'Table or DataGrid',
  dialog: 'Modal, Drawer or BottomSheet',
};

// ---------------------------------------------------------------------------------------------- registry
const registries = new Map();
function loadRegistry(file) {
  if (registries.has(file)) return registries.get(file);
  const { components } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byJsx = new Map();
  for (const c of components) {
    const names = c.jsx ?? [c.name, ...c.summary.split(/[,·:+()]/).map((w) => w.trim().split(/\s/)[0]).filter((w) => /^[A-Z][A-Za-z]+(\.[A-Z]\w+)?$/.test(w))];
    for (const n of new Set(names)) if (!byJsx.has(n)) byJsx.set(n, c);
  }
  const r = { byJsx };
  registries.set(file, r);
  return r;
}
function platformOf(context) {
  const file = context.filename ?? context.getFilename();
  const src = context.sourceCode ?? context.getSourceCode();
  const m = src.text.slice(0, 400).match(/@flybyte-platform\s+(mobile|desktop|web)/);
  if (m) return m[1];
  if (/\.mobile\.[jt]sx?$/.test(file) || /[\\/]mobile[\\/]/.test(file)) return 'mobile';
  if (/\.desktop\.[jt]sx?$/.test(file) || /[\\/](desktop|electron)[\\/]/.test(file)) return 'desktop';
  return undefined;
}

// ---------------------------------------------------------------------------------------------- rules
const rules = {
  'no-hardcoded-colors': {
    meta: { type: 'problem', docs: { description: 'Colours come from Flybyte tokens or semantic colours, never literals', url: `${DOCS}tokens.html` }, schema: [] },
    create(context) {
      const report = (node, value) => context.report({ node, message: `Hard-coded colour "${value}". Use a token (var(--fb-*)), a semantic colour (fbOk, fbWarn, fbErr, fbInfo, fbHint) or the accent (var(--fb-primary), var(--fb-primary-text)).` });
      const checkObject = (obj) => {
        for (const p of obj.properties ?? []) {
          if (p.type !== 'Property' && p.type !== 'ObjectProperty') continue;
          const key = p.key?.name ?? p.key?.value;
          if (p.value?.type === 'ObjectExpression') { checkObject(p.value); continue; }
          const v = str(p.value);
          if (v && isLiteralColour(v, COLOUR_PROPS.test(String(key)))) report(p.value, v);
        }
      };
      return {
        JSXAttribute(node) {
          const name = nameOf(node.name);
          if (COLOUR_COMPONENTS.has(nameOf(node.parent.name))) return;
          if (['c', 'color', 'bg', 'bd'].includes(name)) {
            const v = str(node.value);
            if (v === undefined || v.startsWith('var(')) return;
            if (isLiteralColour(v, true) || (/^[a-z]+$/i.test(v) && !THEME_COLOURS.has(v) && !/^fb[A-Z]/.test(v))) report(node, v);
          }
          if (name === 'style' || name === 'sx') {
            const e = node.value?.expression;
            if (e?.type === 'ObjectExpression') checkObject(e);
          }
        },
      };
    },
  },

  'valid-variant': {
    meta: { type: 'problem', docs: { description: 'Only variants the Flybyte theme styles', url: `${DOCS}components/Button.html` }, schema: [] },
    create(context) {
      return {
        JSXOpeningElement(el) {
          const n = nameOf(el.name);
          const allowed = VARIANTS[n];
          if (!allowed) return;
          const a = attr(el, 'variant');
          const v = str(a?.value);
          if (v !== undefined && !allowed.includes(v)) context.report({ node: a, message: `${n} variant "${v}" is not part of Flybyte UI. Use one of: ${allowed.join(', ')}.` });
        },
      };
    },
  },

  'platform-components': {
    meta: {
      type: 'problem',
      docs: { description: 'Components marked "no" for the file\'s platform are not used; the registry names the alternative', url: `${DOCS}mobile.html` },
      schema: [{ type: 'object', properties: { registry: { type: 'string' }, platform: { enum: ['web', 'desktop', 'mobile'] } }, additionalProperties: false }],
    },
    create(context) {
      const opts = context.options[0] ?? {};
      const platform = opts.platform ?? platformOf(context);
      if (!platform) return {};
      const { byJsx } = loadRegistry(opts.registry ? path.resolve(opts.registry) : DEFAULT_REGISTRY);
      return {
        JSXOpeningElement(el) {
          const n = nameOf(el.name);
          const c = byJsx.get(n) ?? byJsx.get(n.split('.')[0]);
          if (!c || c.platforms[platform] !== 'no') return;
          const alts = platform === 'desktop' ? c.desktopAlternatives : c.mobileAlternatives;
          const note = platform === 'desktop' ? c.desktopNote : c.mobileNote;
          context.report({ node: el.name, message: `${n} is not used in the ${platform} app. ${note}${alts.length ? ` Use: ${alts.join(', ')}.` : ''} (${DOCS}components/${c.name}.html)` });
        },
      };
    },
  },

  'prefer-ds-components': {
    meta: { type: 'suggestion', docs: { description: 'Use the design-system component instead of a raw HTML control' }, schema: [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }] },
    create(context) {
      const allow = new Set(context.options[0]?.allow ?? []);
      return {
        JSXOpeningElement(el) {
          const n = nameOf(el.name);
          if (RAW[n] && !allow.has(n)) context.report({ node: el.name, message: `Raw <${n}>: use ${RAW[n]} from Flybyte UI (styled, accessible, themed).` });
        },
      };
    },
  },

  'require-accessible-name': {
    meta: { type: 'problem', docs: { description: 'Icon buttons, fields, sliders, progress bars and listboxes have an accessible name', url: `${DOCS}agents.html` }, schema: [] },
    create(context) {
      return {
        JSXOpeningElement(el) {
          if (hasSpread(el)) return; // props come from elsewhere: can't tell statically
          const n = nameOf(el.name);
          if (n === 'RangeSlider' && !(has(el, 'thumbFromLabel') && has(el, 'thumbToLabel'))) {
            context.report({ node: el.name, message: 'RangeSlider needs thumbFromLabel and thumbToLabel (names of the two handles).' });
            return;
          }
          if (n === 'Progress' && el.parent.children?.some((ch) => ch.type === 'JSXElement')) return; // compound form names its sections
          const props = NAMED_BY[n];
          if (props && !has(el, ...props)) context.report({ node: el.name, message: `${n} needs an accessible name: ${props.join(' or ')}.` });
          if (FIELDS.includes(n) && !has(el, 'label', 'aria-label', 'aria-labelledby')) context.report({ node: el.name, message: `${n} needs a label (label="…", or aria-label when the label is visible elsewhere).` });
        },
      };
    },
  },

  'aria-patterns': {
    meta: { type: 'problem', docs: { description: 'Flybyte ARIA patterns that axe reports at runtime, caught while writing', url: `${DOCS}agents.html` }, schema: [] },
    create(context) {
      return {
        JSXElement(node) {
          const el = node.openingElement;
          const n = nameOf(el.name);
          const kids = node.children.filter((c) => c.type === 'JSXElement');
          if (n === 'NavLink' && kids.length && str(attr(el, 'component')?.value) !== 'button' && !has(el, 'href')) {
            context.report({ node: el.name, message: 'An expandable NavLink is a button: add component="button" (aria-expanded is not allowed on a link without href).' });
          }
          if (n === 'Rating' && has(el, 'aria-label') && !has(el, 'role')) {
            context.report({ node: el.name, message: 'Rating with aria-label needs a role: role="img" when readOnly, role="radiogroup" when interactive.' });
          }
          if (n === 'Tabs.List') {
            for (const k of kids) {
              const kn = nameOf(k.openingElement.name);
              if (kn !== 'Tabs.Tab') context.report({ node: k.openingElement.name, message: `<${kn}> inside Tabs.List: a tab list may only contain Tabs.Tab. Put extra buttons next to the list.` });
            }
          }
        },
      };
    },
  },

  'spacing-scale': {
    meta: { type: 'suggestion', docs: { description: 'Spacing uses the Flybyte scale (2–36px tokens or Mantine sizes)', url: `${DOCS}tokens.html` }, schema: [] },
    create(context) {
      // 40px and more is a layout distance (columns, panels), not a spacing step: not checked.
      const off = (n) => Math.abs(n) < 40 && !SPACE.has(Math.abs(n));
      const bad = (v) => (typeof v === 'number' ? off(v) : typeof v === 'string' && /^-?\d+(\.\d+)?px$/.test(v) && off(parseFloat(v)));
      const msg = (v) => `Spacing ${v} is off the scale. Use xs–xl or one of ${[...SPACE].join(', ')} px (tokens --space-*).`;
      return {
        JSXAttribute(node) {
          const name = nameOf(node.name);
          if (SPACING_PROPS.has(name)) {
            const v = num(node.value) ?? str(node.value);
            if (v !== undefined && !SIZE_WORDS.has(String(v)) && bad(v)) context.report({ node, message: msg(v) });
          }
          if (name === 'style') {
            for (const p of node.value?.expression?.properties ?? []) {
              const key = p.key?.name ?? p.key?.value;
              if (!SPACING_STYLE.test(String(key))) continue;
              const v = num({ type: 'JSXExpressionContainer', expression: p.value }) ?? str(p.value);
              if (v !== undefined && bad(v)) context.report({ node: p.value, message: msg(v) });
            }
          }
        },
      };
    },
  },

  'no-restricted-components': {
    meta: { type: 'problem', docs: { description: 'Components Flybyte UI replaces with a better choice' }, schema: [] },
    create(context) {
      const RESTRICTED = { TimeInput: 'TimeInput follows the browser locale (12-hour on many systems). Use TimePicker format="24h".' };
      return {
        JSXOpeningElement(el) {
          const n = nameOf(el.name);
          if (RESTRICTED[n]) context.report({ node: el.name, message: RESTRICTED[n] });
        },
      };
    },
  },
};

// Tokens: every --fb-* custom property defined by the design system (tokens.json and code/flybyte.css).
let TOKENS = null;
function knownTokens() {
  if (TOKENS) return TOKENS;
  TOKENS = new Set();
  try {
    const t = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'tokens.json'), 'utf8'));
    for (const x of t.color.tokens) TOKENS.add(`--${x.name}`);
  } catch { /* tokens.json missing: fall back to the stylesheet */ }
  try {
    const css = fs.readFileSync(path.join(HERE, '..', 'code', 'flybyte.css'), 'utf8');
    for (const m of css.matchAll(/(--fb-[a-z0-9-]+)\s*:/g)) TOKENS.add(m[1]);
  } catch { /* stylesheet missing */ }
  try { // tokens the theme defines at runtime (cssVariablesResolver), e.g. --fb-primary-text
    const ts = fs.readFileSync(path.join(HERE, '..', 'code', 'theme.ts'), 'utf8');
    for (const m of ts.matchAll(/'(--fb-[a-z0-9-]+)'\s*:/g)) TOKENS.add(m[1]);
  } catch { /* theme missing */ }
  return TOKENS;
}
function closest(name, set) {
  let best = null, bestD = Infinity;
  for (const t of set) {
    const a = name, b = t, d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (d[a.length][b.length] < bestD) { bestD = d[a.length][b.length]; best = t; }
  }
  return bestD <= 4 ? best : null;
}
rules['no-invalid-token'] = {
  meta: { type: 'problem', docs: { description: 'Only design tokens that exist (var(--fb-…))', url: `${DOCS}tokens.html` }, schema: [] },
  create(context) {
    const check = (node, value) => {
      if (typeof value !== 'string' || !value.includes('--fb-')) return;
      const set = knownTokens();
      if (!set.size) return;
      for (const m of value.matchAll(/--fb-[a-z0-9-]+/g)) {
        if (set.has(m[0]) || m[0].endsWith('-')) continue; // a trailing dash is a prefix completed at runtime
        const near = closest(m[0], set);
        context.report({ node, message: `Unknown token ${m[0]}.${near ? ` Did you mean ${near}?` : ''} See the token list: ${DOCS}tokens.html` });
      }
    };
    return {
      Literal(n) { check(n, n.value); },
      StringLiteral(n) { check(n, n.value); },
      TemplateElement(n) { check(n, n.value?.cooked); },
    };
  },
};

const plugin = { meta: { name: 'eslint-plugin-flybyte', version: '1.0.0' }, rules, configs: {} };
plugin.configs.recommended = {
  name: 'flybyte/recommended',
  plugins: { flybyte: plugin },
  rules: {
    'flybyte/no-hardcoded-colors': 'error',
    'flybyte/valid-variant': 'error',
    'flybyte/platform-components': 'error',
    'flybyte/prefer-ds-components': 'error',
    'flybyte/require-accessible-name': 'error',
    'flybyte/aria-patterns': 'error',
    'flybyte/spacing-scale': 'warn',
    'flybyte/no-restricted-components': 'error',
    'flybyte/no-invalid-token': 'error',
  },
};
export default plugin;
