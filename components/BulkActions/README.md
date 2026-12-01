Act on many rows at once (`BulkActionBar` in `code/workflows.tsx`).

**Use when:** Tables and lists where people archive, export, assign or delete several items.

**Don't use when:** Lists of fewer than ~10 items where people act on one at a time.

**Behaviour**
- Row checkboxes and a header checkbox (all on this page; indeterminate when some).
- The **bar** appears above the table while rows are selected: "2 services selected", **Select all 128** (across pages), the actions, Clear.
- After an action the selection clears; reversible actions offer **Undo**, permanent ones ask first with the count.

**States:** With all rows across pages selected, the count says so ("128 services selected") and actions apply to the filter, not just the page.

**Do**
- Name the count and the noun in confirmations: "Delete 12 services?".
- Keep the selection when the user pages or sorts.

**Don't**
""- Don't put more than four actions in the bar; use a "More" menu.

**Accessibility**
- The bar is a region named "Bulk actions"; the count is announced (`aria-live`). Every checkbox has a name ("Select billing-service").

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: the bar sits at the bottom, full width, above the home indicator. Long-press starts selection in a MobileList. See **MobileList**.

**Covers:** Select rows, select all across pages, act on the selection, undo. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `BulkActionBar` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
