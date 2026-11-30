Small helpers around buttons.

- `CloseButton` in dialog/drawer headers and dismissible items.
- `CopyButton` swaps label and icon to "Copied" with a check for 2 s.
- `FileButton` wraps a normal `Button` with a hidden file input; label ends with `...`.
- `UnstyledButton` for custom clickable surfaces (rows, tiles, cards). Give it the hover fill `fb-row-hover` and a visible focus ring.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** CopyButton must show visible feedback ("Copied"); FileButton opens the native file and camera picker.

**Covers:** CloseButton, CopyButton, FileButton, UnstyledButton. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
