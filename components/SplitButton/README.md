Primary action plus a dropdown of related alternatives, joined into one control (class `fb-split`: `Button` + `Menu` whose target is a narrow `Button` with a chevron). The left part runs the default action; the chevron opens the menu.

- Filled split = the view's primary action (e.g. Send ▾ → Schedule send, Send as draft). Default split for secondary ones (Export ▾ → CSV, JSON, PDF).
- Menu items are alternatives of the same action, never unrelated actions. Destructive alternatives go last, after a divider, in danger colour.
- Chevron button: `aria-label="More options"`; the menu uses `position="bottom-end"`.

**Covers:** Split button. Source: `code/examples.tsx`.
