Text fields: label above (13.5/500), optional description below the label or under the field (11.5 dimmed), 36px tall (`size="sm"`), `fb-input` background, 1px `fb-border`; focus adds `fb-focus` border and 1px ring; errors turn the border and message `fb-err`.

- Placeholders show an example, never the label.
- Required fields use `withAsterisk`.
- Search fields: `leftSection` search icon (14px), optional `⌘K` `Kbd` in `rightSection`.
- Machine values (paths, keys, URLs) use `ff="monospace"`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Font size is 16px on mobile so iOS does not zoom. Set `inputMode`, `autoComplete` and `enterKeyHint`.

**Covers:** TextInput, Textarea, PasswordInput, Input. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
