One way to search and filter lists everywhere. Use `FilterBar` from `code/patterns.tsx`.

- **Search** on the left (debounced, Clear button inside); **Add filter** lists the filters not set yet; the **result count** on the right updates live.
- **Active filters** appear as removable chips ("Status: Open ×") with **Clear all**; the view is fully described by what you see.
- **No results:** say so, suggest what to change, offer **Clear search and filters**.
- Keep query and filters in the URL so a filtered view can be shared and survives reload.

**Do**
- Start with the 2–4 filters people use most; more go into "Add filter".
- Save common filter sets as named views when people return to them daily.

**Don't**
- Don't hide active filters in a closed panel: always show the chips.
- Don't apply filters only after pressing a separate "Apply" button in the bar.

**Accessibility**
- The result count is a polite live region; chips have remove buttons named "Remove filter Status: Open".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: search full width with the result count under it; "Add filter" opens a bottom sheet; active filter chips scroll sideways. See **BottomSheet**.

**Covers:** Search, active filter chips, add filter, result count, empty result. Source: `code/patterns.tsx`.

**API:** `FilterBar` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
