# Flybyte UI — guide for AI agents

This file is the single instruction surface for agents (Claude Code, Codex, Copilot, Cursor…) working **with** or **on** Flybyte UI. `CLAUDE.md` points here.

## Building an app with Flybyte UI

1. Stack: React 19, Mantine 9 (`@mantine/core`, `@mantine/hooks`, plus `dates`, `charts`, `notifications`, `modals`, `spotlight`, `dropzone`, `carousel` as needed), `@tabler/icons-react`, and `@tanstack/react-table@^8` if you use the DataGrid.
2. Copy into the app: `code/theme.ts`, `code/accent.ts`, `code/flybyte.css`; add `code/datagrid.tsx` and `code/extras.tsx` when you use their components. Import Mantine's CSS first, then `flybyte.css`.
3. Wrap the app in `<MantineProvider theme={useFlybyteTheme(accent)} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">`.
4. Find the right component: `components.json` on the showcase (https://flybyte.github.io/design-system/components.json) lists every component with its group, summary and guide; each guide is `components/<Name>/README.md`. The live preview of each is `https://flybyte.github.io/design-system/components/<Name>.html`, and its source is in `code/examples.tsx` or `code/extras.tsx`.
5. Follow `foundations.md` (states incl. AI-agent states, motion, elevation, icons, focus, RTL, writing), `theming.md` (accents, tokens) and `patterns.md` (page layouts).

### Rules that are easy to get wrong

- Never hard-code colours. Use Mantine colour names (`fbOk`, `fbWarn`, `fbErr`, `fbInfo`, `fbHint`, accent keys) or `var(--fb-*)` tokens. Check light and dark, and at least two accents (e.g. 3 Yellow and 6 Blue).
- One filled (accent) button per view. Secondary actions use the default variant; destructive actions use `danger-outline`, and `danger` only as the confirm button of a destructive dialog.
- Accent used as text or a thin line uses `var(--fb-primary-text)`, never `var(--fb-primary)`.
- Dates "3 Dec 2026", times 24-hour (`TimePicker format="24h"`, not `TimeInput`), money "CHF 1’250.00" in mono with tabular figures.
- Icon-only buttons need `aria-label` and a `Tooltip`. Every input needs a label.
- AI actions that change anything outside the conversation need an approval step (see Chat and foundations: agentic states).

## Working on this repository

- Sources of truth: `code/` (theme, CSS, components, examples), `components/*/README.md` (guides), `*.md` at the root (guides), `tokens.*`, `showcase/` (site build), `tests/`.
- Build and check before you push: `npm ci && npm run typecheck && npm run build && npm test` (set `PW_CHROMIUM_PATH` to a Chrome binary if Playwright's browsers aren't installed).
- A new component needs: its preview in `code/examples.tsx` or `code/extras.tsx`, an entry in `showcase/cards.json`, a `components/<Name>/README.md` with Do / Don't / Accessibility, and a behaviour test when it has logic. Smoke, accessibility and visual tests pick it up automatically.
- Visual changes: after an intended change, run the **Update visual baselines** workflow (or `npm run test:docker:update`) so the master screenshots match.
- Accessibility: the axe scan fails on any new rule; known issues are listed in `tests/A11Y-BACKLOG.md` and `tests/a11y.spec.ts` (`KNOWN`). Fix, don't extend the list.
