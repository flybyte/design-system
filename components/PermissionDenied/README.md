What people may not do should never look broken. Use `AccessDenied` and `PermissionHint` from `code/patterns.tsx`.

- **A page or area the user can't open (403):** say what it is, who manages access, and offer **Request access**; after requesting, show that the request was sent. Never a blank page or a raw "403 Forbidden".
- **A control the user can see but not use:** show it disabled and say why ("Only workspace admins can delete projects."). The reason is a tooltip on desktop and the control's description for screen readers.
- **Hide** controls the user can never use (a viewer never sees "Billing settings"); **show them disabled** when knowing they exist helps (the user may get the role).

**Do**
- Name the role or person who decides.
- Check permissions on the server too; the UI only explains.

**Don't**
- Don't let people fill a form and then fail with "permission denied" on Save.

**Accessibility**
- Disabled controls get `aria-disabled` and stay findable: the wrapper is focusable and carries the reason as its description.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: no tooltips on phones, so the reason is shown as text under the disabled control.

**Covers:** Access denied (403) and controls that say why they are disabled. Source: `code/patterns.tsx`.

**API:** `AccessDenied`, `PermissionHint` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
