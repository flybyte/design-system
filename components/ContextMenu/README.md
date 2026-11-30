A menu at the pointer for actions on one item (files, rows, canvas objects). Built from Mantine `Menu` with a 1px target placed at the click position.

- Opens on right-click, the Menu key, or Shift+F10 on a focused row; the row stays highlighted while its menu is open.
- Same order and wording as the row's `…` menu. Shortcuts shown right-aligned in dimmed text. Destructive items last, after a divider, in danger colour.
- Closes on Escape, a click outside, or after an action; focus returns to the row.

**Do**
- Offer every context-menu action somewhere visible too (a `…` button or toolbar); right-click is never the only way.

**Don't**
- Don't replace the browser menu on text inputs, links or editable text.

**Accessibility**
- Rows are focusable (`tabIndex=0`) and open the menu from the keyboard; the dropdown is labelled with the item it acts on.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Long-press (or a "More" button) opens an ActionSheet with the same actions. Use instead: **ActionSheet**.

**Covers:** Context menu (right-click). Source: `code/extras.tsx`.
<!-- /generated:platforms -->
