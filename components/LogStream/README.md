Live output of builds, deploys and services (CI/CD, mission control). Mono lines with number, time (UTC, ms), level and message.

- Follows the newest line while **Follow** is on; scrolling up turns it off and shows **Jump to latest**. **Pause** stops new lines; the footer counts shown and total lines.
- Filter text highlights matches; level filter shows only warnings or errors, with counts. Warning and error lines get the soft warn/err background.
- Keep at most a few thousand lines in the DOM; offer **Download** for the full log.

**Don't**
- Don't announce every new line to screen readers.

**Accessibility**
- `role="log"` with `aria-live="off"` (counts and filters are announced instead); the body is focusable for keyboard scrolling.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: each line wraps and its time, level and source sit above the message. Put filters in a BottomSheet. See **BottomSheet**.

**Covers:** LogStream (live logs). Source: `code/extras.tsx`.
<!-- /generated:platforms -->
