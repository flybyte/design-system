One field built from segments (class `fb-ig` inside `Input.Wrapper`, which carries label, description and error). Segments share the field's border, background, focus ring and error state and are separated by 1px `fb-border` lines.

- **Text addon** (`span.fb-ig-addon`): fixed prefix/suffix such as `https://`, `@`, `.flybyte.io`, `$`, `.00`; `fb-band` background, dimmed text, `data-mono` for machine values.
- **Icon addon**: a 14px icon in an addon (user, clock, star).
- **Select segment**: Mantine `Select` with fixed width (`w={88}` currency, `w={104}` country code, `w={150}` domain) and `allowDeselect={false}`; it gets the `fb-band` background so it reads as part of the addon row.
- **Button segment**: `ActionIcon variant="subtle"` at either end (search, accept/reject); 36px square.
- Inputs inside the group drop their own border; never nest a group in another group.
- Typical recipes: amount + currency, `name @ domain` (free text or list), `https://` + host, country code + phone, value + unit.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: long groups wrap, a text input takes its own row. Use NativeSelect for the currency or country addon.

**Covers:** Input groups: addons, currency, email, URL, phone. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
