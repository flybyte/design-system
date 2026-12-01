The composer for prompts and messages (`PromptInput` in `code/ai.tsx`). Controlled: you own the text, attachments and busy state.

```tsx
<PromptInput value={draft} onChange={setDraft} onSubmit={send} onStop={stop} busy={running}
  attachments={files} onRemoveAttachment={remove} onAttach={pickFiles}
  toolbar={<ModelSelector models={models} value={model} onChange={setModel} />} />
```

- **Keys:** Enter sends, Shift+Enter adds a line, and IME composition (Japanese, Chinese input) never sends.
- **Send ↔ Stop:** while `busy`, Send becomes **Stop**. Send is disabled while the text is empty or an attachment is still uploading (the tooltip says why).
- **Attachments** sit above the text as `Attachment` chips; the toolbar slot holds attach, a model picker or other options.

**Do**
- Keep Stop available for the whole time an answer runs.
- Keep the draft when sending fails, so nothing typed is lost.

**Don't**
- Don't clear the draft before the message was accepted.
- Don't put more than two or three controls in the toolbar; move options into a menu.

**Accessibility**
- The text field is labelled (`label`, default "Message"); Send and Stop are labelled buttons.
- Attachments are a list; each remove button names the file ("Remove deploy.log").

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Stays above the keyboard and the safe area; Enter inserts a line, the send button sends.

**Covers:** Composer: auto-growing text, attachments, toolbar slot, Send ↔ Stop. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `PromptInput` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
