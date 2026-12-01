Small pieces for "what state is it in" and "when".

- **StatusDot:** 8px dot + label: online (ok), away (warn), busy (err), offline (dimmed), live (err, pulsing; still under reduced motion). On avatars the label moves into the accessible name.
- **Timestamp:** relative time ("4 min ago", "yesterday", then "3 Dec 2026") that updates itself every 30 s, with the exact date and time in a tooltip and a `<time dateTime>` element. Dotted underline marks that more is available.
- **Timer:** elapsed time for running work, `HH:MM:SS` in mono with tabular figures; pause and resume.

**Do**
- Use relative time for recent activity and absolute dates in tables people sort or export.

**Don't**
- Don't rely on dot colour alone; always show or announce the label.

**Accessibility**
- Timestamps are focusable so keyboard users get the tooltip; the timer has `role="timer"` and a spoken label.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Tap a Timestamp to see the exact time (no hover).

**Covers:** StatusDot, Timestamp, Timer. Source: `code/extras.tsx`.

**API:** `StatusDot`, `Timestamp`, `Timer` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
