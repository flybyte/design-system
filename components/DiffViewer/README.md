Changes between two versions of text or code: reviews, config history, migration previews.

- Header: file path in mono, `+n` (ok) and `−n` (err) counts, and a **Unified / Side by side** switch.
- Unified: old and new line numbers, a +/− sign column, added lines on `fb-ok-soft`, removed on `fb-err-soft`. Side by side: removed left, added right, hatched filler where a side has no line.
- Mono 12.5px on `fb-code-bg`; long lines wrap.

**Accessibility**
- The +/− signs carry the meaning (not colour alone) and are labelled "added" / "removed".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: unified view only; side by side is desktop only.

**Covers:** DiffViewer (unified and side by side). Source: `code/extras.tsx`.
<!-- /generated:platforms -->
