Example: a ticket list — filters as chips, list/board switch, a selectable table with priority and status badges, attention rows for tickets waiting on the user, pagination.

**Layout rules** (list pages: inbox, activity, tickets, logs): toolbar with the search field and filter `Chip`s on the left, the view switch (`SegmentedControl` List/Board) and Filters button on the right. Content is a ListRow list (activity, notifications) or a `Table` (records with comparable columns). Rows that wait on the user get the attention treatment. Pagination at the bottom with "Showing 1–20 of 340".

**Board view**: optional collapsible groups (sprints, releases, teams) with status badge and progress; column wells with kanban cards; cards that need the user get the attention frame.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Use the mobile screen pattern: a MobileList of tickets, tap opens the ticket, filters in a BottomSheet. Use instead: **MobileScreen**.

**Covers:** Service desk. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
