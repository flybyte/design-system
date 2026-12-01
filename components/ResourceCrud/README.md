Create, read, update and delete records the same way everywhere (`code/workflows.tsx`). Composition of a table, a Drawer form, a row menu, `undoable` and `confirmDelete`.

**Use when:** Any list of things people manage: services, users, projects, API keys.

**Don't use when:** Settings pages with a fixed set of fields: use a form with a save bar instead.

**Behaviour**
- **Create:** primary button "New …" opens a Drawer with the form; Create closes it and shows a success toast.
- **Edit:** the name in the row opens the same Drawer, pre-filled; Save keeps people on the list.
- **Duplicate:** opens Create pre-filled with "-copy".
- **Archive:** removes the row immediately with **Undo** in the toast (`undoable`). Prefer archive over delete.
- **Delete:** `confirmDelete` says what is lost and that it can't be undone; for things with many dependants, the name must be typed.

**States:** Validation errors stay in the form, on the field (duplicate name, wrong format). Server errors use `ErrorState` or a toast with Retry.

**Do**
- Keep the same verbs in every app: New, Edit, Duplicate, Archive, Delete.
- Put Delete last in the row menu, after a divider, in red.

**Don't**
- Don't confirm reversible actions (archive); offer Undo instead.
- Don't delete on a single click.

**Accessibility**
- Row actions are a labelled menu button ("Actions for billing-service"); the Drawer has a title and returns focus to its trigger.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Create and edit open full screen (BottomSheet or a page) instead of a side drawer; row actions open an ActionSheet. See **BottomSheet**, **ActionSheet**.

**Covers:** Create, edit, duplicate, archive with undo, delete with type-to-confirm. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `confirmDelete` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
