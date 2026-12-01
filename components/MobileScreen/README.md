The mobile screen pattern assembled: `MobileLayout` with a `MobileHeader` (large title, filter with active count, new), filter chips, a `MobileList` grouped by "Needs you" and "Today", and the `MobileTabBar`. Tapping a row opens the detail page (back button, details, Approve / Deny in the footer); long-press or "More" opens the `ActionSheet`; the filter button opens a `BottomSheet`. Try it in both phones.

**Do**
- Keep one primary action per screen, full width at the bottom.
- Reach every action with one thumb: primary actions low, navigation at the bottom.

**Don't**
- Don't port desktop pages 1:1; rebuild them from these parts (see `mobile.md`).

**Accessibility**
- Each phone is a labelled group; the list, header and tab bar keep their landmarks and names.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** Template: header, content, tab bar, with list → detail, filter sheet and action sheet.

**On desktop:** don't use. On desktop use the AppShell layout. Use instead: **AppShell**, **TicketsScreen**.

**Covers:** Template: Mission Control on a phone. Source: `code/mobile.tsx`.

**API:** `MobileLayout`, `PhoneFrame` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
