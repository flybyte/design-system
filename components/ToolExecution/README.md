One tool call made by an agent (`ToolExecution` in `code/ai.tsx`). The header says what ran and how it went; input and output open on demand.

```tsx
<ToolExecution name="ci.get_run" title="Read CI run #4812" state="done" durationMs={820}
  input={{ run: 4812 }} output={result} />
```

- **States:** `pending`, `running` (spinner), `done` (check), `error` (red border, error text), `approval` (hint border, "Waiting for approval"), `denied` ("Not run"), `cancelled`, `skipped`.
- **Details:** input and output as formatted JSON (or text), each scrollable; the output has a copy button. Calls without details are not expandable.
- Show a human `title` ("Deploy billing-service to production") with the tool `name` in mono next to it.

**Do**
- Show every tool call that read or changed data, in order, inside the assistant message.
- Pair a call in `approval` with an `ApprovalRequest` that says what will change.

**Don't**
- Don't hide failed calls; show the error and what the agent did next.
- Don't show secrets in input or output: redact tokens and passwords before rendering.

**Accessibility**
- The header is a button with `aria-expanded`; the state is text, not only an icon or colour.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** One tool call: state, duration, input and output on demand. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `ToolExecution`, `StateIcon` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
