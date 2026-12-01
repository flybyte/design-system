Numbered source markers in text and the list of sources (`Citation` and `SourceList` in `code/ai.tsx`).

```tsx
<MessageText text="Production is still on the previous version [2]." sources={sources} />
<SourceList sources={sources} />
```

- **Markers** are small mono numbers; the tooltip and accessible name give the source title. `MessageText` turns `[n]` into a marker when source `n` exists.
- **SourceList** shows each source with its number, kind icon (web, document, code, data), title and origin or snippet.

**Do**
- Cite every factual claim that came from a tool or document.
- Use the same numbers in the text and in the list.

**Don't**
- Don't cite a source the model did not actually read.

**Accessibility**
- Each marker is a link named "Source 2: Deploy log · billing-service", not a bare number. The list is an ordered list in a named section.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Numbered inline source markers and the list of sources. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `Citation`, `SourceList` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
