Tabs under a page, panel or dialog header. Default variant: no indicator bar; active tab semibold `fb-text`, inactive `fb-text-2`, 1px baseline. Counts go in a small neutral `Badge`; a tab that needs the user's input gets a 6px `fb-hint` dot. `pills` for in-card switches, `outline` for document-style editors.

- **Icons:** `leftSection` with a 14px icon; dimmed on inactive tabs, `fb-text` on the active one. Use icons on all tabs of a list or on none.
- **Disabled:** `disabled` on `Tabs.Tab`: dimmed at 55% opacity, not focusable or clickable. Explain why in a `Tooltip` if it isn't obvious.
- **Closeable:** for editor/document tabs (usually `outline`, class `fb-tabs-closeable`). The × is a `CloseButton component="span" size="xs"` in `rightSection` (a tab is already a button), shown on hover, focus and on the active tab. Delete/Backspace on a focused tab closes it; closing the active tab activates its right neighbour (or the left one at the end). An optional subtle `+` ActionIcon after the last tab opens a new one.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: the tab list scrolls sideways instead of wrapping; closeable tabs lose their close and + buttons. Keep it to ~4 tabs.

**Covers:** Tabs: icons, disabled, closeable. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
