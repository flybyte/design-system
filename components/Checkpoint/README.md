A restorable point in a conversation or run (`Checkpoint` in `code/ai.tsx`): files, settings or state saved.

```tsx
<Checkpoint label="Checkpoint 3" time="14:06" detail="3 files changed" onRestore={() => confirmRestore(3)} />
```

- A divider with the label, time and what it contains; **Restore** brings it back. The latest one is marked `current` and has no Restore.

**Do**
- Ask for confirmation before restoring (`modals.openConfirmModal`): later changes are lost.

**Don't**
- Don't create a checkpoint for every message; create one when files or state changed.

**Accessibility**
- The rules are decorative; Restore is labelled with the checkpoint ("Restore Checkpoint 3").

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Restorable point in a conversation or run. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `Checkpoint` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
