# App patterns

> **Draft, not final.** These are the layouts planned for **Flybyte Mission Control**. Other Flybyte apps may use different layouts; treat this page as a reference, not a rule for every app. The **Example screens** components show the layouts assembled.

## App shell (Mission Control)

<!-- mockup:app-shell -->

The live version is the **AppShell** example screen.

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

## Behaviour patterns (every app)

Unlike the layouts above, these apply to every Flybyte app. Each has a component page with a live demo; the code is in `code/patterns.tsx`.

| Need | Pattern | Key rule |
| --- | --- | --- |
| Browse a list, work on one item | **MasterDetail** | Resizable split on desktop; the detail replaces the list on phones; selection in the URL |
| Editable records | **UnsavedChanges** | Save bar as soon as something changed; ask before changes are lost |
| Something failed | **ErrorRetry** | Say what failed and what to do; Try again; details to copy; fail in place |
| No permission | **PermissionDenied** | 403 page with Request access; disabled controls say why |
| Find things in a list | **SearchFilters** | Search, active filters as chips, result count, helpful empty result; state in the URL |
| Work fast | **Shortcuts** | Shared keys (mod+k, /, ?, n, mod+s); never the only way to do something |
| Connection and mistakes | **OfflineUndo** | Keep working offline; Undo instead of "Are you sure?" for reversible actions |
| Manage records | **ResourceCrud** | Same verbs everywhere (New, Edit, Duplicate, Archive, Delete); archive with Undo; type the name for big deletes |
| Act on many rows | **BulkActions** | Count and noun in the bar; select all across pages; Undo after reversible actions |
| Filter the same way often | **SavedViews** | Mark modified views; Save or Save as new view; never save automatically |
| Data in and out | **ImportExport** | Map columns, review row errors before writing anything; export with scope and format |
| Long forms | **MultiStepForm** | Validate on Next; Back keeps entries; review step; keep a draft |
| Edit without Save | **Autosave** | Save after a pause; Saving… / Saved / Couldn't save · Retry; never lose text |
| Change one value | **InlineEdit** | Visible edit button; Enter saves, Escape cancels; errors keep the editor open |
| Batch jobs | **JobRun** | Progress and Cancel; "8 of 10 done, 2 failed" with reasons; Retry failed only |
| Can't edit | **ReadOnly** | Say why and who can; read-only fields, not disabled ones |
| Live and cached data | **StaleData** | Show the data's age; keep old data while reconnecting; say when live updates are back |
| First run | **Onboarding** | Short checklist, next step highlighted, can be hidden |
| AI agents | **AgentRunScreen** and the AI components | Plan visible, every tool call shown, approval before side effects, Stop always available |

Not covered yet, to be added when an app needs them: internationalisation (translations, right-to-left).
