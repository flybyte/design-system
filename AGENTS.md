# Flybyte UI — guide for AI agents

This file is the single instruction surface for agents (Claude Code, Codex, Copilot, Cursor…) working **with** or **on** Flybyte UI. `CLAUDE.md` points here.

## Ask the design system (CLI and MCP)

Query instead of reading files. Both answer from the same sources as the docs (registry, API from the TypeScript source, guides, tokens):

```bash
node bin/flybyte.mjs search "approve an agent action"          # components, AI components, patterns, templates
node bin/flybyte.mjs search "context menu" --platform mobile   # what's allowed there, with alternatives
node bin/flybyte.mjs component ToolExecution                   # props (from the source), platform rules, the guide
node bin/flybyte.mjs tokens --category color --query border    # tokens instead of literal values
node bin/flybyte.mjs doctor src/                               # check your code with the Flybyte lint rules
node bin/flybyte.mjs patterns | templates | list               # add --json for structured output
```

MCP server with the same answers (`search_components`, `get_component`, `list_components`, `get_tokens`, `check_code`), stdio, no dependencies:

```bash
claude mcp add flybyte -- node /path/to/design-system/bin/flybyte-mcp.mjs         # Claude Code
# Codex: [mcp_servers.flybyte] command = "node", args = ["/path/to/design-system/bin/flybyte-mcp.mjs"]
```

Work in this order: **search → component → write code → doctor**.

## Machine-readable entry points

| File | What it gives you |
|---|---|
| [`api.json`](https://flybyte.github.io/design-system/api.json) (`components/api.json`) | Props, types, defaults and descriptions of Flybyte's own components and hooks, read from the source. Mantine components use Mantine's props |
| [`components.json`](https://flybyte.github.io/design-system/components.json) | Every component: section (components or templates), **status** (`stable`, `beta`, `deprecated`), API, group, summary, guide text, preview, source, **platforms** (`web`, `desktop`, `mobile`: `yes` / `adapt` / `no`), `mobileAlternatives`, `mobileNote`, `desktopAlternatives`, `desktopNote` |
| [`platforms.json`](https://flybyte.github.io/design-system/platforms.json) (`platforms.json` in the repo) | The platform data alone, keyed by component |
| [`llms.txt`](https://flybyte.github.io/design-system/llms.txt) | Short index of guides and components, with the mobile exceptions inline |
| `components/<Name>/README.md` | The guide per component: usage, Do / Don't / Accessibility, Platforms, Status |
| `tokens.json`, [`tokens.dtcg.json`](https://flybyte.github.io/design-system/tokens.dtcg.json) | Tokens with values and usage; the same in the W3C DTCG format (dark and light groups) |
| `eslint/index.js` (later `@flybyte/eslint`) | Lint rules that check your code against these conventions and say what to use instead (see below) |

## Building an app with Flybyte UI

1. **Stack:** React 19, Mantine 9 (`@mantine/core`, `@mantine/hooks`, plus `dates`, `charts`, `notifications`, `modals`, `spotlight`, `dropzone`, `carousel` as needed), `@tabler/icons-react`, and `@tanstack/react-table@^8` if you use the DataGrid.
2. **Copy into the app:** `code/theme.ts`, `code/accent.ts`, `code/flybyte.css`, `code/platform.ts`; add `code/datagrid.tsx`, `code/extras.tsx`, `code/mobile.tsx`, `code/appearance.tsx`, `code/patterns.tsx`, `code/workflows.tsx` and `code/ai.tsx` when you use their components. Import Mantine's CSS first, then `flybyte.css`. Copy `eslint/` and add its config (step 8).
3. **Wrap the app:** `<MantineProvider theme={useFlybyteTheme(accent)} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">`, and call `applyPlatform()` and `applyDensity()` once before rendering. Offer Compact / Comfortable density in Appearance (`DensityControl`).
4. **Know your platform:** web (browser), desktop (Electron) or mobile (Capacitor on iOS/Android). Use `useMobileLayout()` to choose between the desktop and the phone layout (phones below 768px; tablets get the desktop layout with touch sizes). The showcase previews every component at Desktop, iPad 820, iPhone 393 and Galaxy 360 (no phone views for components not used in the mobile app).
5. **Pick components:** look them up in `components.json`. Before you use one, check `platforms[<your platform>]`:
   - `yes`: use it as is.
   - `adapt`: use it, applying `mobileNote` (or `desktopNote`).
   - `no`: don't use it on that platform; use `mobileAlternatives` (or `desktopAlternatives`) instead.
6. **Layouts:** desktop apps follow the **Layout rules** in the guides of **AppShell** and the example screens (`components/<Name>/README.md`), plus `templates.md` for layouts that have no screen yet (a draft, planned for Mission Control; other apps may differ). Mobile screens are `MobileLayout` = `MobileHeader` + content + `MobileTabBar`; see the **MobileScreen** template and `mobile.md`.
7. **Follow the guides:** `foundations.md` (states incl. AI-agent states, motion, elevation, icons, focus, RTL, writing), `theming.md` (accents, tokens), `mobile.md` (platforms and touch rules), `ACCESSIBILITY.md` (WCAG 2.2 AA), and `brand.md` (logo vs mascot; `FlybyteMark` in code).
8. **Use the application patterns** instead of inventing your own. Each has a `rule` in `components/registry.json` (also from `flybyte patterns`): follow it.
   - `code/patterns.tsx`: MasterDetail, UnsavedChanges, ErrorRetry, PermissionDenied, SearchFilters, Shortcuts, OfflineUndo;
   - `code/workflows.tsx`: ResourceCrud, BulkActions, SavedViews, ImportExport, MultiStepForm, Autosave, InlineEdit, JobRun, ReadOnly, StaleData, Onboarding.
   - **AI interfaces** are built from `code/ai.tsx`: Message, PromptInput, ReasoningSummary, ToolExecution, ApprovalRequest, AgentPlan, TaskProgress, TerminalOutput, Citation, Artifact, Attachment, Checkpoint, ModelSelector (template: AgentRunScreen). They are provider-neutral: pass typed state, handle events; no SDK.
   - Components marked **beta** may still change: prefer them over your own, and say in your summary that you used a beta component.
9. **Run the lint rules and fix every message** before you finish: add `flybyte.configs.recommended` from `eslint/index.js` to the app's `eslint.config.js` (Stylelint: `stylelint.config.js`). Mark platform-specific files with `.mobile.tsx` / `.desktop.tsx`, a `mobile/` folder, or `// @flybyte-platform mobile` at the top so platform rules apply.

### What the lint rules check

| Rule | Catches | Fix it says |
|---|---|---|
| `flybyte/no-hardcoded-colors` | `#hex`, `rgb()`, named colours in `c`, `color`, `bg`, `style` | tokens, semantic colours, accent variables |
| `flybyte/valid-variant` | variants the theme doesn't style (`gradient`, `white`…) | the allowed list per component |
| `flybyte/platform-components` | e.g. `Menu` in a mobile file, `MobileTabBar` in a desktop file | the alternative from the registry |
| `flybyte/require-accessible-name` | unnamed icon buttons, fields, sliders, progress bars, listboxes, segmented controls | the prop to add |
| `flybyte/aria-patterns` | expandable `NavLink` without `component="button"`, `Rating` with a label but no role, extra elements inside `Tabs.List` | the pattern |
| `flybyte/prefer-ds-components` | raw `button`, `input`, `select`, `textarea`, `table`, `dialog` | the Flybyte component |
| `flybyte/spacing-scale` (warning) | spacing below 40px off the token scale | the scale |
| `flybyte/no-restricted-components` | `TimeInput` | `TimePicker format="24h"` |
| `flybyte/no-invalid-token` | `var(--fb-…)` names that don't exist (typos, invented tokens) | the closest real token |
| Stylelint | colour literals outside token definitions | use or define a token |

### Mobile in one minute

| On desktop / web | On mobile use |
|---|---|
| AppShell, Sidebar, workspace rail | `MobileLayout` with `MobileHeader` and `MobileTabBar` |
| Menu, ContextMenu, SplitButton dropdown | `ActionSheet` (also behind a visible "More" button) |
| Drawer, Popover, small Modal, Tooltip details | `BottomSheet` |
| DataGrid, wide Table, Tree, Kanban, Pagination | `MobileList` (one record per row, drill-down, "Load more") |
| Breadcrumbs | back button in `MobileHeader`, labelled with the parent |
| Dropzone | `FileButton` / `FileInput` |

The platform layer in `flybyte.css` makes buttons and inputs 44px tall, gives icon buttons a 44px touch area, sets input text to 16px (no iOS zoom) and hides tooltips. You still must: put one primary action full width at the bottom, never hide information behind hover, offer every long-press action also as a visible button, and test at 360px wide.

### Rules that are easy to get wrong

- Never hard-code colours. Use Mantine colour names (`fbOk`, `fbWarn`, `fbErr`, `fbInfo`, `fbHint`, accent keys) or `var(--fb-*)` tokens. Check light and dark, and at least two accents (e.g. 3 Yellow and 6 Blue).
- One filled (accent) button per view. Secondary actions use the default variant; destructive actions use `danger-outline`, and `danger` only as the confirm button of a destructive dialog.
- Accent used as text or a thin line uses `var(--fb-primary-text)`, never `var(--fb-primary)`.
- Theme and accent choice: use `code/appearance.tsx` (header `AppearanceButton`, `AccountMenu` with an Appearance submenu, or `AppearanceSheet` on mobile). Offer Light, Dark and Automatic; Automatic is the default. No bare sun/moon toggle.
- The **logo mark** (`flybyte-icon.svg`, `FlybyteMark`) is the app icon: rail, sign-in, favicon. The **mascot** is only for empty states, welcome, success and error moments; never in navigation.
- Dates "3 Dec 2026", times 24-hour (`TimePicker format="24h"`, not `TimeInput`), money "CHF 1’250.00" in mono with tabular figures.
- Icon-only buttons need an `aria-label` (and a `Tooltip` on desktop). Every input, slider, progress bar and segmented control needs a name. Text over images sits on `.fb-scrim`. Every drag needs a click alternative. Target: WCAG 2.2 AA (`ACCESSIBILITY.md`).
- AI actions that change anything outside the conversation need an approval step (`ApprovalRequest`; foundations: agentic states). Show every tool call (`ToolExecution`), keep Stop available while anything runs, and never render model output as HTML.
- State setters with an updater function must not read `e.currentTarget` inside the updater (React clears it after the event): read the value first (`const v = e.currentTarget.value; setForm((f) => ({ ...f, name: v }))`).

## Working on this repository

- **Sources of truth (edit these):** `components/registry.json` (component list, groups, preview sizes, platforms, `status`, `api` = the exports to document; `templateGroups` decides what the showcase lists under Templates), `tokens.json` (colours, type, spacing), `code/` (theme, CSS, components, demos), `components/*/README.md` (guides, except the generated block), the root `*.md` guides, `eslint/`, `showcase/`, `tests/`.
- **Generated (never edit by hand):** `platforms.json`, `components/api.json` (from the TypeScript source and its `/** */` comments: document every prop there), `tokens.dtcg.json`, the `<!-- generated:platforms -->` block of every guide, the tables in `mobile.md`, `tokens.css`, and the token blocks in `code/flybyte.css`. Run `npm run generate` after changing the registry or `tokens.json`. CI fails when they are out of date.
- **Build and check before you push:** `npm ci && npm run typecheck && npm run generate && npm run lint && npm run build && npm test` (set `PW_CHROMIUM_PATH` to a Chrome binary if Playwright's browsers aren't installed).
- **A new component needs:**
  - its preview in the module it lives in (`code/ai.tsx`, `code/workflows.tsx`, `code/extras.tsx`, `code/mobile.tsx`, `code/examples.tsx`);
  - an entry in `components/registry.json` **with platforms** (and alternatives wherever a platform is `no`), `"status": "beta"` while it is new, and `api` listing its exports; then `npm run generate`;
  - a `components/<Name>/README.md` with Do / Don't / Accessibility, ending with the empty `<!-- generated:platforms -->` markers;
  - a behaviour test when it has logic. Smoke, accessibility, metadata and visual tests pick it up automatically.
- **Visual changes: never push a visual change straight to `main`.** Screenshots only match when rendered in the CI image, so:
  1. Commit the change to a branch and push it.
  2. Run **Update visual baselines** on that branch (`gh workflow run update-baselines.yml --ref <branch>`). It commits only the screenshots that changed and lists them in the run summary.
  3. Review that list (and the images): only the parts your change touched may appear. Anything else is a regression: fix it and repeat.
  4. Merge the branch into `main` (screenshots included). The test workflow on `main` is then green, so a visual failure there always means an unintended change.
  Don't delete branches yourself: **Clean up stale branches** (`cleanup-branches.yml`) runs daily and deletes every unprotected branch except `main` whose last commit is 7+ days old and that has no open PR.
  Live demos must render a fixed state when `window.FLYBYTE_STILL` is set (see LogStream).
- **Accessibility:** the axe scan (WCAG 2.0–2.2 A/AA, every impact) has no exception list: fix the cause, preferably centrally in `theme.ts` or `flybyte.css`. `code/` must pass `npm run lint` with zero warnings; an `eslint-disable` needs a comment saying why.
