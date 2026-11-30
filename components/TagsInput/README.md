Free-form values as removable tokens: labels, recipients, keywords. Mantine `TagsInput`.

- Enter or a separator (`,` `;` space, set with `splitChars`) turns text into a token; pasted lists split too. Suggestions from `data` appear while typing.
- Limits: `maxTags`; duplicates are rejected. Invalid tokens are named in the field's error ("Not an email address: …").
- `clearable` for long lists; disabled tokens can't be removed.

**Do**
- Validate each token and keep invalid ones visible so they can be fixed.

**Don't**
- Don't use it for a fixed list of options; use `MultiSelect` or the multi-select combobox.

**Accessibility**
- The field has a label; each token's remove button is reachable; Backspace removes the last token.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** TagsInput (tokens). Source: `code/extras.tsx`.
<!-- /generated:platforms -->
