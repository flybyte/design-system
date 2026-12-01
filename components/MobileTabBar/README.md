Bottom navigation of the mobile app: 3–5 top-level sections, icon **and** label always visible, the active section with an accent pill behind the icon, hint badges for items waiting on the user. Replaces the Sidebar and the workspace rail on phones. It pads itself above the home indicator (safe area).

**Do**
- Keep the order stable and the labels short (one word).
- Use the hint badge only for things that wait on the user.

**Don't**
- Don't add a sixth tab or a "More" tab with unrelated items; put rare sections under Account or Settings.
- Don't hide the tab bar on top-level screens; hide it only in full-screen flows (composer, checkout).

**Accessibility**
- A `nav` landmark ("Main"); the active item has `aria-current="page"`; badge counts are read as ", 3 new".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: no · Mobile app: yes.

**On mobile:** Bottom navigation with 3–5 top-level sections.

**On desktop:** don't use. On desktop use the Sidebar or the workspace rail. Use instead: **Sidebar**, **AppShell**.

**Covers:** Bottom navigation (3–5 sections). Source: `code/mobile.tsx`.

**API:** `MobileTabBar` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
