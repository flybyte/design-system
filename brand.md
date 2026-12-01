# Brand

Flybyte has two marks with different jobs. The **logo mark** (the infinity) is the identity: it says "this is Flybyte". The **mascot** is the personality: it makes a moment friendlier. Apps show the logo mark; the mascot appears only where a moment benefits from character.

<!-- brand:showcase -->

## Logo mark

- **Files:** `assets/flybyte-logo.svg` (wide), `assets/flybyte-icon.svg` (square app icon).
- **In code:** **FlybyteMark** (`size`, `square`, `label`).
- **Use for:** app icon in the workspace rail (40px, links home), sign-in cards (46px), favicon and OS icons, page and documentation headers, about dialogs, email footers.
- **Size:** 16px minimum; clear space at least ¼ of its height.
- **Never:** as an illustration or in empty states.

- Use the square icon (`flybyte-icon.svg` or `FlybyteMark square`) wherever a square slot is expected: rail, favicon, avatars of system messages.
- **Lockup:** mark + "Flybyte" in Inter 700, gap = 0.4 × mark height; the product name ("Wiki", "Mission Control") follows in the dimmed colour at weight 500. Use the lockup where the product must be named (sign-in, documentation, marketing), the mark alone in the app chrome.

## Mascot

- **File:** `assets/flybyte-mascot.svg`.
- **In code:** `<img>` with empty `alt` when decorative.
- **Use for:** first-run and empty states, welcome and onboarding, success moments, 404 and error pages, marketing and social.
- **Size:** 64px minimum.
- **Never:** as an app icon, favicon or in navigation; next to the logo mark as a second logo.

- At most once per screen, together with text that explains the moment.
- Not in dense work screens, tables, toasts or dialogs.

## Both marks

- Don't recolour, outline, rotate, stretch or put text on either mark; both work on light and dark grounds as they are.
- **Brand colours** (`brand-*` tokens, see Tokens) belong to the marks and marketing surfaces, never to product chrome. Product UI uses the accent.

## Accessibility

- A mark that links home is labelled ("Flybyte home"). In a lockup, the mark is hidden (`label=""`) because the text names it.
- Decorative mascots use `alt=""`.
