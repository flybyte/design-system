Independent options. 14px boxes (`size="xs"`), checked = accent. Groups stack vertically (or a row of ≤4). `CheckboxCard` for options that need a description. Large option sets (event types, permissions) go in a bordered `fb-input` box with a 2–4 column grid and monospace labels for machine names.

**Third state (indeterminate):** accent box with a dash (`indeterminate`), announced as `aria-checked="mixed"`.
- **Select all:** a parent checkbox is checked when all children are, indeterminate when only some are, unchecked when none are. Clicking it selects all, or clears all when all are selected. Children indent 22px.
- **Opt-in tri-state by clicking:** only checkboxes that represent a three-valued setting get it (`allowIndeterminate` on the Flybyte checkbox, see `FbCheckbox` in `code/examples.tsx`); all others stay two-state. Each click cycles **checked → unchecked → indeterminate → checked**. Always show what the current state means next to it (e.g. "Any", "Inherited from team"), because the dash alone doesn't say it. For more than three values, or when the states need names, use a `SegmentedControl` instead.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** The whole row (label included) is the touch target; prefer CheckboxCard in lists.

**Covers:** Checkbox (incl. indeterminate / tri-state), Checkbox.Group, CheckboxCard. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
