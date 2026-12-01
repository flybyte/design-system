One turn in a conversation: `Message` with `MessageText` inside (`code/ai.tsx`). Provider-neutral: pass the text and state your runtime produces.

```tsx
<Message role="assistant" author="Ops agent" time="14:02" status={streaming ? 'streaming' : 'done'}
  actions={<CopyAction value={text} label="Copy answer" />}>
  <MessageText text={text} sources={sources} />
</Message>
```

- **Roles:** `user` is a right-aligned bubble; `assistant` uses the full reading width (max 760px) with an avatar; `system` is a centred, dimmed note (permissions granted, model switched).
- **States:** `streaming` shows a caret and sets `aria-busy`; `error` shows the error and **Retry**; `stopped` notes the answer was cut short. Actions appear only on finished answers.
- **Content:** `MessageText` renders paragraphs, `inline code` and `[n]` citation markers from plain text: no HTML is parsed, so model output can't inject markup. Put tool calls, plans and artifacts inside the assistant message, in the order they happened.

**Do**
- Keep user text exactly as typed; never rewrite it.
- Name the agent in `author` when more than one agent can answer.

**Don't**
- Don't render model output as HTML or Markdown without sanitising it.
- Don't show the copy and feedback actions while an answer is still streaming.

**Accessibility**
- Each turn is an `article` named "Author, time"; streaming turns are `aria-busy` so screen readers wait for the full text.
- Errors use `role="alert"`; Retry is a labelled button.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** One conversation turn: user, assistant or system; streaming, error with Retry, stopped. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `Message`, `MessageText`, `CopyAction` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
