Save changes without a Save button (`useAutosave`, `SaveStatus` in `code/workflows.tsx`).

**Use when:** Documents, notes and descriptions edited over time.

**Don't use when:** Changes that take effect immediately for others (permissions, prices, deploy settings): use explicit Save.

**Behaviour**
- `useAutosave(value, save, delay)` saves after a pause in typing (default 800 ms).
- `SaveStatus` shows **Saving…**, **All changes saved · 14:02** or **Couldn't save** with **Retry**. Keep the text, never lose it.

**States:** While a save fails, the status stays visible; retry also happens on the next change.

**Do**
""- Put the status next to the title of what is being edited.

**Don't**
""- Don't flash "Saved" on every keystroke; the delay groups changes.

**Accessibility**
- The status is `role="status"` (polite), so screen readers hear saves without losing their place.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Save after a pause: Saving…, All changes saved, Couldn’t save · Retry. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `useAutosave`, `SaveStatus` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
