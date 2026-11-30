The frame planned for Flybyte Mission Control (other apps may use other layouts; draft, not final): 70px workspace rail (`fb-rail`: logo mark as app icon, workspace tiles with hint counts, dashed add tile, accent indicator), an optional 216px sub-navigation (`fb-subnav`: overline + NavLinks), and the content area with a page header (title, subtitle, theme toggle, account button). Build it with `AppShell navbar={{ width: 286 }}` (or 70 without sub-navigation).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Use the mobile screen pattern: MobileHeader at the top, content, MobileTabBar at the bottom. Use instead: **MobileScreen**, **MobileHeader**, **MobileTabBar**.

**Covers:** AppShell + Flybyte rail and sub-navigation. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
