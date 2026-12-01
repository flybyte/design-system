The actions of an item on a phone, opened by a "More" button or a **long-press** on a row (`useLongPress`). Replaces Menu and ContextMenu. Rows are 52px tall with icon and label; the destructive action is red and last; **Cancel** sits below.

**Do**
- Offer the same actions as the desktop menu, in the same order.
- Give the sheet the item's name as title, plus a short description when it helps.

**Don't**
- Don't rely on long-press alone: always also offer a visible "More" button.
- Don't put more than ~6 actions; group the rest on the item's page.

**Accessibility**
- Each action is a button; long-press also triggers from the context-menu key (Shift+F10) and right-click.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** List of actions for an item, opened by a tap or long-press.

**On desktop:** don't use. On desktop use a Menu or ContextMenu. Use instead: **Menu**, **ContextMenu**.

**Covers:** Action sheet (actions for an item). Source: `code/mobile.tsx`.

**API:** `ActionSheet`, `useLongPress` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
