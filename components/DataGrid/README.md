A table on steroids for working with many records: `DataGrid` (`code/datagrid.tsx`), Mantine `Table` driven by TanStack Table v8. Everything below is in the live preview.

- **Row numbers** (`rowNumbers`): first column 1, 2, 3 … in mono, dimmed, right-aligned; numbering continues across pages. **Selection** (`selectable`): checkbox column with select-all (indeterminate when some are selected); the toolbar shows bulk actions and the footer "n selected".
- **Pagination** (`mode="pagination"`): "Showing 21–40 of 87", rows per page 10/20/50, pager. **Infinite loading** (`mode="infinite"`, see DataGridTree): next batch loads when the last row scrolls into view, with shimmer skeleton rows and "Loaded 30 of 60".
- **Rich cells** via `cell`: avatar image + name, status `Badge variant="light"` in semantic colours (Active ok, Pending warn, Completed info, Inactive err), priority dot + label, `Progress` + %, category tag (`default` badge), dates as `12 Mar 2027` (overdue in `fb-err`), money in mono with tabular figures `CHF 50’000.00` right-aligned, star rating.
- **Sorting:** click a header (↑↓ icon; asc → desc → off), `aria-sort` set. **Pinning:** the ⇤ / ⇥ buttons (on hover, or always when pinned) stick a column to the left or right edge with a soft shadow; numbers, checkbox and expander are always pinned left, actions right. **Resizing:** drag a header's right edge (accent line), Arrow keys on the focused handle, double-click to reset.
- **Value filters:** a filter row under the header. Type to filter right away (text: contains; number: equals); the filter icon opens a panel with **Filter type** (text: Contains, Not contains, Equals, Starts with, Ends with; numbers: Equals, Not equals, Greater/Less (or equal), Between; lists: pick values) + **Value** + Clear / Apply. Active filters show an accent border and appear as removable chips in the toolbar; there is also a global search.
- **Columns:** the Columns menu shows/hides columns with checkboxes and reorders them by dragging the grip (or Alt+↑/↓). `locked` columns (the name column) can't be hidden, moved or pinned. Reset restores order, visibility and pinning.
- **Expandable rows:** an expander column opens a **detail panel** under the row spanning all columns (`renderDetail`): any content, e.g. an edit form next to a chart. For **aligned tree rows** see DataGridTree.
- **Row actions** (`rowActions`), pinned right: text buttons View (default) / Edit (filled) / Delete (`danger`) when there is room; otherwise icon buttons + a `…` menu.
- **Editing:** `meta.edit.mode="always"` renders an input in every cell (Hours); `"dblclick"` shows the normal renderer with a dashed hover outline and turns into an input on double-click, Enter or F2 (Project name, Status, Budget). Enter or blur saves, Escape cancels.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Wide grids do not fit. Show each record as a MobileList row (title, 1–2 key values, status); filters and sorting in a BottomSheet; tap opens the record. Use instead: **MobileList**, **BottomSheet**.

**Covers:** DataGrid · numbering, pagination, rich cells, filters, columns, editing, detail rows. Source: `code/datagrid.tsx`.

**API:** `DataGrid` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
