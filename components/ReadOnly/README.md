Show a record people may not change (`ReadOnlyBanner` in `code/workflows.tsx`).

**Use when:** Records owned by another team, archived records, locked periods, missing permissions.

**Don't use when:** A single control people can't use: use `PermissionHint` on that control.

**Behaviour**
- A banner says **Read only** and why, with **Request edit access** when that is possible ("Request sent" afterwards).
- Fields are `readOnly`, not disabled: readable at full contrast, selectable and copyable, reachable with the keyboard.

**States:** Read-only fields use the surface background so they look different from editable ones.

**Do**
""- Say who can change it ("Platform team manages this service").

**Don't**
""- Don't use disabled fields for read-only data: disabled text is hard to read and can't be copied.

**Accessibility**
- The banner is a note named "Read only"; fields keep their labels and are announced as read-only.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Read-only record: why, how to get edit access; readable, copyable fields. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `ReadOnlyBanner` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
