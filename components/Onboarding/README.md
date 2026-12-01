A first-run checklist (`SetupChecklist` in `code/workflows.tsx`).

**Use when:** New workspaces and apps with 3–6 setup steps people need before the app is useful.

**Don't use when:** Feature tours (use `Tour`) and steps that must happen in a fixed order (use `MultiStepForm`).

**Behaviour**
- Title, "2 of 5 done" and a progress bar; done steps are checked and struck through.
- The **next step** is highlighted and has the primary button; others can be done in any order.
- People can hide the list; offer it again from the help menu.

**States:** When everything is done the list says so and can be closed.

**Do**
""- Keep steps short; each one starts a task, not a page of text.

**Don't**
""- Don't block the app until the checklist is done.

**Accessibility**
- An ordered list in a named section; each step says done or to do for screen readers; the progress bar is labelled.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** First-run setup checklist: progress, next step, dismiss. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `SetupChecklist` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
