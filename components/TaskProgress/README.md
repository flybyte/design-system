A long-running agent task (`TaskProgress` in `code/ai.tsx`): what it is doing now, how far it is, how long it has run, Cancel / Retry.

```tsx
<TaskProgress title="Upgrade dependencies in 14 repositories" state="running" progress={0.43}
  activity="Running tests (6 of 14)" startedAt={start} onCancel={cancel} onOpen={openLog} />
```

- **Progress:** pass `progress` (0–1) when the total is known; leave it out for an indeterminate (striped) bar.
- **Activity** is one line about the current step, announced politely; on error it holds the reason.
- **Actions:** Cancel while running, Retry after an error or cancel, Details to open the log.

**Do**
- Use it for work that takes longer than a few seconds and keep it visible until the user has seen the result.
- Say what finished in the activity line ("12 secrets rotated, 0 failed").

**Don't**
- Don't show a percentage you can't compute; use the indeterminate bar.
- Don't remove a failed task automatically.

**Accessibility**
- The bar is labelled with the task and percentage; the activity line is `aria-live="polite"`; the elapsed time is a `timer`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Long-running agent task: progress, current activity, elapsed time, Cancel / Retry. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `TaskProgress` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
