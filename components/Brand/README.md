Flybyte has two marks with different jobs. The **logo mark** (the infinity) is the identity: it says "this is Flybyte". The **mascot** is the personality: it makes a moment friendlier. Apps show the logo mark; the mascot appears only where a moment benefits from character.

| | Logo mark | Mascot |
| --- | --- | --- |
| File | `flybyte-logo.svg` (wide), `flybyte-icon.svg` (square) | `flybyte-mascot.svg` |
| In code | `FlybyteMark` (`size`, `square`, `label`) | `<img>` with empty `alt` when decorative |
| Use for | app icon in the workspace rail (40px, links home), sign-in cards (46px), favicon and OS icons, page and documentation headers, about dialogs, email footers | first-run and empty states, welcome and onboarding, success moments, 404 and error pages, marketing and social |
| Size | 16px minimum; clear space ≥ ¼ of its height | 64px minimum |
| Never | as an illustration or in empty states | as an app icon, favicon or in navigation; next to the logo mark as a second logo |

**Lockup:** mark + "Flybyte" in Inter 700, gap = 0.4 × mark height; the product name ("Wiki", "Mission Control") follows in the dimmed colour at weight 500. Use the lockup where the product must be named (sign-in, documentation, marketing), the mark alone in the app chrome.

**Do**
- Use the square icon (`flybyte-icon.svg` or `FlybyteMark square`) wherever a square slot is expected: rail, favicon, avatars of system messages.
- Use the mascot at most once per screen, together with text that explains the moment.

**Don't**
- Don't recolour, outline, rotate, stretch or put text on either mark; both work on light and dark grounds as they are.
- Don't use the mascot in dense work screens, tables, toasts or dialogs.

**Accessibility**
- A mark that links home is labelled ("Flybyte home"). In a lockup, the mark is hidden (`label=""`) because the text names it. Decorative mascots use `alt=""`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Logo mark, app icon, lockup, mascot. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
