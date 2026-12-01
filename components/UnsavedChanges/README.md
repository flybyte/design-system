Never lose someone's edits. Every editable record shows **● Unsaved changes** with **Discard** and **Save** as soon as something changed (the save bar, `fb-savebar`), and asks before the changes would be lost. Use `useUnsavedChanges(dirty)` from `code/patterns.tsx`.

- Leaving inside the app: wrap the navigation in `guard(() => navigate(...))` — it asks **"Discard unsaved changes?"** with **Discard changes** (danger) and **Keep editing**.
- Reload, close tab, close window: the browser's own warning appears while `dirty` is true.
- Save keeps the user on the page and clears the bar; Discard restores the saved values.

**Do**
- Compare against the saved values, so undoing an edit by hand clears the bar.
- Save with `mod+s` as well (see Shortcuts).

**Don't**
- Don't auto-discard on navigation, and don't ask when nothing changed.
- Don't use this for settings that apply immediately (switches that save on change).

**Accessibility**
- The save bar is a named region; the confirmation is a dialog whose buttons say exactly what happens.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** The save bar stays above the keyboard; guard the Android back button with the same confirmation.

**Covers:** Unsaved changes: save bar, leave confirmation, browser warning. Source: `code/patterns.tsx`.

**API:** `useUnsavedChanges` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
