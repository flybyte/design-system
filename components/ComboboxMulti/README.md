Multi-select variant of the Flybyte combobox. Trigger is an input-styled field (`InputBase component="div" pointer` + chevron) so it can grow; same search row as the single combobox; options carry a 14px checkbox instead of the check column, and choosing an option toggles it without closing the dropdown. Footer shows the count and a Clear link.

- **Badges** — selected values as `default` badges with a remove ×; the trigger grows in height. Use when there are few values (≤5) or users remove them often.
- **Comma-separated** — `Owner, Admin, Editor` on one truncated line. Use in dense rows, tables and filters.
- For plain form fields `MultiSelect` (pills) does the same with less code.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: the options open as a bottom sheet; chosen values stay as chips in the field. See **BottomSheet**, **MobileList**.

**Covers:** Combobox · multiple selection. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
