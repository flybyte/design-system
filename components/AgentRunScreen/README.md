Template: one agent run in a mission-control view, built only from the AI components (`code/ai.tsx`).

- **Header:** run title, agent and who started it, elapsed time, status badge, **Stop run**.
- **Left:** `AgentPlan` (current step marked) and the run's outputs (`Artifact`).
- **Timeline:** `Message` turns with `ReasoningSummary`, `ToolExecution`, `TerminalOutput`, `Checkpoint` and an `ApprovalRequest`; after approval a `TaskProgress` follows the deploy.
- **Bottom:** `PromptInput` with a `ModelSelector`, to steer the agent.

**Do**
- Keep the pending approval visible in the timeline and in the header status.
- Keep Stop run available while anything runs.

**Don't**
- Don't hide the plan behind a tab on desktop: people check it while reading the timeline.

**Accessibility**
- Landmarks: header, the overview `aside` and the timeline `main`; the page has one `h1` (the run title).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** The plan and outputs move above the timeline; the composer stays at the bottom.

**Covers:** Template: one agent run (plan, timeline, approval, outputs, composer). Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.
<!-- /generated:platforms -->
