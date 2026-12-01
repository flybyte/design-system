The steps an agent intends to take (`AgentPlan` in `code/ai.tsx`), with the current step marked and "3 of 6 done".

```tsx
<AgentPlan steps={[{ id: '1', label: 'Read the failed CI run', state: 'done' }, …]}
  onApprove={runPlan} onEdit={editPlan} />
```

- **Steps** have the run states `pending`, `running`, `done`, `error`, `cancelled`, `skipped`, and an optional one-line `detail` (result or reason).
- **Before anything runs**, `onApprove` and `onEdit` show **Edit plan** / **Run plan**, so the user can check a plan first.

**Do**
- Keep steps short and in the user's words; put results in `detail`.
- Update the plan when the agent changes course (mark steps skipped, add new ones).

**Don't**
- Don't list internal tool names as steps; that belongs in `ToolExecution`.

**Accessibility**
- An ordered list; the running step is `aria-current="step"` and every step's state is in its text for screen readers.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Steps an agent will take, current step, results; approve a plan before it runs. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `AgentPlan` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
