Top bar of every mobile screen (`code/mobile.tsx`). Top-level screens use the **large title** with up to two actions; detail screens show a **back button labelled with the parent** ("‹ Inbox"), the title and one "More" action. Extra content (search field, filter chips) goes in `children`. It pads itself below the status bar (safe area).

**Do**
- Label the back button with the parent screen; it replaces breadcrumbs.
- Keep at most two icon actions; everything else goes in an ActionSheet behind "More".

**Don't**
- Don't put the primary action of a form here as an icon; use a full-width button at the bottom.
- Don't stack two headers (no page header inside the screen).

**Accessibility**
- The title is the page's `h1`. Icon actions have `aria-label`s; the back button is named "Back to Inbox".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** Top bar of a mobile screen: back button, title, up to 2 actions.

**On desktop:** don't use. On desktop use the page header of the AppShell and Breadcrumbs. Use instead: **AppShell**, **Breadcrumbs**.

**Covers:** Mobile top bar: back, title, actions, large title, search. Source: `code/mobile.tsx`.

**API:** `MobileHeader` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
