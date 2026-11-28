Icon-only buttons for compact or repeated actions. Default `variant="default"`, 28px.

- Always set `aria-label` and wrap in a `Tooltip` with the same text.
- `variant="subtle"` for "more" menus and close buttons in headers; `danger-outline` for row deletes; `radius="xl" size={32}` for the account button.
- `ActionIcon.Group` for formatting bars; use `Toolbar` when items toggle.

**Covers:** ActionIcon, ActionIcon.Group. Source: `code/examples.tsx`.
