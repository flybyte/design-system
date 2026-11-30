A notice about the whole page, account or system: maintenance, trial ending, an outage. Sits at the top of the content area, full width, above page headers.

- Tones: info, warning, error, success, using the soft semantic surfaces with a coloured icon; text stays `fb-text`.
- One action at most (a link or a compact button) and an optional dismiss ×. Errors and required actions are not dismissible.
- Use `Alert` for messages about one section or form; use a toast (Notification) for short-lived confirmations.

**Do**
- Say what happens and what the user can do, in one sentence.

**Don't**
- Don't stack more than two banners; combine or prioritise.

**Accessibility**
- Error banners use `role="alert"`, the rest `role="status"`; the dismiss button is labelled "Dismiss".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Banner (page-wide notice). Source: `code/extras.tsx`.
<!-- /generated:platforms -->
