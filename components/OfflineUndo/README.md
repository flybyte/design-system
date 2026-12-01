Two behaviours that keep work flowing. Use `OfflineBanner` and `undoable` from `code/patterns.tsx`.

- **Offline:** when the connection drops, a warning banner says the user can keep working and that changes are saved when the connection is back (queue them); when it returns, a short confirmation replaces it. Disable only what really needs the network (sending, uploading) and say why.
- **Undo instead of confirm:** for reversible actions (archive, move, delete to trash, mark as read) act immediately and show a toast with **Undo** for about 6 seconds. Irreversible actions (delete permanently, send) confirm first.

**Do**
- Update the UI right away (optimistic) and roll back with a message if the server rejects the change.

**Don't**
- Don't ask "Are you sure?" for reversible actions.
- Don't block the whole app with a modal when offline.

**Accessibility**
- The banner and toast are status messages announced politely; Undo is a real button reachable by keyboard before the toast closes (it stays while focused or hovered).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** The offline banner sits below the header; the Undo toast sits above the tab bar.

**Covers:** Offline and back online; optimistic action with Undo. Source: `code/patterns.tsx`.

**API:** `OfflineBanner`, `undoable` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
