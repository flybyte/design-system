Buttons trigger actions. `variant="default"` (the theme default) is the normal secondary button; `variant="filled"` uses the user's accent and marks the **one preferred action** of a view or dialog.

- Sizes: `compact-sm` (26px) inside cards, rows and tables · `xs` (30px, default) toolbars and page headers · `sm` (36px) dialogs and forms · `md` marketing/empty states only.
- Destructive: `variant="danger-outline"` for list-level Remove/Delete; `variant="danger"` (filled red) only as the confirming action of a destructive dialog, replacing the accent button.
- `light`, `outline`, `subtle`, `transparent` exist for toolbars and low-emphasis actions; avoid more than one emphasis level per group.
- Labels are verbs in sentence case; a trailing `...` means it opens a dialog or menu. Icons via `leftSection` (Tabler 13–14px) or `rightSection` for "continue" arrows.
- Place the filled button last (rightmost) in a group; Cancel/Close is always `default`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** 44px tall automatically. Put the one primary action full width at the bottom of a form or sheet.

**Covers:** Button, Button.Group. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
