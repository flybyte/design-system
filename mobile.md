# Mobile and platforms

Flybyte apps ship on three platforms from the same React + Mantine code: the **web** (browser), the **desktop app** (Electron) and the **mobile app** (Capacitor on iOS and Android). Flybyte UI is one design system for all three: the same tokens, colours, type, icons and writing, plus a **platform layer** that adapts sizes and a set of **mobile components** that replace desktop patterns on phones.

Every component page lists its platforms (`yes`, `adapt`, `no`) and, where a component does not fit a phone, what to use instead. `components.json` carries the same data for agents (`platforms`).

## 1. Set the platform

Call `applyPlatform()` from `code/platform.ts` once, before rendering. It sets `data-platform` on `<html>` (`web`, `desktop` or `mobile`, detected from Capacitor and Electron) and `data-pointer="coarse"` on touch-first devices. `flybyte.css` uses both.

```tsx
import { applyPlatform, useMobileLayout } from './flybyte/platform';
applyPlatform();

function App() {
  const mobile = useMobileLayout(); // phone layout below 768px (browser or Capacitor); tablets get the desktop layout
  return mobile ? <MobileApp /> : <DesktopApp />;
}
```

- **Capacitor:** `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`; let the web view draw under the status bar (`StatusBar.setOverlaysWebView({ overlay: true })`) — the mobile components pad themselves with the safe areas. Use the Keyboard plugin's native resize, `@capacitor/haptics` for light feedback on confirmations, and handle the Android back button (`App.addListener('backButton', …)`) like the header's back button.
- **Electron:** the desktop layout as is. With `titleBarStyle: 'hidden'` (or `'hiddenInset'` on macOS) mark the top bar `fb-drag-region`; buttons inside stay clickable. Use native menus for the app menu, not an in-page Menubar.
- **Web:** the layout follows the viewport (`useMobileLayout`); touch sizing follows the pointer.
- **Tablets** (iPad, Android tablets, 768px and wider): the desktop layout with touch sizing (44px targets), in the browser and in the Capacitor app. Components marked "not used" on mobile are fine there when they fit; test at 820px (the showcase's iPad view).

## 2. What the platform layer does (automatically)

With `data-platform="mobile"` (or a coarse pointer):

- Buttons and inputs are **44px** tall; checkbox, radio and switch rows are 44px; tabs, nav links, menu items and options at least 44px.
- Small icon buttons keep their look but get a **44px touch area**.
- Input text is **16px**, so iOS does not zoom into fields; body text is 15px.
- **Tooltips never show** (there is no hover) and `.fb-kbd-hint` keyboard hints are hidden.
- Safe areas: `.fb-safe-top` / `.fb-safe-bottom`, and the mobile components use `--fb-safe-top` / `--fb-safe-bottom` (defaulting to `env(safe-area-inset-*)`).

## 3. What you do

- **Build mobile screens from mobile parts**: `MobileLayout` = `MobileHeader` + content + `MobileTabBar`; lists are `MobileList`; menus are `ActionSheet`; drawers, popovers and small modals are `BottomSheet`. See the **MobileScreen** template.
- **One primary action per screen**, full width at the bottom (in the footer or the sheet footer). Navigation at the bottom, reachable with the thumb.
- **No hover-only information.** Everything a tooltip says on desktop is a visible label on mobile, or sits behind an info row that opens a BottomSheet.
- **Long-press is a shortcut, never the only way**: every long-press action is also behind a visible "More" button.
- **Lists, not grids**: one record per row, 1–2 key values; details on the next page.
- Set `inputMode`, `autoComplete` and `enterKeyHint` on fields; use native pickers (NativeSelect, date input) for short choices.
- Back navigation: the header's back button is labelled with the parent ("‹ Inbox"); never breadcrumbs.
- Test at 360px wide, in light and dark, with the largest system text size.

## 4. Desktop → mobile

<!-- generated:swaps -->
| Desktop / web | On mobile use |
| --- | --- |
| CascaderTreeSelect | BottomSheet, MobileList |
| Sidebar | MobileTabBar, MobileList |
| DataGrid | MobileList, BottomSheet |
| DataGridTree | MobileList |
| Breadcrumbs | MobileHeader |
| Pagination | MobileList |
| Tree | MobileList, BottomSheet |
| Drawer | BottomSheet |
| Menu | ActionSheet |
| Tooltip | BottomSheet |
| AppShell | MobileScreen, MobileHeader, MobileTabBar |
| RadarChart | BarChart |
| Treemap | DonutChart |
| CandlestickChart | AreaChart |
| Dropzone | UtilityButtons, FileInput |
| Kanban | MobileList, ActionSheet |
| TicketsScreen | MobileScreen |
| ContextMenu | ActionSheet |
<!-- /generated:swaps -->

## 5. Every component by platform

`yes` = use as is, `adapt` = use with the change described, `no` = don't use there (use the listed alternative).

<!-- generated:availability -->
| Component | Web | Desktop | Mobile | On mobile |
| --- | --- | --- | --- | --- |
| Brand | yes | yes | yes |  |
| Button | yes | yes | yes | 44px tall automatically. Put the one primary action full width at the bottom of a form or sheet. |
| ActionIcon | yes | yes | adapt | Visual size can stay; the touch area grows to 44px automatically. Prefer a labelled button when space allows: there is no hover tooltip on touch. |
| UtilityButtons | yes | yes | yes | CopyButton must show visible feedback ("Copied"); FileButton opens the native file and camera picker. |
| ToggleButton | yes | yes | yes |  |
| SplitButton | yes | yes | adapt | Keep the main action; the arrow opens an ActionSheet instead of a dropdown. |
| ToggleToolbar | yes | yes | adapt | Long toolbars scroll horizontally; move rare actions into an ActionSheet. The Burger is not needed: navigation is the MobileTabBar. |
| ActionBar | yes | yes | adapt | Sits above the MobileTabBar and the home indicator (safe area); at most 3 actions, the rest in an ActionSheet. |
| TextInput | yes | yes | yes | Font size is 16px on mobile so iOS does not zoom. Set `inputMode`, `autoComplete` and `enterKeyHint`. |
| InputGroup | yes | yes | adapt | Use NativeSelect for the currency or country addon; long groups stack vertically. |
| InputSections | yes | yes | adapt | Hide keyboard hints (`Kbd`): there is no keyboard shortcut on phones. |
| NumberInput | yes | yes | adapt | No stepper controls; `inputMode="decimal"` opens the number keypad. PinInput uses `type="number"` and one-time-code autofill. |
| Select | yes | yes | adapt | Up to ~10 options: NativeSelect (native picker). Long or searchable lists: a BottomSheet with a search field and a MobileList. |
| SelectDropdown | yes | yes | adapt | Dropdowns are hard to hit on phones: use NativeSelect or a BottomSheet list. |
| CascaderTreeSelect | yes | yes | **no** | use BottomSheet, MobileList. Nested pop-overs do not fit a phone. Drill down level by level in a BottomSheet or a list page. |
| Combobox | yes | yes | adapt | Open the options in a BottomSheet with the search field at the top. |
| ComboboxMulti | yes | yes | adapt | Show the options as a checkbox MobileList in a BottomSheet with a full-width "Apply". |
| Checkbox | yes | yes | yes | The whole row (label included) is the touch target; prefer CheckboxCard in lists. |
| Radio | yes | yes | yes | Prefer RadioCard: the full card is tappable. |
| Switch | yes | yes | yes | SegmentedControl for up to 3 short options; Chips scroll horizontally. |
| Slider | yes | yes | adapt | Larger thumb and track (`size="lg"`); always show the value as text. AngleSlider is desktop only. |
| Rating | yes | yes | yes | Interactive ratings use `size="lg"`. |
| ColorInput | yes | yes | adapt | Offer swatches first; the full picker opens in a BottomSheet. |
| FileInput | yes | yes | adapt | Use FileButton / FileInput (native picker with camera). JsonInput is desktop only. |
| NavLink | yes | yes | adapt | NavLinks become rows of a MobileList on their own page. |
| Sidebar | yes | yes | **no** | use MobileTabBar, MobileList. No sidebar on phones. Top-level sections go in the MobileTabBar; deeper navigation is a MobileList page with a back button. |
| DataGrid | yes | yes | **no** | use MobileList, BottomSheet. Wide grids do not fit. Show each record as a MobileList row (title, 1–2 key values, status); filters and sorting in a BottomSheet; tap opens the record. |
| DataGridTree | yes | yes | **no** | use MobileList. Show one level at a time as a MobileList; tapping a parent opens its children with a back button. |
| Tabs | yes | yes | adapt | At most 4 tabs, full width, or a horizontally scrolling tab list. No closeable tabs. |
| Breadcrumbs | yes | yes | **no** | use MobileHeader. Replace with the back button in the MobileHeader, labelled with the parent page. |
| Pagination | yes | yes | **no** | use MobileList. Use infinite scrolling or a full-width "Load more" button at the end of the list. |
| Stepper | yes | yes | adapt | Show "Step 2 of 4" with a Progress bar instead of all step labels. |
| Tree | yes | yes | **no** | use MobileList, BottomSheet. Drill down through a MobileList; TableOfContents opens in a BottomSheet; no Menubar. |
| Alert | yes | yes | yes |  |
| Notification | yes | yes | adapt | Toasts appear at the top below the safe area, one at a time, short text, with an action at most. |
| Progress | yes | yes | yes |  |
| Skeleton | yes | yes | yes |  |
| EmptyState | yes | yes | yes |  |
| LoadingOverlay | yes | yes | yes |  |
| Modal | yes | yes | adapt | Short tasks: BottomSheet. Long forms: `fullScreen` with a MobileHeader (Close left, Save right). |
| ConfirmDialog | yes | yes | adapt | Keep the centred dialog with full-width stacked buttons; for a choice between several actions use an ActionSheet. |
| Drawer | yes | yes | **no** | use BottomSheet. Side drawers become a BottomSheet (`position="bottom"`). |
| Menu | yes | yes | **no** | use ActionSheet. Use an ActionSheet: large rows, a Cancel button, destructive action in red. |
| Tooltip | yes | yes | **no** | use BottomSheet. There is no hover on touch. Show the text as a visible label, or put details in a BottomSheet opened by an info button. |
| Dialog | yes | yes | adapt | Anchor at the bottom, full width, above the safe area. |
| Tour | yes | yes | adapt | At most 3 steps; each step must fit next to its target on a 360px screen. |
| Spotlight | yes | yes | adapt | Open as a full-screen search page (`fullScreen`), the search field focused. |
| Badge | yes | yes | yes |  |
| Avatar | yes | yes | yes |  |
| Card | yes | yes | yes |  |
| Table | yes | yes | adapt | Only for up to 3 short columns. Anything wider becomes a MobileList. |
| Timeline | yes | yes | yes |  |
| Accordion | yes | yes | yes |  |
| ThemeIcon | yes | yes | adapt | Kbd is desktop only: there are no keyboard shortcuts on phones. |
| Image | yes | yes | yes |  |
| OverflowList | yes | yes | yes | Scroller and Marquee scroll with the finger. |
| Typography | yes | yes | yes | Body text stays at least 15px; long lines wrap, never scroll sideways. |
| Code | yes | yes | adapt | Code blocks scroll horizontally inside the block; the page itself never scrolls sideways. |
| Layout | yes | yes | yes | Use responsive props (`cols={{ base: 1, sm: 2 }}`) and 16px page padding. |
| ScrollArea | yes | yes | adapt | Use native scrolling on phones; Splitter panels become tabs or separate pages. |
| AppShell | yes | yes | **no** | use MobileScreen, MobileHeader, MobileTabBar. Use the mobile screen pattern: MobileHeader at the top, content, MobileTabBar at the bottom. |
| DatePickerInput | yes | yes | adapt | Set `dropdownType="modal"` (or use the native date input) so the calendar is large enough. |
| Calendar | yes | yes | adapt | Full width; one month at a time. |
| AreaChart | yes | yes | adapt | Full width, at most 3 series, values shown on tap (no hover tooltips), labels instead of legends where possible. |
| BarChart | yes | yes | adapt | Horizontal bars read better on narrow screens; values shown on tap. |
| DonutChart | yes | yes | adapt | Prefer BarsList or Sparkline in lists and cards. |
| RadarChart | yes | yes | **no** | use BarChart. Too dense for a phone. Show the same values as a BarChart or BarsList. |
| FunnelChart | yes | yes | adapt | Funnel and Gauge work full width; the Heatmap scrolls horizontally. |
| Treemap | yes | yes | **no** | use DonutChart. Use a ranked BarsList (DonutChart card) instead. |
| CandlestickChart | yes | yes | **no** | use AreaChart. Use an AreaChart with a time range control; Sankey and Bubble charts are desktop only. |
| Dropzone | yes | yes | **no** | use UtilityButtons, FileInput. There is no drag and drop on phones. Use FileButton or FileInput, which open the file and camera picker. |
| Carousel | yes | yes | yes | Swipe works; keep the controls for accessibility. |
| SectionCard | yes | yes | yes | Setting rows stack: label and help on top, control below or at the right edge. |
| ListRow | yes | yes | yes | Rows are at least 56px tall; for navigation lists use MobileList. |
| Attention | yes | yes | yes |  |
| Kanban | yes | yes | **no** | use MobileList, ActionSheet. Show one MobileList per status (Tabs or a status filter); move a card with "Move to…" in an ActionSheet. |
| StatCard | yes | yes | yes | Two per row. |
| AuthCard | yes | yes | yes | Full screen without the card frame; one column; the primary button full width. |
| AccentOverview | yes | yes | yes |  |
| Appearance | yes | yes | adapt | Use the third placement: a Settings row that opens the panel in a BottomSheet (AppearanceSheet). |
| DashboardScreen | yes | yes | adapt | One column: stat cards two per row, charts full width, lists last. |
| WikiScreen | yes | yes | adapt | Reading column full width; the page tree opens in a BottomSheet. |
| TicketsScreen | yes | yes | **no** | use MobileScreen. Use the mobile screen pattern: a MobileList of tickets, tap opens the ticket, filters in a BottomSheet. |
| ApiClientScreen | yes | yes | **no** | A developer tool for large screens; not offered on phones. |
| Chat | yes | yes | yes | Composer stays above the keyboard and the safe area; Enter inserts a line, the send button sends. |
| Message | yes | yes | yes |  |
| PromptInput | yes | yes | yes | Stays above the keyboard and the safe area; Enter inserts a line, the send button sends. |
| ReasoningSummary | yes | yes | yes |  |
| ToolExecution | yes | yes | yes |  |
| ApprovalRequest | yes | yes | yes |  |
| AgentPlan | yes | yes | yes |  |
| TaskProgress | yes | yes | yes |  |
| TerminalOutput | yes | yes | adapt | Lines wrap instead of scrolling sideways; keep the output height small. |
| Citation | yes | yes | yes |  |
| Artifact | yes | yes | yes |  |
| Attachment | yes | yes | yes |  |
| Checkpoint | yes | yes | yes |  |
| ModelSelector | yes | yes | yes |  |
| ContextMenu | yes | yes | **no** | use ActionSheet. Long-press (or a "More" button) opens an ActionSheet with the same actions. |
| Banner | yes | yes | yes |  |
| StatusTime | yes | yes | yes | Tap a Timestamp to see the exact time (no hover). |
| MetadataList | yes | yes | yes | Use the stacked layout. |
| TagsInput | yes | yes | yes |  |
| DateRange | yes | yes | adapt | Presets as Chips first; the range calendar opens as a modal. |
| LogStream | yes | yes | adapt | Lines wrap; filters move into a BottomSheet. |
| DiffViewer | yes | yes | adapt | Unified view only; side by side is desktop only. |
| ChatScreen | yes | yes | adapt | The conversation list is its own page; the chat opens full screen with a back button. |
| SettingsScreen | yes | yes | adapt | The settings navigation is a MobileList page; each section opens full screen; the save bar sits above the keyboard. |
| AgentRunScreen | yes | yes | adapt | The plan and outputs move above the timeline; the composer stays at the bottom. |
| MobileHeader | yes | **no** | yes | Top bar of a mobile screen: back button, title, up to 2 actions. (Desktop: AppShell, Breadcrumbs.) |
| MobileTabBar | yes | **no** | yes | Bottom navigation with 3–5 top-level sections. (Desktop: Sidebar, AppShell.) |
| BottomSheet | yes | **no** | yes | Panel that slides up from the bottom for short tasks, filters, details and pickers. (Desktop: Drawer, Modal, Menu.) |
| ActionSheet | yes | **no** | yes | List of actions for an item, opened by a tap or long-press. (Desktop: Menu, ContextMenu.) |
| MobileList | yes | **no** | yes | Touch list: 56px+ rows, drill-down, grouped sections. (Desktop: ListRow, DataGrid, NavLink.) |
| MobileScreen | yes | **no** | yes | Template: header, content, tab bar, with list → detail, filter sheet and action sheet. (Desktop: AppShell, TicketsScreen.) |
| MasterDetail | yes | yes | adapt | Built in: the detail replaces the list and Back returns (Android back button too). |
| UnsavedChanges | yes | yes | yes | The save bar stays above the keyboard; guard the Android back button with the same confirmation. |
| ErrorRetry | yes | yes | yes |  |
| PermissionDenied | yes | yes | adapt | No tooltips on phones: show the reason as visible text under the disabled control. |
| SearchFilters | yes | yes | adapt | Search stays on top; filters open in a BottomSheet; active filter chips scroll sideways. |
| Shortcuts | yes | yes | **no** | Phones have no keyboard shortcuts. Every shortcut action must also be a visible button or menu item. |
| OfflineUndo | yes | yes | yes | The offline banner sits below the header; the Undo toast sits above the tab bar. |
| ResourceCrud | yes | yes | adapt | Create and edit open full screen (BottomSheet or a page) instead of a side drawer; row actions open an ActionSheet. |
| BulkActions | yes | yes | adapt | Long-press starts selection; the bar sits at the bottom above the tab bar. |
| SavedViews | yes | yes | adapt | Views become a Select at the top; saving moves into the filter BottomSheet. |
| ImportExport | yes | yes | **no** | Import and export are desktop tasks; offer “Export” as a share action at most. |
| MultiStepForm | yes | yes | adapt | One step per screen; the stepper becomes “Step 2 of 3” in the header. |
| Autosave | yes | yes | yes |  |
| InlineEdit | yes | yes | yes |  |
| JobRun | yes | yes | yes |  |
| ReadOnly | yes | yes | yes |  |
| StaleData | yes | yes | yes |  |
| Onboarding | yes | yes | yes |  |
<!-- /generated:availability -->
