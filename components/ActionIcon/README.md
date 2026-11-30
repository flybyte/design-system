Icon-only buttons for compact or repeated actions. Default `variant="default"`, 28px.

- Always set `aria-label` and wrap in a `Tooltip` with the same text.
- `variant="subtle"` for "more" menus and close buttons in headers; `danger-outline` for row deletes; `radius="xl" size={32}` for the account button.
- `ActionIcon.Group` for formatting bars; use `Toolbar` when items toggle.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Visual size can stay; the touch area grows to 44px automatically. Prefer a labelled button when space allows: there is no hover tooltip on touch.

**Covers:** ActionIcon, ActionIcon.Group. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
