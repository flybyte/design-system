Key/value details for a record: side panels, detail pages, drawers (`MetadataList` in `code/extras.tsx`, a `<dl>`).

- **Columns** layout (label 120px, value) for panels wider than ~360px; **stacked** layout for narrow sidebars.
- Labels 13px `fb-dimmed`; values `fb-text`; IDs, hashes and paths in mono with a copy button that confirms "Copied".
- Values can be any small component: badges, avatars, timestamps, links. Rows divided by `fb-divider`.

**Don't**
- Don't use it for editable forms (use fields) or for more than ~12 rows (use sections or tabs).

**Accessibility**
- Semantic `<dl>`/`<dt>`/`<dd>`; copy buttons are labelled "Copy {label}".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Use the stacked layout.

**Covers:** MetadataList (key/value details). Source: `code/extras.tsx`.

**API:** `MetadataList` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
