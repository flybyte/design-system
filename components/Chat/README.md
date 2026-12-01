The conversation surface for AI assistants and messaging (`ChatThread` in `code/extras.tsx`). For your own layouts, compose the AI components instead: Message, PromptInput, ReasoningSummary, ToolExecution, ApprovalRequest, AgentPlan, TaskProgress, TerminalOutput, Citation, Artifact, Attachment, Checkpoint, ModelSelector (`code/ai.tsx`). Try it: send a message (Enter), stop a running answer, approve or deny the pending deploy.

- **Messages:** user messages right-aligned in a `fb-surface-2` bubble; assistant messages left-aligned with no bubble, an accent avatar, and full reading width (max 760px).
- **Reasoning:** collapsed behind a "Reasoning" toggle with a chevron; dimmed text with a left rule when open.
- **Tool calls:** one row each, mono tool name, a short detail, and its state: running (spinner), done (ok check), needs approval (hint border and fill, with **Deny** / **Approve and run**), not run.
- **Citations:** numbered chips inline (`[1]`) with the source title in a tooltip, and the sources listed as default badges under the answer.
- **Composer:** auto-growing textarea in a bordered box with the focus ring on the box; attach and model picker on the left; **Send** (filled icon button, disabled while empty) turns into **Stop** while an answer streams. Enter sends, Shift+Enter adds a line; IME composition never sends.
- **Streaming:** text appears progressively with a blinking caret (static under reduced motion); actions (copy, share) appear when the answer is complete.

**Do**
- Ask for approval before any tool call that changes something outside the conversation (deploys, sends, deletes), and say what it will change.
- Keep Stop available for the whole time an answer is running.

**Don't**
- Don't show reasoning expanded by default, or hide tool calls that changed data.
- Don't auto-scroll while the user has scrolled up to read.

**Accessibility**
- The message list is `role="log"` with `aria-live="polite"`; the composer textarea has a label; Send and Stop are labelled buttons.
- Citation markers are links with an accessible name ("Source 1: …"), not bare numbers.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Composer stays above the keyboard and the safe area; Enter inserts a line, the send button sends.

**Covers:** Chat: messages, reasoning, tool calls with approval, citations, composer. Source: `code/extras.tsx`.

**API:** `ChatThread` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
