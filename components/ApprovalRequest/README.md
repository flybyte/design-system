A decision the agent may not take alone (`ApprovalRequest` in `code/ai.tsx`): what it wants to do, what that changes, Approve / Deny.

```tsx
<ApprovalRequest title="Deploy billing-service 2.19.0 to production" risk="high" approveLabel="Approve and deploy"
  impact={[{ label: 'Environment', value: 'production' }]} decision={decision}
  onApprove={approve} onDeny={deny} />
```

- **Risk:** `low` and `medium` use the hint colour; `high` uses the error colour, a "High-impact action" label and a red (danger) approve button.
- **Impact:** label/value pairs of what changes (environment, recipients, amount, rollback).
- **After the decision** the buttons are replaced by the outcome ("Approved. The agent continues." / "Denied. Nothing was changed.").

**Do**
- Ask for approval before every action with side effects outside the conversation: deploys, sends, deletes, payments, access changes.
- Say the action in the button ("Approve and deploy"), not just "OK".

**Don't**
- Don't pre-select Approve or approve on Enter from the composer.
- Don't ask for approval of read-only actions: it trains people to approve without reading.

**Accessibility**
- The request is a `section` named by its title; the outcome is announced with `role="status"`.
- Deny comes first in the tab order; Approve is the last control.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Human approval before an action with side effects: what, impact, risk, Approve / Deny. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `ApprovalRequest` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
