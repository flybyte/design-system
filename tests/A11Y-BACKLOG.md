# Accessibility backlog

Found by the first automated axe scan (`tests/a11y.spec.ts`, WCAG 2.1 A/AA, critical + serious only). These rules are listed in `KNOWN` so they are reported without failing the build; remove a rule there once it is fixed. Any *new* rule fails CI.

| Rule | What it means | Components |
|---|---|---|
| `color-contrast` | Text below 4.5:1 (3:1 for large text) | AccentOverview, Accents, Calendar, Code, Image, Menu, NavLink, Notification, SplitButton, Tabs, Tour |
| `button-name` | Icon-only buttons without an accessible name | Alert, Calendar, ColorInput, ConfirmDialog, DataGrid, Dialog, Drawer, Modal, Notification, Pagination, TicketsScreen |
| `label` | Form fields without a label | AppShell, AuthCard, DashboardScreen, Menu, Switch, TicketsScreen |
| `aria-input-field-name` | Combobox/listbox inputs without a name | Accents, ColorInput, Combobox, ComboboxMulti, Slider |
| `aria-allowed-attr` | ARIA attributes not allowed on that role | DataGrid, DataGridTree, NavLink, Sidebar |
| `aria-required-children` | Lists/menus missing required child roles | Menu, SplitButton, Tabs |
| `label-content-name-mismatch` | aria-label differs from the visible text | Calendar, NumberInput, Sidebar |
| `aria-prohibited-attr` | aria-label on elements that cannot have one | DashboardScreen, DataGrid, ListRow |
| `aria-progressbar-name` | Progress bars without a name | Accents, Progress |
| `nested-interactive` | Interactive element inside another one | ComboboxMulti |
| `scrollable-region-focusable` | Scrollable areas not reachable by keyboard | ScrollArea |
