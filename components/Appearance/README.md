How users choose the colour scheme (Light, Dark, Automatic) and the accent in a Flybyte app. Same controls in three placements; source in `code/appearance.tsx`.

1. **Page header, top right** (`AppearanceButton`): a default button with the accent dot opens a popover with `AppearancePanel` — like the accent picker of this showcase. Use it in apps where people switch often (dashboards, Mission Control).
2. **Account menu** (`AccountMenu`): the avatar menu has an **Appearance** submenu with the theme as radio items and the accent swatches. Use it when the header should stay quiet; this is the default placement.
3. **Mobile** (`AppearanceSheet`): a Settings row ("Appearance · Automatic ●") opens the panel in a BottomSheet.

Wiring: `scheme` → `useMantineColorScheme().setColorScheme(scheme)`; `accent` → state you pass to `useFlybyteTheme(accent)` (see `theming.md`). Persist both per user. Swatches show 1–9; **Darker colours** switches to the deep variants 11–19 of the same hue.

**Do**
- Offer **Automatic** and make it the default; it follows the operating system.
- Use one placement per app; a settings page may repeat the panel.

**Don't**
- Don't put a bare sun/moon toggle in apps: it hides "Automatic" and the accent.
- Don't let users pick arbitrary colours here; custom brand colours belong in workspace settings (`ColorInput`).

**Accessibility**
- Swatches are buttons with `aria-pressed` and names like "5. Cyan"; the theme control is a labelled `SegmentedControl` or `Menu.RadioGroup`.
- The header button's name includes the current theme and accent ("Appearance: Automatic, accent 5 · Cyan").

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Use the third placement: a Settings row that opens the panel in a BottomSheet (AppearanceSheet). The header popover opens as a bottom sheet automatically. See **BottomSheet**.

**Covers:** Theme and accent switcher: header popover, account submenu, mobile sheet. Source: `code/appearance.tsx`.

**API:** `AppearanceButton`, `AccountMenu`, `AppearancePanel`, `AppearanceSheet`, `SchemeControl`, `SchemeToggle`, `AccentSwatches`, `DensityControl` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
