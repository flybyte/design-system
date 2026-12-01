The workhorse of the mobile app: grouped sections of rows at least 56px tall with a leading icon tile or avatar, title, one-line description, trailing value, badge or switch, and a chevron when the row opens a page. Replaces DataGrid, Table, Tree and NavLink lists on phones. `attention` adds the hint bar for items waiting on the user; `onLongPress` opens the item's ActionSheet.

**Do**
- Show 1–2 key values per record; everything else goes on the detail page.
- Use sections ("Needs you", "Today") instead of sort controls where possible.

**Don't**
- Don't put two tap targets in one row except a trailing switch.
- Don't use the chevron on rows that don't navigate.

**Accessibility**
- Sections have headings; rows are list items; a row that opens a page is a button with its title as name.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** Touch list: 56px+ rows, drill-down, grouped sections.

**On desktop:** don't use. On desktop use ListRow, a DataGrid or NavLinks. Use instead: **ListRow**, **DataGrid**, **NavLink**.

**Covers:** Mobile list: sections, rows, drill-down. Source: `code/mobile.tsx`.

**API:** `MobileList`, `MobileListSection`, `MobileListItem` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
