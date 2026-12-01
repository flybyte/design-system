Run a batch job and handle its result (`TaskProgress` from `code/ai.tsx`, `PartialFailure` in `code/workflows.tsx`).

**Use when:** Restarts, migrations, bulk updates, report generation: anything that processes many items.

**Don't use when:** Instant actions: use a button with a loading state.

**Behaviour**
- **Running:** `TaskProgress` with progress, the current item and Cancel. Cancelling asks first and says what stays done.
- **Partial failure:** `PartialFailure` says "8 of 10 restarted, 2 failed", lists each failure with its reason, and offers **Retry 2 failed**.
- **Done:** a short success with the count.

**States:** Errors name the item and the reason; retrying only repeats the failed items.

**Do**
""- Keep the job visible until people have seen the result.

**Don't**
""- Don't report a batch as failed when most items worked; say what worked.

**Accessibility**
- The failure summary is an alert; the list is a disclosure with `aria-expanded`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Run a batch job: progress, cancel with confirmation, partial failure, retry failed. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `PartialFailure` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
