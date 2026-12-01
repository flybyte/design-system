Panel that slides up from the bottom for short tasks: filters, pickers, details, a short form. Replaces Drawer, Popover, Tooltip details and small Modals on phones. Drag the handle down, tap outside or press Escape to close. Put the actions in `footer`: full width, the primary one right.

**Do**
- Keep it short; when content needs more than ~85 % of the screen, open a full-screen page instead.
- Use "Show 12 results" style labels on filter sheets so people know what happens.

**Don't**
- Don't open a sheet from a sheet; replace the content or go to a page.
- Don't use it for destructive confirmations; use a ConfirmDialog.

**Accessibility**
- It is a dialog named by its title, with a close button and focus kept inside while open; focus returns to the trigger.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** Panel that slides up from the bottom for short tasks, filters, details and pickers.

**On desktop:** don't use. On desktop use a Drawer, a Modal or a Popover (see Menu). Use instead: **Drawer**, **Modal**, **Menu**.

**Covers:** Bottom sheet (Drawer from the bottom). Source: `code/mobile.tsx`.

**API:** `BottomSheet` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
