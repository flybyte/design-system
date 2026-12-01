Named filter sets people switch between (`SavedViews` in `code/workflows.tsx`).

**Use when:** Lists people filter the same way every day (my tickets, production, failing).

**Don't use when:** One-off searches: keep the filters in the URL instead.

**Behaviour**
- Views are buttons; the active one is marked (`aria-current`). The default view has a star.
- When the filters differ from the active view, a dot marks it and **Save** / **Save as new view** appear. Shared views can only be saved as new.
- The options menu renames, makes default or deletes the active view.

**States:** Deleting the active view switches to the default view.

**Do**
""- Keep the active view and its filters in the URL, so a view can be shared.

**Don't**
""- Don't save views automatically when filters change.

**Accessibility**
- The views are a `nav` named "Saved views"; the modified dot has a text alternative.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: the views are a Select; saving, renaming and deleting are in the options menu (a bottom sheet). See **BottomSheet**.

**Covers:** Named filter sets: switch, save changes, save as new, default view. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `SavedViews` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
