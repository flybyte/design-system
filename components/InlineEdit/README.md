Edit one value where it is shown (`InlineEdit` in `code/workflows.tsx`).

**Use when:** Detail pages with a few fields people change occasionally (name, description, owner).

**Don't use when:** Several related fields that must change together: use a form or Drawer.

**Behaviour**
- The value with an edit button ("Edit Name"). Editing shows the field with Save and Cancel.
- **Enter** saves (Ctrl/⌘+Enter in multi-line), **Escape** cancels; focus returns to the edit button.
- Validation and server errors appear on the field; the editor stays open.

**States:** An unchanged value closes without saving.

**Do**
""- Validate before saving and say the rule in the error.

**Don't**
""- Don't make the whole text clickable without a visible edit button.

**Accessibility**
- The edit button names the field; the field is labelled; errors are attached to the field.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Edit one value in place: Enter saves, Escape cancels, errors inline. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `InlineEdit` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
