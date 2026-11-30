Themed dropdowns (never the browser's own except `NativeSelect` on mobile forms). Dropdown on `fb-body` with `shadow="lg"`; options 28px; hover `fb-row-hover`; selected = `fb-badge` fill, semibold, leading check.

- More than 7 options: `searchable` + `nothingFoundMessage`. Empty value placeholder uses em dashes: "— choose —".
- `MultiSelect`/`TagsInput` render values as pills; `clearable` when the field is optional.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Up to ~10 options: NativeSelect (native picker). Long or searchable lists: a BottomSheet with a search field and a MobileList. See **BottomSheet**, **MobileList**.

**Covers:** Select, MultiSelect, Autocomplete, TagsInput, NativeSelect. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
