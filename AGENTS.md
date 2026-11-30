# Flybyte UI — guide for AI agents

This file is the single instruction surface for agents (Claude Code, Codex, Copilot, Cursor…) working **with** or **on** Flybyte UI. `CLAUDE.md` points here.

## Machine-readable entry points

| File | What it gives you |
|---|---|
| [`components.json`](https://flybyte.github.io/design-system/components.json) | Every component: group, summary, guide text, preview, source, **platforms** (`web`, `desktop`, `mobile`: `yes` / `adapt` / `no`), `mobileAlternatives`, `mobileNote`, `desktopAlternatives`, `desktopNote` |
| [`platforms.json`](https://flybyte.github.io/design-system/platforms.json) (`platforms.json` in the repo) | The platform data alone, keyed by component |
| [`llms.txt`](https://flybyte.github.io/design-system/llms.txt) | Short index of guides and components, with the mobile exceptions inline |
| `components/<Name>/README.md` | The guide per component: usage, Do / Don't / Accessibility, Platforms |

## Building an app with Flybyte UI

1. **Stack:** React 19, Mantine 9 (`@mantine/core`, `@mantine/hooks`, plus `dates`, `charts`, `notifications`, `modals`, `spotlight`, `dropzone`, `carousel` as needed), `@tabler/icons-react`, and `@tanstack/react-table@^8` if you use the DataGrid.
2. **Copy into the app:** `code/theme.ts`, `code/accent.ts`, `code/flybyte.css`, `code/platform.ts`; add `code/datagrid.tsx`, `code/extras.tsx`, `code/mobile.tsx` and `code/appearance.tsx` when you use their components. Import Mantine's CSS first, then `flybyte.css`.
3. **Wrap the app:** `<MantineProvider theme={useFlybyteTheme(accent)} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">`, and call `applyPlatform()` once before rendering.
4. **Know your platform:** web (browser), desktop (Electron) or mobile (Capacitor on iOS/Android). Use `useMobileLayout()` to choose between the desktop and the mobile layout.
5. **Pick components:** look them up in `components.json`. Before you use one, check `platforms[<your platform>]`:
   - `yes`: use it as is.
   - `adapt`: use it, applying `mobileNote` (or `desktopNote`).
   - `no`: don't use it on that platform; use `mobileAlternatives` (or `desktopAlternatives`) instead.
6. **Layouts:** desktop apps follow `patterns.md` (a draft, planned for Mission Control; other apps may differ). Mobile screens are `MobileLayout` = `MobileHeader` + content + `MobileTabBar`; see the **MobileScreen** template and `mobile.md`.
7. **Follow the guides:** `foundations.md` (states incl. AI-agent states, motion, elevation, icons, focus, RTL, writing), `theming.md` (accents, tokens), `mobile.md` (platforms and touch rules), and the **Brand** component (logo vs mascot).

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
- Icon-only buttons need an `aria-label` (and a `Tooltip` on desktop). Every input needs a label.
- AI actions that change anything outside the conversation need an approval step (see Chat and foundations: agentic states).

## Working on this repository

- **Sources of truth:** `code/` (theme, CSS, components, examples), `components/*/README.md` (guides), `*.md` at the root (guides), `tokens.*`, `platforms.json`, `showcase/` (site build, `showcase/cards.json` = component list with platforms), `tests/`.
- **Build and check before you push:** `npm ci && npm run typecheck && npm run build && npm test` (set `PW_CHROMIUM_PATH` to a Chrome binary if Playwright's browsers aren't installed).
- **A new component needs:**
  - its preview in `code/examples.tsx`, `code/extras.tsx` or `code/mobile.tsx`;
  - an entry in `showcase/cards.json` **with platforms** (and alternatives wherever a platform is `no`), mirrored in `platforms.json`;
  - a `components/<Name>/README.md` with Do / Don't / Accessibility and the Platforms lines;
  - a behaviour test when it has logic. Smoke, accessibility, metadata and visual tests pick it up automatically.
- **Visual changes:** after an intended change, run the **Update visual baselines** workflow (or `npm run test:docker:update`) so the master screenshots match. Live demos must render a fixed state when `window.FLYBYTE_STILL` is set (see LogStream).
- **Accessibility:** the axe scan fails on any new rule. Known issues are listed in `tests/A11Y-BACKLOG.md` and `tests/a11y.spec.ts` (`KNOWN`). Fix them; don't extend the list.
