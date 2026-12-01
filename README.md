<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img src="assets/banner-dark.svg" alt="Flybyte UI — One calm, dense interface for every Flybyte app." width="960">
</picture>

The Flybyte design system: a Mantine 9 theme, design tokens, usage guidelines and live previews of every component in dark and light.

**Showcase:** https://flybyte.github.io/design-system/

| Path | Contents |
|---|---|
| `code/theme.ts`, `code/accent.ts`, `code/flybyte.css` | Theme, accent switching and brand CSS: copy these into an app |
| `code/examples.tsx`, `code/extras.tsx`, `code/datagrid.tsx` | Source of every preview and template; DataGrid, Chat, ContextMenu, Banner, StatusDot, Timestamp, Timer, MetadataList, LogStream, DiffViewer |
| `code/platform.ts`, `code/mobile.tsx`, `code/appearance.tsx` | Platform detection (web, Electron, Capacitor); mobile components (MobileHeader, MobileTabBar, MobileList, BottomSheet, ActionSheet); theme and accent switcher |
| `code/patterns.tsx` | Application patterns: MasterDetail, useUnsavedChanges, ErrorState, AccessDenied, FilterBar, shortcuts, OfflineBanner, undoable |
| `code/workflows.tsx` | Workflow patterns: BulkActionBar, SavedViews, ImportWizard, ExportButton, MultiStepForm, useAutosave + SaveStatus, InlineEdit, PartialFailure, ReadOnlyBanner, StaleIndicator, ReconnectBanner, confirmDelete, SetupChecklist |
| `code/ai.tsx` | AI interface components (provider-neutral): Message, PromptInput, ReasoningSummary, ToolExecution, ApprovalRequest, AgentPlan, TaskProgress, TerminalOutput, Citation, SourceList, Artifact, Attachment, Checkpoint, ModelSelector; AgentRunScreen template |
| `bin/flybyte.mjs`, `bin/flybyte-mcp.mjs`, `cli/core.mjs` | CLI and MCP server for people and agents: search, component (props + rules + guide), tokens, patterns, templates, doctor (lint) |
| `components/api.json` | Generated API (props, types, defaults, descriptions) read from the TypeScript source |
| `components/registry.json` | **Single source** for the component list (group, summary, source, preview size, platforms, status, API exports, and which groups are Templates); `npm run generate` writes `platforms.json`, `components/api.json`, `tokens.dtcg.json`, the platform block of each guide, the `mobile.md` tables, `tokens.css` and the token blocks in `flybyte.css` |
| `eslint/`, `eslint.config.js`, `stylelint.config.js` | Design-system lint rules (later `@flybyte/eslint`): no hard-coded colours, valid variants, platform restrictions, accessible names, spacing scale; `npm run lint` |
| `tokens.json`, `tokens.css`, `tokens.dtcg.json` | Colour, type, spacing, radius and shadow tokens; CSS variables; the W3C DTCG format |
| `brand.md`, `foundations.md`, `theming.md`, `templates.md`, `mobile.md`, `mantine.md`, `ACCESSIBILITY.md` | Brand (logo mark, mascot), foundations (states, motion, elevation, icons, focus, RTL, writing), theming and accents, layouts without an example screen yet, mobile and platforms, Mantine component inventory, accessibility statement (WCAG 2.2 AA) |
| `platforms.json` | Per component: web, desktop app, mobile app (`yes`, `adapt`, `no`) and what to use instead |
| `AGENTS.md` | Guide for AI agents using or changing the system; the site also publishes `components.json` and `llms.txt` |
| `components/<Name>/README.md` | Usage guideline per component |
| `assets/` | Logo and mascot |
| `showcase/` | Builds the static showcase site (GitHub Pages) |

Local build: `npm ci && npm run typecheck && npm run build` writes the site to `dist/`. Every push to `main` redeploys it.

## Tests

Playwright against the built showcase (`tests/`). Every push and pull request runs them in GitHub Actions; the site only deploys when they pass.

| Suite | What it checks |
|---|---|
| `smoke.spec.ts` | every component preview renders in light and dark without errors; every navigation link resolves |
| `components.spec.ts`, `datagrid.spec.ts`, `extras.spec.ts`, `mobile.spec.ts`, `site.spec.ts` | behaviour: tri-state checkbox, closeable tabs, split button, sidebar, drawer, input groups, DataGrid (paging, sorting, filters, editing, pinning, resizing, columns, tree, infinite loading), theme switch, accent picker, mobile components and touch sizes, appearance switcher, platform metadata |
| `a11y.spec.ts`, `keyboard.spec.ts` | axe-core scan (WCAG 2.0–2.2, A and AA, every impact, no exceptions) of every preview and the showcase pages; keyboard behaviour of menus, tabs and focus |
| `consistency.spec.ts`, `lint.spec.ts`, `patterns.spec.ts` | generated files are current, registry matches the demos, tokens match the theme, accent and text contrast; each lint rule fires; behaviour patterns |
| `visual.spec.ts` | screenshot comparison with the master screenshots in `tests/__screenshots__/`: every component in light and dark at desktop size, and the showcase pages at desktop (1440), tablet (834) and mobile (390) |

Master screenshots only match the environment that made them, so they are rendered in the official Playwright Docker image, the same one CI compares in. To create or update them after an intended visual change, run the **Update visual baselines** workflow in GitHub Actions (it commits them), or locally `npm run test:docker:update`. Until they exist, the visual tests skip themselves.

```bash
npm test                  # smoke, functional and accessibility tests (set PW_CHROMIUM_PATH if Playwright's browsers aren't installed)
npm run test:docker       # everything, exactly as CI runs it
```

Flybyte UI is the interface language for every Flybyte product. It is **Mantine 9** (React 19.2+) with a Flybyte theme. Every Mantine component is available and styled; this system says how each one looks and when to use which variant. All apps share one calm, dense, neutral workspace with a single user-chosen accent and orange reserved for "this needs you".

## How to use this system (agents read this first)

1. Install `@mantine/core@9` and `@mantine/hooks@9` (plus any extension you need: `@mantine/dates` + `dayjs`, `@mantine/charts` + `recharts`, `@mantine/notifications`, `@mantine/modals`, `@mantine/spotlight`, `@mantine/dropzone`, `@mantine/carousel` + `embla-carousel-react`, `@mantine/colors-generator` + `chroma-js` for custom accents) and `@tabler/icons-react`.
2. Copy `code/theme.ts`, `code/flybyte.css` and `code/accent.ts` from this system into the app. Import Mantine's CSS (core and each extension's `styles.css`), then `flybyte.css`.
3. Wrap the app: `<MantineProvider theme={useFlybyteTheme(accent, customHex)} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">`.
4. Build every screen from Mantine components (plus `code/datagrid.tsx`, `code/extras.tsx`, `code/mobile.tsx` and `code/appearance.tsx`: DataGrid, Chat, ContextMenu, Banner, StatusDot, Timestamp, Timer, MetadataList, LogStream, DiffViewer) with the props the component cards here prescribe. The previews are real Mantine 9 components rendered with this theme: if your result looks different, a prop or the CSS is missing. Use the `fb-*` classes only for the Flybyte patterns Mantine has no component for (app rail, section band, status tiles, attention frame, kanban).
5. Never hard-code colours. Use semantic colours (`fbOk`, `fbWarn`, `fbErr`, `fbInfo`, `fbHint`, `gray`) on Mantine components and `var(--fb-*)` tokens in CSS. Test in both colour schemes and with at least two accent presets.
6. Start from the **Templates**: the **Example screens** (dashboard, wiki, service desk, API client, AI chat, settings) with their layout rules, and the **Application patterns** with their key rules.
7. Follow **Foundations** (`foundations.md`) for states (system, user and AI-agent states), motion and reduced motion, elevation, icon sizes, focus and hit areas, right-to-left layouts and wording. Every component guide ends with **Do / Don't / Accessibility** where it has rules beyond the defaults.
8. **Platforms:** every component guide says whether it fits the web, the desktop app (Electron) and the mobile app (Capacitor), and what to use instead where it doesn't (`platforms.json`). For phones call `applyPlatform()` from `code/platform.ts` and build screens from `code/mobile.tsx` (MobileHeader, MobileTabBar, MobileList, BottomSheet, ActionSheet); see **Mobile and platforms** (`mobile.md`).
9. Let users choose theme and accent with `code/appearance.tsx` (header popover, account submenu or mobile sheet); see the **Appearance** component.

## Content fundamentals

- **Voice:** plain, calm and specific. Address the user as *you*; the product speaks as itself, never "we". Say what happens, not how it works: "Changes apply to everyone in this workspace after saving." "Invoices are sent on the first day of each month."
- **Casing:** sentence case for titles, buttons, tabs, menu items and labels ("New document", "Mark all read", "Billing & invoices"). Uppercase only for overline labels, section bands and table headers, and only through CSS.
- **Buttons are verbs**, one or two words: Save, Cancel, Invite, Export, Approve, Delete. A trailing ellipsis means "opens a dialog or menu": `Upload image...`, `Change password...`.
- **Destructive confirmations name the consequence**: "Delete “Q3 report”?" with the confirm button saying exactly what happens: "Delete document". Never "OK" or "Yes".
- **References to places in the UI** use guillemets: «Settings › Members». Paths use `›` in breadcrumbs and prose.
- **Meta lines** join facts with ` · `: "PDF · 2.4 MB", "Mia Keller · 2 h ago". Relative times: "3 min ago", "1 h ago", "Yesterday", "2 days ago". Units with a space: "60 %", "142 ms". Swiss number format: `48'210`, `CHF 1'240.00`; dates `DD.MM.YYYY`, 24-hour time.
- **Empty states** say what is missing and when it appears: "No documents yet. Documents you create or upload appear here."
- **Monospace** (JetBrains Mono) for anything a machine reads: IDs (`SUP-1042`), paths, URLs, versions (`v2.4.0`), API keys, field names, JSON.
- No emoji, no exclamation marks, no marketing adjectives in product UI.

## Visual foundations

### Colour

- **Neutral first.** Screens are built from the surface ramp `fb-body` (page) → `fb-surface` (cards, lists, sections) → `fb-surface-2` / `fb-band` (tiles, section headers), with 1px `fb-border` hairlines. Colour is rare and always means something.
- **One accent** (`fb-primary`, chosen by the user, default Gray) marks the single preferred action and the on/active/selected state of controls. Never use it for decoration or status.
- **Hint orange** (`fbHint`, `fb-hint`) means *waiting on you*: attention badges ("Needs you", counts on navigation and workspace tiles), the attention frame on items, dots on tabs that need input, "Unsaved changes" dots. Nothing else is orange.
- **Semantic colours** come in strong/soft pairs: `fbOk` (success, active, done), `fbInfo` (information, in progress), `fbWarn` (warning, pending, at risk), `fbErr` (error, failed, destructive). Status always also has a word or icon.
- **Destructive** actions are red: `danger-outline` in lists, filled `danger` only as the confirming action of a destructive dialog.
- **Category hues** (`fb-cat-cyan`, `fb-cat-red`, `fb-cat-violet`) only colour 44px icon tiles that identify top-level areas.
- **Charts** use the accent for the main series, then accent presets in a fixed order (Blue, Violet, Cyan, Gray); semantic colours only for series that are statuses.
- **Brand colours** (`brand-*`) belong to the logo, mascot and marketing surfaces, never to product chrome.

### Typography

- Every style with a live sample is on the **Tokens** page (Typography); the values live in `tokens.json` (`type`).
- **Inter** for interface text, headings and long-form reading content (`font-ui`; reading text via `font-reading` at 15/1.6: wiki pages, docs, articles, long descriptions), **JetBrains Mono** for code and machine text (`font-mono`).
- Base size **14px**. Hierarchy by size and weight: `page-title` 28/700, `dialog-title` 20/700, `card-title` 15/700, `body` 14, `small` 13, `hint` 12, `overline` 11/600 +0.08em, `section-label` 11.5/700 +0.06em.
- Text colours: `fb-text` content, `fb-text-2` labels and secondary, `fb-dimmed` descriptions and meta, `fb-label` overlines. Never dim with opacity.

### Spacing, density, layout

- Mantine spacing: xs 6 · sm 10 · md 14 · lg 20 · xl 36. Page padding 36px horizontal; cards pad 14–20px; grids gap 10–14px; dialog fields gap 14px.
- Density is a user preference: **Compact** (default, the sizes below) or **Comfortable** (every control, text and spacing 12.5% larger). `applyDensity()` from `code/platform.ts` sets `data-density` on `<html>` and remembers the choice; offer it in Appearance (`DensityControl`).
- App frame: 70px workspace rail + optional 216px sub-navigation + fluid content. Reading columns max 760px. Dialogs 378 / 420–684 / ≤935px.
- Control heights: 26px compact buttons in cards and rows, 30px default buttons, 36px inputs and dialog buttons.

### Shape, borders, elevation

- **Radius 4px** (`sm`) everywhere; 3px for tiny tags and wells; fully round only for badges, pills, chips, segmented controls, switches, avatars and round icon buttons.
- **Borders, not shadows.** Containers have a 1px `fb-border`; `shadow-lg` is only for floating layers (modals, drawers, menus, popovers, dropdowns, toasts, auth card).
- Section cards have a **band header** (`fb-band`) with an uppercase label; rows are divided by inset `fb-divider` lines.
- Dashed `fb-border-strong` means "add something here".

### States

- **Hover:** one surface step (`fb-nav-hover`, `fb-row-hover`, `fb-btn-hover`); filled accent buttons brighten 8%.
- **Active / current:** navigation items get the accent gradient (`fb-nav-active-from` → `fb-nav-active-to`) with a 1px `fb-nav-active-border`; tabs go semibold `fb-text`; the current workspace tile gets `fb-tile-active` plus a 3px accent bar at the rail edge.
- **Focus:** 2px `fb-focus` ring with 2px offset; fields get a `fb-focus` border and 1px ring.
- **Selected option:** `fb-badge` fill, semibold, leading check.
- **Disabled:** `fb-disabled` / `fb-on-disabled`, no hover. **Read-only:** lock icon + dimmed value.
- **Loading:** skeletons for regions, `LoadingOverlay` for one region, button `loading` for actions. No full-page spinners.

### Motion and effects

- 120–150ms transitions on colour, border and position; no entrance animations; honour `prefers-reduced-motion`.
- Optional user preferences applied as classes on the app root: `fb-glow` (accent halo on active and primary elements), `fb-frosted` (translucent blurred overlays), `fb-bold-focus` (3px focus rings).

## Iconography

- **Tabler Icons** (`@tabler/icons-react`), outline, stroke **1.5–1.6**, `currentColor`. 13–15px in buttons, rows and menus; 18px in navigation; 24px in category tiles and empty states; 36px in drop zones.
- Common choices: overview `IconLayoutDashboard`, inbox `IconInbox`, documents `IconFileText`, people `IconUsers`, settings `IconSettings`, search `IconSearch`, add `IconPlus`, close `IconX`, next `IconChevronRight`, attention `IconBell`, warning/error `IconAlertTriangle`, info `IconInfoCircle`, success `IconCheck`/`IconCircleCheck`, waiting `IconClock`, AI-generated `IconSparkles`, sign out `IconLogout`.
- No emoji, no filled multi-colour icons in product UI.

## Brand marks

- **Logo mark** (`assets/flybyte-logo.svg`, square app icon `assets/flybyte-icon.svg`, in React `FlybyteMark`): the identity. App icon in the workspace rail (40px, links home), sign-in cards (46px), favicons, page headers, documentation. Minimum 16px; clear space ≥ ¼ of its height.
- **Mascot** (`assets/flybyte-mascot.svg`): personality, not identity. First-run and empty states, welcome and success moments, 404 and error pages, marketing. Never as an app icon, favicon or in navigation; never below 64px.
- Never recolour, outline, rotate or put text on either. See `brand.md` (Docs → Brand) for the full rules.

## Accessibility

- Text tokens meet 4.5:1 on the grounds their usage notes name, in both schemes. Focus is always visible. Icon-only buttons have an `aria-label` and a tooltip.
- Exceptions kept from the source and flagged: container and field borders are decorative (<3:1); hint orange as a border on light surfaces is 1.8:1, so it always appears together with a badge or dot; white text on the Blue, Red, Violet and Pink accents in the dark scheme is 3.4–4.4:1.
- Colour never carries meaning alone.
