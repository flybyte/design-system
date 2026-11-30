Every Flybyte app uses the same frame: 70px workspace rail (`fb-rail`: logo mark as app icon, workspace tiles with hint counts, dashed add tile, accent indicator), an optional 216px sub-navigation (`fb-subnav`: overline + NavLinks), and the content area with a page header (title, subtitle, theme toggle, account button). Build it with `AppShell navbar={{ width: 286 }}` (or 70 without sub-navigation).

**Covers:** AppShell + Flybyte rail and sub-navigation. Source: `code/examples.tsx`.
