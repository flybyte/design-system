When something fails, say **what failed**, **what the user can do**, and offer **Try again**; put the technical details one click away so support gets the request ID. Use `ErrorState` from `code/patterns.tsx`.

- **In place:** show the error inside the area that failed (a card, a table, the page); the rest of the screen keeps working. While retrying, the button shows a loader.
- **In the background** (saving, syncing): a toast with Retry that stays until handled; keep the user's input.
- Titles name the thing ("Revenue couldn't be loaded"), descriptions say what to do next. No raw error messages, no blame ("You did something wrong").

**Do**
- Retry automatically once for network errors before showing this.
- Include method, endpoint, status and request ID in the details.

**Don't**
- Don't replace the whole page with an error when one card failed.
- Don't show a toast for errors the user must act on in a form: put them next to the field.

**Accessibility**
- The error state has `role="alert"`, so screen readers announce it; Details is a disclosure button with `aria-expanded`.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Error state with Retry and details; failed background save. Source: `code/patterns.tsx`.

**API:** `ErrorState` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
