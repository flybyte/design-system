The frame planned for Flybyte Mission Control (other apps may use other layouts; draft, not final): 70px workspace rail (`fb-rail`: logo mark as app icon, workspace tiles with hint counts, dashed add tile, accent indicator), an optional 216px sub-navigation (`fb-subnav`: overline + NavLinks), and the content area with a page header (title, subtitle, theme toggle, account button). Build it with `AppShell navbar={{ width: 286 }}` (or 70 without sub-navigation).

<!-- mockup:app-shell -->

**Layout rules**

- **Workspace rail** (`fb-rail`, `fb-sidebar`): logo mark (home), divider, one 40px tile per workspace, project or organisation (two-letter monogram, tooltip with the full name, `fbHint` count when something waits on the user), dashed add tile. Current tile: `fb-tile-active` + 3px accent bar.
- **Sub-navigation** (`fb-subnav`): overline naming the area, `NavLink`s with icons and counts. Optional; apps with one level of navigation skip it.
- **Page header**: `Title order={1}` + one-line dimmed subtitle; right side: page actions (one filled at most), theme toggle, account `Menu` on a round `ActionIcon`.
- Mantine: `AppShell` with `navbar={{ width: 286, breakpoint: 'sm' }}` holding rail + sub-navigation; `Burger` on narrow screens.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Use the mobile screen pattern: MobileHeader at the top, content, MobileTabBar at the bottom. Use instead: **MobileScreen**, **MobileHeader**, **MobileTabBar**.

**Covers:** AppShell + Flybyte rail and sub-navigation. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
