A toggle button switches a mode on/off and stays pressed (`aria-pressed`). Use Mantine `Toggle` (theme sets `autoWidth`, height 30px). Off = default button; on = light accent tint with an accent border (`--fb-primary`) and accent icon (`--fb-primary-text`, readable shade). Label stays the same in both states.

- Use for modes that apply immediately (Auto-save, Live preview, Autopilot). For form values use `Switch`/`Checkbox`; for one-of-n views use `SegmentedControl`.
- Icon-only toggles need `aria-label` and a `Tooltip`.
- Several related toggles: wrap in `Group gap={6}`; exclusive or formatting toggles go in a `Toolbar.ToggleGroup`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Toggle button, toggle group. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
