Browse a list and work on one item without losing your place: tickets, messages, documents, runs. Use `MasterDetail` from `code/patterns.tsx`.

- **Desktop and web:** list left (34 %, kept between 280 and 520px), detail right, divider resizable by dragging, with the arrow keys, or reset by double-click. The selected row is marked and `aria-current`.
- **Phone:** the list fills the screen; choosing an item opens the detail with a Back button labelled with the list.
- Keep the selection in the URL (`?id=SUP-1042`) so a detail can be shared and the browser's Back works. With nothing selected, the detail says what to do ("Select a ticket to see its details.").

**Do**
- Keep list rows short (ID, title, status); the detail holds everything else.
- Keep the list's scroll position and filters when the selection changes.

**Don't**
- Don't open the detail in a modal when people move between items often: use this split.
- Don't nest a second split inside the detail.

**Accessibility**
- The list is a `nav` landmark named after the list; the detail is a named `section`. The divider is a keyboard-operable separator.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: the detail replaces the list and Back returns (Android back button too).

**Covers:** List and detail: resizable split, list → detail on phones. Source: `code/patterns.tsx`.

**API:** `MasterDetail` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
