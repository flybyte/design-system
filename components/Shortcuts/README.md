Shortcuts make frequent work fast; they never replace visible controls. Use `ShortcutProvider`, `useShortcuts` and `Keys` from `code/patterns.tsx` (built on Mantine `useHotkeys`).

| Keys | Action |
| --- | --- |
| `mod+k` | command menu / search everywhere (Spotlight) |
| `/` | focus the page's search field |
| `?` | show the keyboard shortcuts |
| `g` then a letter | go to a section (g i → Inbox) |
| `n` | new item on list pages |
| `mod+s` | save the current record |
| `Esc` | close the topmost overlay |

- `mod` is ⌘ on macOS and Ctrl elsewhere; `Keys` renders it right for the platform.
- Single-key shortcuts are ignored while typing in a field.
- Show the shortcut next to the action it triggers (button `rightSection`, menu item `rightSection`) and in the `?` list.

**Do**
- Keep the same keys for the same action in every Flybyte app.

**Don't**
- Don't override browser and OS shortcuts (mod+w, mod+t, mod+r, mod+l).
- Don't make anything reachable only by a shortcut.

**Accessibility**
- Single-character shortcuts only fire when focus is outside text fields (WCAG 2.1.4); the list is a dialog with a table.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Phones have no keyboard shortcuts. Every shortcut action must also be a visible button or menu item.

**Covers:** Keyboard shortcuts: conventions, ? list, keys shown per platform. Source: `code/patterns.tsx`.

**API:** `ShortcutProvider`, `Keys` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
