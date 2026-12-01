Tell people how fresh the data is and when live updates stop (`StaleIndicator`, `ReconnectBanner` in `code/workflows.tsx`).

**Use when:** Dashboards, monitoring and any screen with live or cached data.

**Don't use when:** Static content.

**Behaviour**
- `StaleIndicator`: "Updated 3 min ago" with Refresh; past `staleAfter` it turns into a warning ("Data may be out of date").
- `ReconnectBanner`: **Connection lost. Reconnecting in 8 s** (with Retry now), **offline** (showing old data), **Connected again** (then hide it).

**States:** While reconnecting, keep the last data on screen; never blank it.

**Do**
""- Pause live updates visibly; say they are back.

**Don't**
""- Don't show a spinner instead of data that is only a bit old.

**Accessibility**
- Connection changes are a polite status; the refresh button is labelled "Refresh data".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Data age and refresh; connection lost, reconnecting, restored. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `StaleIndicator`, `ReconnectBanner` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
