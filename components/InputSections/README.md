Things *inside* a single input via `leftSection` / `rightSection` (no extra border):

- Leading 14px icon for the field's kind (search, card, lock, mail).
- `Kbd` shortcut hint on search fields (`rightSectionWidth={48}`).
- `Loader size={14}` on the right while a value is being processed (field `readOnly`).
- Clear button: `CloseButton size="sm"` on the right, only while the field has a value.
- Units inside the field: add class `fb-sections-divided` to separate `$` / `.00` sections with a 1px divider.
- A trailing `ActionIcon size="sm" variant="subtle"` for an inline action (send, copy).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: keyboard hints (`Kbd`) are hidden: there are no shortcuts on phones.

**Covers:** Input sections: icons, Kbd, loader, clear, units. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
