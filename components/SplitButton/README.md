Primary action plus a dropdown of related alternatives, joined into one control (class `fb-split`: `Button` + `Menu` whose target is a narrow `Button` with a chevron). The left part runs the default action; the chevron opens the menu. Filled split: the chevron is a slightly lighter shade of the accent behind a 1px gap, lighter again on hover and while open. Menu: `position="bottom-end"` (right edges aligned), `transitionProps={{ transition: 'pop-top-right' }}`.

- Filled split = the view's primary action (e.g. Send ▾ → Schedule send, Send as draft). Default split for secondary ones (Export ▾ → CSV, JSON, PDF).
- Menu items are alternatives of the same action, never unrelated actions. Destructive alternatives go last, after a divider, in danger colour.
- Chevron button: `aria-label="More options"`. Place split buttons where the menu has room to open leftwards (usually the right end of a toolbar or footer).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: the arrow’s menu opens as a bottom sheet (full width, 48px rows). Keep the main action as the button. See **ActionSheet**.

**Covers:** Split button. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
