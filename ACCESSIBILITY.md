# Accessibility

Flybyte UI targets **WCAG 2.2 level AA** on the web, in the desktop app (Electron) and in the mobile app (Capacitor).

## What is guaranteed

Every component preview, in light and dark, and every showcase page passes an automated **axe-core** scan against WCAG 2.0, 2.1 and 2.2, levels A and AA, at every impact level. **There is no exception list:** any violation fails CI and blocks the deploy (`tests/a11y.spec.ts`). Keyboard behaviour that axe cannot see is covered by `tests/keyboard.spec.ts`.

## Built into the theme (apps get it for free)

- **Contrast:** text tokens reach 4.5:1 on every surface. Each accent's text colour on its fill reaches 4.5:1 (checked by `tests/tokens.spec.ts`). The accent used as text is picked per accent at runtime for 4.5:1. Mantine's secondary-text grey (`gray.6`) and coloured menu items use text-safe values. Calendar days outside the month and disabled fields stay readable.
- **Names:**
  - close buttons are named "Close";
  - pagination controls are named "Page 3", "Next page" and so on;
  - calendar arrows are named "Previous month" and so on;
  - colour sliders are named "Hue", "Alpha" and "Saturation";
  - the eyedropper is named;
  - phone country buttons include the visible code.
- **Menus:** opening with the keyboard focuses the first item, arrow keys move, Escape closes and returns focus. Nothing but menu items sits inside `role="menu"`.
- **Target size (2.5.8):** stacked checkboxes and radios are at least 24px apart. Small icon buttons get a 44px touch area on touch devices.
- **Dragging (2.5.7):** every drag has a click alternative:
  - DataGrid column order and width are also in the column's menu;
  - column width also changes with the arrow keys;
  - bottom sheets also close with the close button.

- **Field boundaries (1.4.11):** input, select and textarea borders use `fb-input-border`, at least 3:1 against every surface inputs sit on (checked by `tests/consistency.spec.ts`).
- **Small buttons:** the smallest text button is 26px high (`compact-sm`); don't use `compact-xs`.
- **User settings:**
  - **Comfortable density** makes buttons 36px and inputs, rows and menu items 40px (`applyDensity`).
  - **More contrast:** when the OS asks for it (`prefers-contrast: more`), dimmed text becomes secondary text and borders reach 3:1.
  - **Forced colours** (Windows high contrast): fields, cards and AI blocks keep a visible border and focused fields an outline.
  - **Reduced motion:** carets, shimmers and pulses stop.
- **Showcase:** every page starts with a "Skip to content" link.

## What you still do in your code

The lint rules in `eslint/` catch the most common of these (`npm run lint`).

- Give every icon-only button an `aria-label`, every field a label, every `Progress`, `Slider` and `RangeSlider` a name, and every custom `Combobox.Options` an `aria-label`.
- Expandable `NavLink`s are `component="button"`. Disabled links get `aria-disabled`.
- Read-only `Rating` uses `role="img"` and an `aria-label`. An interactive one uses `role="radiogroup"`.
- Text over images sits on a scrim (`.fb-scrim`).
- Scroll areas without focusable content get `viewportProps={{ tabIndex: 0, 'aria-label': … }}`.
- Icon-only segmented controls carry hidden text labels (see `SchemeToggle`).

## Checked by people before a release

Automated tests find roughly half of all accessibility problems. Before a release, check:

- the flows with a screen reader: VoiceOver on macOS and iOS, NVDA on Windows, TalkBack on Android;
- keyboard only;
- 400 % zoom and 320 CSS px width (reflow);
- the operating system's text size at its largest;
- reduced motion;
- forced colours (Windows high contrast).
