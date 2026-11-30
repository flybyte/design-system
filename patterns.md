# App patterns

Layouts every Flybyte app reuses. The **Example screens** components show them assembled.

## App shell

```
┌──────┬────────────┬──────────────────────────────────────────────┐
│ rail │ sub-nav    │ page header: title · subtitle   [actions][☀☾][●] │
│ 70px │ 216px      ├──────────────────────────────────────────────┤
│ logo │ OVERLINE   │ content (padding 18px 36px 36px)              │
│ ──   │ ▣ Item  12 │                                              │
│ [MK] │ ▣ Item  4● │                                              │
│ [AC]3│            │                                              │
│ [+]  │            │                                              │
└──────┴────────────┴──────────────────────────────────────────────┘
```

- **Workspace rail** (`fb-rail`, `fb-sidebar`): logo mark (home), divider, one 40px tile per workspace/project/organisation (two-letter monogram, tooltip with the full name, `fbHint` count when something waits on the user), dashed add tile. Current tile: `fb-tile-active` + 3px accent bar.
- **Sub-navigation** (`fb-subnav`): overline naming the area, `NavLink`s with icons and counts. Optional; apps with one level of navigation skip it.
- **Page header**: `Title order={1}` + one-line dimmed subtitle; right side: page actions (one filled at most), theme toggle (`SegmentedControl` sun/moon), account `Menu` on a round `ActionIcon`.
- Mantine: `AppShell` with `navbar={{ width: 286, breakpoint: 'sm' }}` holding rail + sub-nav; `Burger` on narrow screens.

## Overview / dashboard

Page header with a period `SegmentedControl` and Export; a row of StatCards; a 2:1 grid of chart cards (`Paper p="md"`, `Title order={3}` + optional status badge); an attention list and a ranked list below.

## List pages (inbox, activity, tickets, logs)

Toolbar: search field and filter `Chip`s left; view switch (`SegmentedControl` List/Board) and Filters button right. Content is either a ListRow list (activity, notifications) or a `Table` (records with comparable columns). Rows that wait on the user get the attention treatment. Pagination at the bottom with "Showing 1–20 of 340".

## Card grids (libraries, files, templates)

Search left, primary "New …" button right, 2–3 column `SimpleGrid` of Cards, ending with a dashed add-card.

## Settings

Sub-navigation lists the settings pages. Each page is a stack of SectionCards; numeric rules read as sentences; editable records show "● Unsaved changes" + Discard + Save in the header, and leaving asks "Discard unsaved changes?".

## Detail views

Either a page (header with 40px icon tile, title with rename pencil, description, status badges, actions; tabs below) or a large Modal (≤935px) over the list: small icon + mono ID + title, a row of badges and meta, tabs, scrollable body. Empty tabs use `EmptyState`.

## Reading pages (wiki, docs, help)

Page tree on the left (`Tree` with search), breadcrumbs and actions in a top bar, a 760px reading column in `fb-reading` (Inter 15/1.6), code blocks, alerts for caveats, a feedback footer.

## Editors and tools (API client, code, query builders)

Collections/tree on the left; a command bar (method `Select` + mono URL + filled Send); a `Splitter` with request tabs above and response below; monospace for all machine content; status as a semantic badge (`200 OK` in `fbOk`).

## Boards

Optional collapsible groups (sprints, releases, teams) with status badge and progress; column wells with kanban cards; cards that need the user get the attention frame.

## Forms and dialogs

Fields stacked with 14px gaps, labels above, hints below, an info `Alert` for caveats, footer right-aligned: Cancel · secondary · primary. Destructive confirmations use the ConfirmDialog rules.
