# Foundations

The rules every component follows: how states look, how things move, how surfaces stack, icon sizes, focus and hit areas, right-to-left layouts and wording. Components describe their own details; when a component and this page disagree, this page wins.

## States

One state language across all apps. A state never changes a control's size, and colour is never the only signal.

### System states (what the app is doing)

| State | How it looks | Use |
|---|---|---|
| Disabled | 50–55 % opacity, no hover, `not-allowed` cursor; a reason in a tooltip when it isn't obvious | An action that can't run right now |
| Loading (placeholder) | Skeleton in the shape of the coming content (static, pulse or shimmer) | Content that hasn't arrived yet, regions and pages |
| Processing (in place) | `Loader` inside the control, same width; label may stay | A submitted action: Save, Run, Send |
| Status, muted | Soft semantic surface + icon + text (`fb-*-soft`) | Persistent messages: Alert, Banner, field status |
| Status, solid | Semantic fill + contrasting text | Compact labels and urgent feedback: filled Badge, count Indicator |
| Temporary overlay | Short-lived surface above content that dismisses itself | Toasts, tooltips |
| Empty | `EmptyState`: icon, title, one sentence, at most one action | No data yet, or no results for a filter |

### User states (what the user is doing)

| State | How it looks |
|---|---|
| Hover | `fb-nav-hover` / `fb-row-hover` / `fb-btn-hover` background; text may move from `fb-text-2` to `fb-text` |
| Focus visible | 2px ring in `--fb-focus` (the accent's text shade), offset so it never touches the content; only for keyboard focus |
| Pressed | Hover colour, no movement or scale |
| Selected / active | Accent gradient + 1px accent border (navigation), accent fill (checkbox, switch, radio), or `aria-pressed` toggle style |
| Dragging | 50 % opacity on the source, accent line or slot where it will drop |
| Editing in place | Dashed border on hover, then an input of the same height |

### Agentic states (what an AI agent is doing)

Agents reuse the system states and add these four:

| State | How it looks | Rule |
|---|---|---|
| Working | Spinner + what it is doing ("Searching deploy logs"), elapsed time for long steps, and a **Stop** button | Stop is always available while it works |
| Streaming | Text appears progressively with a caret; actions (copy, share, retry) appear only when finished | Don't auto-scroll while the user has scrolled up |
| Needs approval | Hint border + soft hint surface, what will change, **Deny** / **Approve** | Required before any action outside the conversation: deploys, sends, deletes, payments |
| Done / not run | Ok check, or dimmed × with "Not run" | Every tool call stays visible in the conversation |

## Motion

Motion explains a change; it never decorates.

| Token | Value | Use |
|---|---|---|
| `--fb-motion-fast` | 100 ms | Hover, focus, colour changes |
| `--fb-motion-base` | 150 ms | Chevrons, toggles, small reveals, menus |
| `--fb-motion-slow` | 250 ms | Drawers, modals, panels, sidebar width |
| `--fb-ease-standard` | `cubic-bezier(.2, 0, 0, 1)` | Things that move or resize |
| `--fb-ease-enter` / `--fb-ease-exit` | `cubic-bezier(0, 0, .2, 1)` / `cubic-bezier(.4, 0, 1, 1)` | Things that appear / disappear |

- Tooltips open after 500 ms on hover and immediately on keyboard focus.
- **Reduced motion:** under `prefers-reduced-motion: reduce` every duration token becomes 0 ms; shimmer, pulse and caret animations stop; state still changes, only without movement.
- Nothing moves on its own for more than 5 s unless the user can pause it (log streams, carousels).

## Elevation

Four levels, from page to topmost. Higher levels get a stronger shadow, never a different colour scheme.

| Level | Surfaces | Shadow |
|---|---|---|
| 0 · Page | Page background, sidebars | none |
| 1 · Raised | Cards, panels, table containers, the chat composer | none; 1px `fb-border` |
| 2 · Floating | Menus, popovers, comboboxes, tooltips, toasts | `shadow-lg` |
| 3 · Modal | Modals, drawers, spotlight; the page behind gets the overlay | `shadow-lg` + overlay |

Only one level-2 surface is open at a time; opening another closes the first.

## Iconography

Tabler icons, stroke 1.75 (2 for 12–13px).

| Size | Use |
|---|---|
| 12–13px | Inside compact buttons, chips, table headers (sort, filter, pin) |
| 14px | Inside buttons, inputs, menu items, badges |
| 16px | Navigation items, list rows, standalone in toolbars |
| 18px | Icon-only buttons in page headers, the sidebar's icon rail |
| 24px | Empty states and feature tiles |

- An icon next to a label is decorative (`aria-hidden`); an icon alone needs a label and a tooltip.
- Outline icons by default; a filled icon only to show an "on" state (starred, pinned).

## Focus and hit areas

- Everything interactive is reachable with Tab, in reading order, and shows the focus ring.
- Minimum target size 24 × 24 px (WCAG 2.5.8); 32px or more on touch layouts. Compact icon buttons (20px) get extra hit area through padding.
- Text contrast ≥ 4.5:1 (3:1 for 18px+ or 14px bold); icons, borders that identify a control and focus rings ≥ 3:1.
- Escape closes the topmost overlay and returns focus to what opened it.

## Right-to-left layouts

Flybyte apps can run in Arabic or Hebrew. Wrap the app in Mantine's `DirectionProvider` and set `dir="rtl"` on `<html>`.

- Use logical CSS properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`) in custom CSS, never left/right.
- Mirror direction icons (chevrons, arrows, "back") but not icons of real things (play, clock, logos, checkmarks).
- Numbers, code, IDs, URLs and times stay left-to-right inside RTL text.

## Writing

- Labels say what happens: "Save changes", "Delete project", "Send invite", never "OK" or "Submit".
- Sentence case everywhere, including buttons and headings.
- Errors say what went wrong and how to fix it: "Enter an email address like name@company.com".
- Dates "3 Dec 2026", times 24-hour "22:00", amounts with currency "CHF 1’250.00".
- Empty states: what is missing, when it appears, and the one action that fills it.
