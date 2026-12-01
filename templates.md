## Layouts without an example screen yet

These are planned for **Flybyte Mission Control** (a draft; other Flybyte apps may differ). Each gets an example screen when an app needs it. The app frame itself is **AppShell**; the other layouts are in the guides of their example screens.

- **Card grids** (libraries, files, templates): search left, primary "New …" button right, a 2–3 column `SimpleGrid` of Cards, ending with a dashed add-card.
- **Detail views**: either a page (header with a 40px icon tile, title with a rename pencil, description, status badges, actions; tabs below) or a large Modal (at most 935px) over the list: small icon + mono ID + title, a row of badges and meta, tabs, scrollable body. Empty tabs use `EmptyState`.
- **Forms and dialogs**: fields stacked with 14px gaps, labels above, hints below, an info `Alert` for caveats; footer right-aligned: Cancel · secondary · primary. Destructive confirmations follow **ConfirmDialog**.
