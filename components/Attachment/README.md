A file, image or link attached to a prompt or message (`Attachment` in `code/ai.tsx`).

```tsx
<Attachment item={{ id: '1', name: 'deploy.log', size: 48_200, progress: 0.4 }} onRemove={remove} />
```

- Kind icon, name (truncated), and size, upload progress ("Uploading 38%") or the error ("Too large: 25 MB maximum").
- Removable while composing; optionally opens on click (`onOpen`).

**Do**
- Say limits in the error (size, type) so people can fix it.

**Don't**
- Don't send while an attachment uploads; `PromptInput` disables Send.

**Accessibility**
- Each attachment is a group named with its name and state; remove buttons say which file they remove.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** File, image or link attached to a prompt: upload progress, errors, remove. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `Attachment` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
