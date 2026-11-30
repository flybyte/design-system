The app's main navigation (class `fb-sidebar`), 260px wide, `fb-sidebar` background, right border. Try the toggle in the content header to collapse it to a 56px icon rail.

- **Top:** workspace switcher (accent logo tile + name + selector icon). **Bottom:** user avatar + name, opens the account menu.
- **Sections** with a 12px label (`fb-label`), optional `+` action on the label row. Items are `NavLink` at 32px: 16px icon, label, neutral count `Badge`. Active = accent gradient as in NavLink.
- **Groups** (Analytics, Documents) are NavLinks with children and a chevron; children indent 22px and have no icon. Open the group that contains the active page.
- **Collapsed** (`data-collapsed`): icons only, 40×36 buttons; section labels become thin dividers; every icon has a `Tooltip` on the right (with count); counts become a small dot; groups open their children as a flyout `Menu` to the right. The toggle sits at the left of the content header (`IconLayoutSidebarLeftCollapse` / `…Expand`) with `aria-expanded`. Width animates 150ms.
- Remember the user's choice (expanded/collapsed) per device.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. No sidebar on phones. Top-level sections go in the MobileTabBar; deeper navigation is a MobileList page with a back button. Use instead: **MobileTabBar**, **MobileList**.

**Covers:** Sidebar · expanded and icons-only. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
