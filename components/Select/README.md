Themed dropdowns (never the browser's own except `NativeSelect` on mobile forms). Dropdown on `fb-body` with `shadow="lg"`; options 28px; hover `fb-row-hover`; selected = `fb-badge` fill, semibold, leading check.

- More than 7 options: `searchable` + `nothingFoundMessage`. Empty value placeholder uses em dashes: "— choose —".
- `MultiSelect`/`TagsInput` render values as pills; `clearable` when the field is optional.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: the options open as a bottom sheet. For up to ~10 options in forms, NativeSelect (the system picker) is even better. See **BottomSheet**, **MobileList**.

**Covers:** Select, MultiSelect, Autocomplete, TagsInput, NativeSelect. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
