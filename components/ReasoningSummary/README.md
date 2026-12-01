A short, user-facing summary of what the model considered (`ReasoningSummary` in `code/ai.tsx`). Collapsed by default.

```tsx
<ReasoningSummary thinking={!done} durationMs={elapsed} summary={summary} />
```

- While `thinking`: "Thinking…" with a soft shimmer (static under reduced motion). Afterwards: "Thought for 12 s".
- The toggle opens the summary below it, dimmed, with a left rule.

**Do**
- Show a summary written for people, not the raw chain of thought.
- Keep it collapsed by default: the answer matters more.

**Don't**
- Don't show reasoning expanded by default or in place of the answer.

**Accessibility**
- The toggle is a button with `aria-expanded` and `aria-controls`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** “Thought for 12 s”: collapsed summary of the model’s reasoning; “Thinking…” while running. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `ReasoningSummary` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
