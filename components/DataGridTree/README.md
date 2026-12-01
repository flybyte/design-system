The same `DataGrid` with `getSubRows`: child rows render in the **same columns** as their parent (project → phase → task), indented 22px per level, with the expander inside the first data column. Parent rows are semibold; child rows sit on a faint band. Filtering keeps a parent when one of its children matches.

This example also uses **infinite loading** (`mode="infinite"`, `onLoadMore`, `hasMore`, `total`): scroll to the bottom and the next 15 projects load (shimmer skeleton rows meanwhile); "Load more" in the footer does the same. Row numbers count top-level rows only. Row actions here are compact: an icon button and a `…` menu.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Show one level at a time as a MobileList; tapping a parent opens its children with a back button. Use instead: **MobileList**.

**Covers:** DataGrid · hierarchical (tree) rows aligned to columns, infinite loading. Source: `code/datagrid.tsx`.

**API:** `DataGrid` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
