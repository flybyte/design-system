A generated output the user keeps (`Artifact` in `code/ai.tsx`): a file, a patch, a report, a table.

```tsx
<Artifact title="0042_add_invoice_currency.sql" kind="code" version={2} meta="+1 −1 lines"
  copyValue={sql} onOpen={open} onDownload={download}>
  <pre className="fb-tool-pre">{sql}</pre>
</Artifact>
```

- Kind icon, title, kind · version · meta, and actions (Copy, Download, **Open**).
- **Preview:** a few lines or a thumbnail as children. `status="generating"` shows skeleton lines and disables actions; `error` says it failed.

**Do**
- Show the version when an artifact was revised, so people know which one they have.

**Don't**
- Don't put the whole document in the preview; open it in its own view.

**Accessibility**
- A `section` named by its title; icon buttons are labelled with the artifact's name ("Download report.pdf").

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** A generated output (code, document, data, image) with version, preview and actions. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `Artifact` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
