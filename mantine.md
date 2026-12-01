# Mantine implementation

Flybyte UI is the Flybyte theme on **Mantine 9** (previews built with `@mantine/core` 9.8.0 and React 19.3). Files in this system:

- `code/theme.ts`: the theme (`flybyteTheme`), accent and semantic palettes, variant colour resolver, CSS variable resolver.
- `code/flybyte.css`: Flybyte tokens for both colour schemes, Mantine alignment rules, Flybyte pattern classes.
- `code/accent.ts`: `useFlybyteTheme(accent, customHex)` for runtime accent switching.
- `code/examples.tsx`: the source of every preview and example screen. Copy from it.
- `code/platform.ts`: `applyPlatform()`, `usePlatform()`, `useMobileLayout()`: sets `data-platform` (web, desktop, mobile) for the platform layer in `flybyte.css`.
- `code/mobile.tsx`: mobile components (MobileLayout, MobileHeader, MobileTabBar, BottomSheet, ActionSheet, MobileList, useLongPress, PhoneFrame).
- `code/appearance.tsx`: theme and accent switcher (AppearanceButton, AccountMenu with Appearance submenu, AppearanceSheet, AppearancePanel).
- `code/datagrid.tsx`: the `DataGrid` component (Mantine `Table` + TanStack Table v8: numbering, pagination/infinite loading, sorting, pinning, resizing, value filters, column chooser, tree and detail rows, row actions, inline editing). Needs `@tanstack/react-table@^8`.

## Setup

```tsx
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';         // per extension you use
import '@mantine/charts/styles.css';
import '@mantine/notifications/styles.css';
import './flybyte.css';                      // always last
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { flybyteCssVariables } from './theme';
import { useFlybyteTheme } from './accent';

export function App() {
  const { accent, customHex } = useUserSettings(); // 'fbGray' by default
  return (
    <MantineProvider theme={useFlybyteTheme(accent, customHex)} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">
      <Notifications position="top-right" />
      <Shell />
    </MantineProvider>
  );
}
```

## Colours on components

| Prop value | Meaning | Renders as |
|---|---|---|
| *(none)* / primary | the user's accent | `fb-primary` / `fb-on-primary` |
| `fbOk` · `fbInfo` · `fbWarn` · `fbErr` | semantic status | exact `fb-*` strong/soft token pairs for `filled`, `light`, `outline`, `subtle`, `transparent` |
| `fbHint` | waiting on the user | `fb-hint` filled with ink text; light = `fb-hint-soft` + `fb-hint-text` |
| `gray` (default for Badge, ThemeIcon) | neutral | `fb-badge` / `fb-text-2` surfaces |
| `fbRed` … `fbGray`, `fbRedDeep` … `fbGrayDeep` | accent presets; chart series (`fbBlue.4`) | palette shades |

Extra variants: `variant="danger"` (filled destructive) and `variant="danger-outline"` (list-level destructive) on `Button` and `ActionIcon`. `variant="default"` is the Flybyte secondary button.

## Theme values

| Key | Value |
|---|---|
| `primaryColor` / `primaryShade` | user accent (`fbGray` default) / `{ light: 4, dark: 4 }` |
| `autoContrast` / `luminanceThreshold` | `true` / `0.3` |
| `fontFamily` / `fontFamilyMonospace` | Inter / JetBrains Mono (long-form text: Inter 15/1.6 via `fb-reading`) |
| `fontSizes` | xs 12 · sm 13 · md 14 · lg 15 · xl 20 |
| `spacing` | xs 6 · sm 10 · md 14 · lg 20 · xl 36 |
| `radius` / `defaultRadius` | xs 3 · sm 4 · md 8 · lg 12 · xl 999 / `sm` |
| `shadows` | only `lg` (floating layers) |
| `headings` | h1 28 · h2 20 · h3 15 · h4 14 (all 700) |

## Component inventory

Every Mantine 9 component is themed; the cards show each one with Flybyte props.

| Card | Mantine components covered | Group |
|---|---|---|
| FlybyteMark | Logo mark and square app icon | Data display |
| Button | Button, Button.Group | Buttons |
| ActionIcon | ActionIcon, ActionIcon.Group | Buttons |
| UtilityButtons | CloseButton, CopyButton, FileButton, UnstyledButton | Buttons |
| ToggleButton | Toggle button, toggle group | Buttons |
| SplitButton | Split button | Buttons |
| ToggleToolbar | Toolbar, Burger | Buttons |
| ActionBar | ActionBar | Buttons |
| TextInput | TextInput, Textarea, PasswordInput, Input | Inputs |
| InputGroup | Input groups: addons, currency, email, URL, phone | Inputs |
| InputSections | Input sections: icons, Kbd, loader, clear, units | Inputs |
| NumberInput | NumberInput, MaskInput, PhoneInput, PinInput | Inputs |
| Select | Select, MultiSelect, Autocomplete, TagsInput, NativeSelect | Combobox |
| SelectDropdown | Select (open) | Combobox |
| CascaderTreeSelect | Cascader, TreeSelect, Mentions, PillsInput, Pill | Combobox |
| Combobox | Combobox | Combobox |
| ComboboxMulti | Combobox · multiple selection | Combobox |
| Checkbox | Checkbox (incl. indeterminate / tri-state), Checkbox.Group, CheckboxCard | Inputs |
| Radio | Radio, Radio.Group, RadioCard | Inputs |
| Switch | Switch, SwitchGroup, Chip, SegmentedControl | Inputs |
| Slider | Slider, RangeSlider, AngleSlider | Inputs |
| Rating | Rating (stars) | Inputs |
| ColorInput | ColorInput, ColorPicker, ColorSwatch, HueSlider, AlphaSlider | Inputs |
| FileInput | Fieldset, FileInput, JsonInput | Inputs |
| NavLink | NavLink | Navigation |
| Sidebar | Sidebar · expanded and icons-only | Navigation |
| DataGrid | DataGrid · numbering, pagination, rich cells, filters, columns, editing, detail rows | Data |
| DataGridTree | DataGrid · tree rows aligned to columns, infinite loading | Data |
| Tabs | Tabs: icons, disabled, closeable | Navigation |
| Breadcrumbs | Breadcrumbs | Navigation |
| Pagination | Pagination, Anchor | Navigation |
| Stepper | Stepper | Navigation |
| Tree | Tree, TableOfContents, Menubar | Navigation |
| Alert | Alert | Feedback |
| Notification | Notification, Notifications (toasts) | Feedback |
| Progress | Progress, RingProgress, SemiCircleProgress, Loader, RollingNumber | Feedback |
| Skeleton | Skeleton · static, pulse, shimmer | Feedback |
| EmptyState | EmptyState | Feedback |
| LoadingOverlay | LoadingOverlay | Feedback |
| Modal | Modal, modals manager | Overlays |
| ConfirmDialog | modals.openConfirmModal | Overlays |
| Drawer | Drawer | Overlays |
| Menu | Menu, Popover | Overlays |
| Tooltip | Tooltip, HoverCard | Overlays |
| Dialog | Dialog, Overlay | Overlays |
| Tour | Tour | Overlays |
| Spotlight | Spotlight (@mantine/spotlight) | Overlays |
| Badge | Badge | Data display |
| Avatar | Avatar, Avatar.Group, Indicator | Data display |
| Card | Card, Paper | Data display |
| Table | Table | Data display |
| Timeline | Timeline, List, DataList, NumberFormatter | Data display |
| Accordion | Accordion, Spoiler | Data display |
| ThemeIcon | ThemeIcon, Kbd, ColorSwatch | Data display |
| Image | Image, BackgroundImage, AspectRatio | Data display |
| OverflowList | OverflowList, Scroller, Marquee | Data display |
| Typography | Title, Text, Typography | Typography |
| Code | Code, Highlight, Mark, Blockquote | Typography |
| Layout | Stack, Group, Flex, Grid, SimpleGrid, Container, Center, Divider, Space | Layout |
| ScrollArea | ScrollArea, Splitter | Layout |
| AppShell | AppShell + Flybyte rail and sub-navigation | Layout |
| DatePickerInput | DatePickerInput, DateInput, DateTimePicker, TimeInput, TimePicker | Dates |
| Calendar | DatePicker, MonthPicker, YearPicker, MiniCalendar, Calendar | Dates |
| AreaChart | AreaChart, LineChart | Charts |
| BarChart | BarChart, CompositeChart | Charts |
| DonutChart | DonutChart, PieChart, Sparkline, BarsList | Charts |
| RadarChart | RadarChart, ScatterChart, RadialBarChart | Charts |
| FunnelChart | FunnelChart, Heatmap, GaugeChart | Charts |
| Treemap | Treemap, SunburstChart, WaffleChart | Charts |
| CandlestickChart | CandlestickChart, BulletChart, SankeyChart, BubbleChart | Charts |
| Dropzone | Dropzone | Extensions |
| Carousel | Carousel | Extensions |
| SectionCard | Paper + band header + setting rows | Flybyte patterns |
| ListRow | Paper + rows + status tiles | Flybyte patterns |
| Attention | Attention frame (hint) | Flybyte patterns |
| Kanban | Kanban columns and cards | Flybyte patterns |
| StatCard | Paper stat cards | Flybyte patterns |
| AuthCard | Sign-in card | Flybyte patterns |
| AccentOverview | Accent palette · numbered 1–20 | Theming |
| Appearance | Theme and accent switcher: header popover, account submenu, mobile sheet | Theming |
| DashboardScreen | Analytics dashboard | Example screens |
| WikiScreen | Wiki page | Example screens |
| TicketsScreen | Service desk | Example screens |
| ApiClientScreen | API client | Example screens |
| Chat | Chat: messages, reasoning, tool calls with approval, citations, composer | AI & messaging |
| ContextMenu | Context menu (right-click) | Overlays |
| Banner | Banner (page-wide notice) | Feedback |
| StatusTime | StatusDot, Timestamp, Timer | Data display |
| MetadataList | MetadataList (key/value details) | Data display |
| TagsInput | TagsInput (tokens) | Inputs |
| DateRange | Date range, date and time, time inputs | Dates |
| LogStream | LogStream (live logs) | Data display |
| DiffViewer | DiffViewer (unified and side by side) | Data display |
| ChatScreen | Template: AI chat | Example screens |
| SettingsScreen | Template: settings with sidebar | Example screens |
| MobileHeader | Mobile top bar: back, title, actions, large title, search | Mobile |
| MobileTabBar | Bottom navigation (3–5 sections) | Mobile |
| BottomSheet | Bottom sheet (Drawer from the bottom) | Mobile |
| ActionSheet | Action sheet (actions for an item) | Mobile |
| MobileList | Mobile list: sections, rows, drill-down | Mobile |
| MobileScreen | Template: Mission Control on a phone | Example screens |

Utilities without visuals follow Mantine defaults: `Box`, `Space`, `Portal`, `FocusTrap`, `VisuallyHidden`, `RemoveScroll`, `Transition`, `Collapse`, `Affix`, `FloatingIndicator`, `FloatingWindow` (draggable panels; give them `shadow="lg"` and `fb-body`), `@mantine/nprogress` (accent bar on navigation), `@mantine/code-highlight` (use `fb-syn-*` colours), `@mantine/tiptap` (toolbar = `Toolbar` rules, content = `fb-reading`).

## Rules

- Don't use Mantine's built-in colour names (`blue`, `red`, `green`…) in product UI; use the palette names above.
- Don't add `shadow` to cards or `radius` other than the theme values.
- Keep all apps on the same Mantine major version; update the alignment block in `flybyte.css` once when Mantine changes static class names.

## theme.ts

```ts
// Flybyte UI — Mantine 9 theme (tested with @mantine/core 9.8.0, React 19.2+).
// Use together with flybyte.css (tokens for both colour schemes + Mantine alignment + brand pattern classes).
import {
  createTheme,
  rem,
  defaultVariantColorsResolver,
  luminance,
  type MantineTheme,
  type MantineColorsTuple,
  type VariantColorsResolver,
  type CSSVariablesResolver,
  ActionIcon, Alert, Anchor, Badge, Button, Toggle, Card, Checkbox, Chip, Combobox, Drawer, HoverCard, Indicator, Input,
  Kbd, Loader, Menu, Modal, NavLink, Notification, NumberInput, Pagination, Paper, Popover, Progress,
  Radio, RingProgress, ScrollArea, SegmentedControl, Select, Skeleton, Slider, Stepper, Switch, Table,
  Tabs, Textarea, TextInput, ThemeIcon, Timeline, Title, Tooltip,
} from '@mantine/core';

/* ---------------------------------------------------------------- palettes */

/** Accent presets, numbered by hue: 1-9 presets, 11-19 their deep variants (preset number + 10).
 *  Shade 4 = the fill in both schemes; as text the nearest shade with ≥4.5:1 on the page (usually 7 on light, 3 on dark). */
export const FLYBYTE_ACCENTS = {
  fbRed: ['#fcebeb', '#f8cecc', '#f3a6a4', '#ed7472', '#e53935', '#ca322f', '#ae2b28', '#932422', '#771e1c', '#5c1715'], // 1. Red
  fbOrange: ['#fff3e9', '#ffe2c7', '#ffca9b', '#ffad63', '#ff8a20', '#e0791c', '#c26918', '#a35814', '#854811', '#66370d'], // 2. Orange
  fbYellow: ['#fef9e8', '#fcf0c5', '#fbe597', '#f8d65d', '#f5c518', '#d3a915', '#b08e11', '#8e720e', '#715b0b', '#534308'], // 3. Yellow
  fbGreen: ['#eaf9f0', '#cbf0da', '#a1e5bc', '#6dd697', '#2ec56b', '#28ad5e', '#239651', '#1d7e44', '#186638', '#124f2b'], // 4. Green
  fbCyan: ['#e8fbfc', '#c6f4f9', '#98ebf4', '#5ee0ee', '#19d3e6', '#16b8c8', '#129caa', '#0f818c', '#0c6771', '#094e55'], // 5. Cyan
  fbBlue: ['#ecf2ff', '#cedeff', '#a7c4ff', '#76a3ff', '#3c7bff', '#356ce0', '#2e5dc2', '#264fa3', '#1f4085', '#183166'], // 6. Blue
  fbViolet: ['#f2efff', '#ded6ff', '#c4b6ff', '#a38dff', '#7c5cff', '#6d51e0', '#5e46c2', '#4f3ba3', '#403085', '#322566'], // 7. Violet
  fbPink: ['#faedff', '#f3d2ff', '#eaaeff', '#df81ff', '#d14bff', '#b842e0', '#9f39c2', '#8630a3', '#6d2785', '#541e66'], // 8. Pink
  fbGray: ['#f4f5f7', '#e8eaed', '#d4d7db', '#bcc1c8', '#a3aab4', '#868e96', '#707780', '#5c636d', '#4b525c', '#343a40'], // 9. Gray
  fbRedDeep: ['#f6eae9', '#e8cac9', '#d69f9d', '#c06967', '#a52926', '#912421', '#7d1f1d', '#6a1a18', '#561514', '#42100f'], // 11. Red deep
  fbOrangeDeep: ['#f8efe8', '#edd8c5', '#dfb997', '#cd925d', '#b86317', '#a25714', '#8c4b11', '#763f0f', '#60330c', '#4a2809'], // 12. Orange deep
  fbYellowDeep: ['#f7f4e7', '#ebe3c4', '#dbcc94', '#c8b058', '#b08e11', '#9b7d0f', '#866c0d', '#715b0b', '#5c4a09', '#463907'], // 13. Yellow deep
  fbGreenDeep: ['#e9f4ed', '#c8e3d2', '#9bccaf', '#64b082', '#218e4d', '#1d7d44', '#196c3b', '#155b31', '#114a28', '#0d391f'], // 14. Green deep
  fbCyanDeep: ['#e7f5f6', '#c4e5e9', '#94d1d7', '#59b7c1', '#1298a6', '#108692', '#0e747e', '#0c616a', '#094f56', '#073d42'], // 15. Cyan deep
  fbBlueDeep: ['#eaeef8', '#cad6ed', '#a0b4df', '#6b8bcd', '#2b59b8', '#264ea2', '#21448c', '#1c3976', '#162e60', '#11244a'], // 16. Blue deep
  fbVioletDeep: ['#eeecf8', '#d6d0ed', '#b4aadf', '#8b7bcd', '#5942b8', '#4e3aa2', '#44328c', '#392a76', '#2e2260', '#241a4a'], // 17. Violet deep
  fbPinkDeep: ['#f4ebf8', '#e5cded', '#d0a5df', '#b572cd', '#9636b8', '#8430a2', '#72298c', '#602376', '#4e1c60', '#3c164a'], // 18. Pink deep
  fbGrayDeep: ['#eceef0', '#d6d9dd', '#b3b8bf', '#8d939b', '#6f767f', '#5f656d', '#4f555c', '#40454c', '#33373d', '#24272c'], // 19. Gray deep
} satisfies Record<string, MantineColorsTuple>;

/** Semantic palettes. Main variants are mapped to the exact fb-* tokens by the variant resolver below. */
export const FLYBYTE_SEMANTIC = {
  fbOk: ['#edf9f3', '#d2f0e2', '#aee4ca', '#82d5ad', '#4cc38a', '#43ac79', '#3a9469', '#317d58', '#286548', '#1e4e37'],
  fbWarn: ['#fff7ed', '#ffecd1', '#ffddac', '#ffca7e', '#ffb347', '#dd9b3e', '#bb8334', '#996b2b', '#7a5622', '#5c401a'],
  fbErr: ['#fff3f3', '#ffe1e1', '#ffc9c9', '#ffabab', '#ff8787', '#e07777', '#c26767', '#a35656', '#854646', '#663636'],
  fbInfo: ['#f5f8fe', '#e6ecfc', '#d3ddfb', '#bacbf8', '#9db4f5', '#8a9ed8', '#7789ba', '#64739d', '#525e7f', '#3f4862'],
  fbHint: ['#fef6e9', '#fce9c8', '#fbd79c', '#f8c165', '#f5a623', '#d8921f', '#ba7e1b', '#9d6a16', '#7f5612', '#62420e'],
  fbNeutral: ['#f4f5f7', '#e8eaed', '#d4d7db', '#bcc1c8', '#a3aab4', '#868e96', '#707780', '#5c636d', '#4b525c', '#343a40'],
} satisfies Record<string, MantineColorsTuple>;

/** Numbered list for pickers and settings. */
export const FLYBYTE_ACCENT_LIST = [
  { number: 1, key: 'fbRed', label: 'Red' },
  { number: 2, key: 'fbOrange', label: 'Orange' },
  { number: 3, key: 'fbYellow', label: 'Yellow' },
  { number: 4, key: 'fbGreen', label: 'Green' },
  { number: 5, key: 'fbCyan', label: 'Cyan' },
  { number: 6, key: 'fbBlue', label: 'Blue' },
  { number: 7, key: 'fbViolet', label: 'Violet' },
  { number: 8, key: 'fbPink', label: 'Pink' },
  { number: 9, key: 'fbGray', label: 'Gray' },
  { number: 11, key: 'fbRedDeep', label: 'Red deep' },
  { number: 12, key: 'fbOrangeDeep', label: 'Orange deep' },
  { number: 13, key: 'fbYellowDeep', label: 'Yellow deep' },
  { number: 14, key: 'fbGreenDeep', label: 'Green deep' },
  { number: 15, key: 'fbCyanDeep', label: 'Cyan deep' },
  { number: 16, key: 'fbBlueDeep', label: 'Blue deep' },
  { number: 17, key: 'fbVioletDeep', label: 'Violet deep' },
  { number: 18, key: 'fbPinkDeep', label: 'Pink deep' },
  { number: 19, key: 'fbGrayDeep', label: 'Gray deep' },
] as const;

export type FlybyteAccent = keyof typeof FLYBYTE_ACCENTS | 'fbCustom';
export type FlybyteSemantic = keyof typeof FLYBYTE_SEMANTIC;
export const DEFAULT_ACCENT: FlybyteAccent = 'fbGray';

/** Neutrals. Mantine reads dark[0] text, dark[2] dimmed, dark[4] borders, dark[6] default, dark[7] body. */
const dark: MantineColorsTuple = ['#eceef1', '#c9cdd3', '#a3aab4', '#6f767f', '#42464c', '#373b43', '#292c32', '#1c2027', '#13171c', '#0e1115'];
const gray: MantineColorsTuple = ['#f7f8fa', '#f0f1f3', '#e8eaed', '#e1e3e5', '#d4d7db', '#adb5bd', '#868e96', '#5c636d', '#4b525c', '#1b1e26'];

export const UI_FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
export const READING_FONT = "Inter, system-ui, sans-serif";
export const MONO_FONT = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";

/* --------------------------------------------------------- variant colours */

const SEMANTIC_TOKEN: Record<string, string> = { fbOk: 'ok', fbWarn: 'warn', fbErr: 'err', fbInfo: 'info', fbHint: 'hint' };
const NEUTRAL = new Set(['gray', 'dark', 'fbNeutral']);
/** Text on an accent fill: white or ink, whichever contrasts more (same rule as theme.luminanceThreshold). */
const LUMINANCE_THRESHOLD = 0.21;
const INK = '#1b1e26';
const onAccent = (hex: string) => (luminance(hex) > LUMINANCE_THRESHOLD ? INK : '#ffffff');
const border = (c: string) => `${rem(1)} solid ${c}`;

/**
 * - Semantic colours (fbOk, fbWarn, fbErr, fbInfo, fbHint) use the exact fb-* token pairs.
 * - Neutral colours (gray, dark, fbNeutral) use fb-badge / fb-text-2 surfaces.
 * - Extra variants: 'danger' (filled destructive), 'danger-outline' (list-level destructive).
 * - 'default' uses the Flybyte button surface.
 */
const variantColorResolver: VariantColorsResolver = (input) => {
  const { variant, color } = input;
  if (variant === 'danger') return { background: 'var(--fb-danger)', hover: 'var(--fb-danger)', color: 'var(--fb-on-danger)', border: border('transparent') };
  if (variant === 'danger-outline') return { background: 'var(--fb-surface)', hover: 'var(--fb-err-soft)', color: 'var(--fb-err)', border: border('var(--fb-btn-border)') };
  if (variant === 'default') return { background: 'var(--fb-btn)', hover: 'var(--fb-btn-hover)', color: 'var(--fb-text)', border: border('var(--fb-btn-border)') };

  const sem = color ? SEMANTIC_TOKEN[color] : undefined;
  if (sem) {
    const strong = sem === 'hint' ? 'var(--fb-hint)' : `var(--fb-${sem})`;
    const text = sem === 'hint' ? 'var(--fb-hint-text)' : `var(--fb-${sem})`;
    const soft = `var(--fb-${sem}-soft)`;
    const on = sem === 'hint' ? 'var(--fb-on-hint)' : 'var(--fb-on-status)';
    switch (variant) {
      case 'filled': return { background: strong, hover: strong, color: on, border: border('transparent') };
      case 'light': return { background: soft, hover: soft, color: text, border: border('transparent') };
      case 'outline': return { background: 'transparent', hover: soft, color: text, border: border(strong) };
      case 'subtle': return { background: 'transparent', hover: soft, color: text, border: border('transparent') };
      case 'transparent': return { background: 'transparent', hover: 'transparent', color: text, border: border('transparent') };
      default: break;
    }
  }
  // Accents (the primary colour, or an explicit accent key such as color="fbBlue"):
  // fill = base colour (shade 4) in both schemes, text on it = white or ink by contrast,
  // accent used as text = the nearest shade that reaches 4.5:1 on the page (--fb-primary-text / --fb-accent-text-*).
  const accent = !color || color === input.theme.primaryColor ? 'primary' : color in FLYBYTE_ACCENTS ? color : undefined;
  if (accent) {
    const fill = accent === 'primary' ? 'var(--mantine-primary-color-filled)' : `var(--mantine-color-${accent}-filled)`;
    const on = accent === 'primary' ? 'var(--fb-on-primary)' : onAccent((FLYBYTE_ACCENTS as any)[accent][4]);
    const text = accent === 'primary' ? 'var(--fb-primary-text)' : `var(--fb-accent-text-${accent})`;
    const soft = accent === 'primary' ? 'var(--mantine-primary-color-light)' : `var(--mantine-color-${accent}-light)`;
    const hover = `color-mix(in srgb, ${fill} 88%, #000)`;
    switch (variant) {
      case 'filled': return { background: fill, hover, color: on, border: border('transparent') };
      case 'light': return { background: soft, hover: soft, color: text, border: border('transparent') };
      case 'outline': return { background: 'transparent', hover: soft, color: text, border: border(text) };
      case 'subtle': return { background: 'transparent', hover: soft, color: text, border: border('transparent') };
      case 'transparent': return { background: 'transparent', hover: 'transparent', color: text, border: border('transparent') };
      default: break;
    }
  }
  if (color && NEUTRAL.has(color)) {
    switch (variant) {
      case 'filled': return { background: 'var(--fb-text-2)', hover: 'var(--fb-text-2)', color: 'var(--fb-body)', border: border('transparent') };
      case 'light': return { background: 'var(--fb-badge)', hover: 'var(--fb-btn-hover)', color: 'var(--fb-on-badge)', border: border('transparent') };
      case 'outline': return { background: 'transparent', hover: 'var(--fb-row-hover)', color: 'var(--fb-text-2)', border: border('var(--fb-border-strong)') };
      case 'subtle': return { background: 'transparent', hover: 'var(--fb-row-hover)', color: 'var(--fb-text-2)', border: border('transparent') };
      default: break;
    }
  }
  return defaultVariantColorsResolver(input);
};

/* ------------------------------------------------------------ css variables */

const schemeVars = {
  '--mantine-color-body': 'var(--fb-body)',
  '--mantine-color-text': 'var(--fb-text)',
  '--mantine-color-dimmed': 'var(--fb-dimmed)',
  '--mantine-color-placeholder': 'var(--fb-dimmed)',
  '--mantine-color-default': 'var(--fb-btn)',
  '--mantine-color-default-hover': 'var(--fb-btn-hover)',
  '--mantine-color-default-color': 'var(--fb-text)',
  '--mantine-color-default-border': 'var(--fb-btn-border)',
  '--mantine-color-anchor': 'var(--fb-text-2)',
  '--mantine-color-error': 'var(--fb-err)',
  // Semantic colours: every component that fills with fbOk/fbWarn/fbErr/fbInfo/fbHint (Badge, Indicator, ThemeIcon,
  // Checkbox, Notification…) uses the exact Flybyte token, not a shade of the generated scale.
  ...Object.fromEntries((['Ok', 'Warn', 'Err', 'Info', 'Hint'] as const).flatMap((k) => {
    const token = `var(--fb-${k.toLowerCase()})`;
    return [[`--mantine-color-fb${k}-filled`, token], [`--mantine-color-fb${k}-filled-hover`, `color-mix(in srgb, ${token} 88%, #000)`]];
  })),
};

/** Maps Mantine's semantic variables onto Flybyte tokens (declared in flybyte.css). */
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** First shade (starting at `from`, moving away from the background) whose contrast with `bg` is at least 4.5:1. */
const textShade = (shades: readonly string[], bg: string, from: number, step: 1 | -1) => {
  for (let i = from; i >= 0 && i <= 9; i += step) if (contrast(shades[i], bg) >= 4.5) return i;
  return step > 0 ? 9 : 0;
};
const LIGHT_BG = '#f7f8fa', DARK_BG = '#1c2027';
/** Accent as text or thin line: the lightest shade from 7 up that reaches 4.5:1 on the light page,
 *  and the most vivid shade from 3 down that reaches 4.5:1 on the dark page. */
const accentText = (theme: MantineTheme, scheme: 'light' | 'dark') => {
  const pick = (k: string) => (scheme === 'light' ? textShade(theme.colors[k], LIGHT_BG, 7, 1) : textShade(theme.colors[k], DARK_BG, 3, -1));
  return {
    '--fb-primary-text': `var(--mantine-color-${theme.primaryColor}-${pick(theme.primaryColor)})`,
    ...Object.fromEntries(Object.keys(FLYBYTE_ACCENTS).map((k) => [`--fb-accent-text-${k}`, `var(--mantine-color-${k}-${pick(k)})`])),
  };
};
export const flybyteCssVariables: CSSVariablesResolver = (theme) => ({ variables: {}, light: { ...schemeVars, ...accentText(theme, 'light') }, dark: { ...schemeVars, ...accentText(theme, 'dark') } });

/* ----------------------------------------------------------------- theme */

export const flybyteTheme = createTheme({
  primaryColor: DEFAULT_ACCENT,
  primaryShade: { light: 4, dark: 4 }, // accents fill with their base colour in both schemes
  autoContrast: true,
  luminanceThreshold: LUMINANCE_THRESHOLD,
  colors: { ...FLYBYTE_ACCENTS, ...FLYBYTE_SEMANTIC, dark, gray },
  white: '#ffffff',
  black: '#1b1e26',
  fontFamily: UI_FONT,
  fontFamilyMonospace: MONO_FONT,
  headings: {
    fontFamily: UI_FONT,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: rem(28), lineHeight: '1.25' }, // page title
      h2: { fontSize: rem(20), lineHeight: '1.2' }, // dialog / panel title
      h3: { fontSize: rem(15), lineHeight: '1.3' }, // card title
      h4: { fontSize: rem(14), lineHeight: '1.3' },
      h5: { fontSize: rem(13), lineHeight: '1.3' },
      h6: { fontSize: rem(12), lineHeight: '1.3' },
    },
  },
  fontSizes: { xs: rem(12), sm: rem(13), md: rem(14), lg: rem(15), xl: rem(20) },
  lineHeights: { xs: '1.4', sm: '1.45', md: '1.45', lg: '1.6', xl: '1.3' },
  spacing: { xs: rem(6), sm: rem(10), md: rem(14), lg: rem(20), xl: rem(36) },
  radius: { xs: rem(3), sm: rem(4), md: rem(8), lg: rem(12), xl: rem(999) },
  defaultRadius: 'sm',
  shadows: { xs: 'none', sm: 'none', md: 'none', lg: 'var(--shadow-lg)', xl: 'var(--shadow-lg)' },
  cursorType: 'pointer',
  focusRing: 'auto',
  variantColorResolver,
  components: {
    ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'default', size: 28 } }),
    Alert: Alert.extend({ defaultProps: { variant: 'light', radius: 'sm', color: 'fbInfo' } }),
    Anchor: Anchor.extend({ defaultProps: { underline: 'always', c: 'var(--fb-text-2)' } }),
    Badge: Badge.extend({ defaultProps: { radius: 'xl', variant: 'light', color: 'gray', tt: 'none', fw: 600 } }),
    Button: Button.extend({ defaultProps: { variant: 'default', size: 'xs' } }),
    Card: Card.extend({ defaultProps: { withBorder: true, radius: 'sm', shadow: 'none', padding: 'md' } }),
    Checkbox: Checkbox.extend({ defaultProps: { size: 'xs', radius: 'xs' } }),
    Chip: Chip.extend({ defaultProps: { size: 'xs', radius: 'xl' } }),
    // Indicator dots/counts in semantic colours use the same fill and text colour as a filled Badge.
    Indicator: Indicator.extend({
      vars: (_theme, props) => {
        const sem = props.color ? SEMANTIC_TOKEN[props.color as string] : undefined;
        if (!sem) return { root: {} };
        return { root: { '--indicator-color': `var(--fb-${sem})`, '--indicator-text-color': sem === 'hint' ? 'var(--fb-on-hint)' : 'var(--fb-on-status)' } };
      },
    }),
    Toggle: Toggle.extend({ defaultProps: { autoWidth: true, size: 'md' } }),
    Combobox: Combobox.extend({ defaultProps: { shadow: 'lg' } }),
    Drawer: Drawer.extend({ defaultProps: { overlayProps: { color: 'var(--fb-overlay)', backgroundOpacity: 1, blur: 1.5 } } }),
    HoverCard: HoverCard.extend({ defaultProps: { shadow: 'lg', radius: 'sm' } }),
    Input: Input.extend({ defaultProps: { size: 'sm' } }),
    Kbd: Kbd.extend({ defaultProps: { size: 'xs' } }),
    Loader: Loader.extend({ defaultProps: { size: 'sm', type: 'oval' } }),
    Menu: Menu.extend({ defaultProps: { shadow: 'lg', radius: 'sm', width: 200, position: 'bottom-end' } }),
    Modal: Modal.extend({ defaultProps: { radius: 'sm', shadow: 'lg', overlayProps: { color: 'var(--fb-overlay)', backgroundOpacity: 1, blur: 1.5 } } }),
    NavLink: NavLink.extend({ defaultProps: { variant: 'subtle' } }),
    Notification: Notification.extend({ defaultProps: { radius: 'sm', withBorder: true } }),
    NumberInput: NumberInput.extend({ defaultProps: { size: 'sm', hideControls: true } }),
    Pagination: Pagination.extend({ defaultProps: { size: 'sm', radius: 'sm' } }),
    Paper: Paper.extend({ defaultProps: { withBorder: true, radius: 'sm', shadow: 'none' } }),
    Popover: Popover.extend({ defaultProps: { shadow: 'lg', radius: 'sm' } }),
    Progress: Progress.extend({ defaultProps: { size: 6, radius: 'xl' } }),
    Radio: Radio.extend({ defaultProps: { size: 'sm' } }),
    RingProgress: RingProgress.extend({ defaultProps: { thickness: 6, roundCaps: true } }),
    ScrollArea: ScrollArea.extend({ defaultProps: { scrollbarSize: 8, type: 'hover' } }),
    SegmentedControl: SegmentedControl.extend({ defaultProps: { radius: 'xl', size: 'sm' } }),
    Select: Select.extend({ defaultProps: { size: 'sm', checkIconPosition: 'left', comboboxProps: { shadow: 'lg' } } }),
    Skeleton: Skeleton.extend({ defaultProps: { radius: 'sm' } }),
    Slider: Slider.extend({ defaultProps: { size: 'sm', thumbSize: 16, label: null } }),
    Stepper: Stepper.extend({ defaultProps: { size: 'sm', iconSize: 28 } }),
    Switch: Switch.extend({ defaultProps: { size: 'md' } }),
    Table: Table.extend({ defaultProps: { highlightOnHover: true, verticalSpacing: 'sm', horizontalSpacing: 'md' } }),
    Tabs: Tabs.extend({ defaultProps: { variant: 'default' } }),
    Textarea: Textarea.extend({ defaultProps: { size: 'sm', minRows: 3 } }),
    TextInput: TextInput.extend({ defaultProps: { size: 'sm' } }),
    ThemeIcon: ThemeIcon.extend({ defaultProps: { variant: 'light', radius: 'sm', color: 'gray' } }),
    Timeline: Timeline.extend({ defaultProps: { bulletSize: 22, lineWidth: 2 } }),
    Title: Title.extend({ defaultProps: { c: 'var(--fb-text)' } }),
    Tooltip: Tooltip.extend({ defaultProps: { openDelay: 400, radius: 'sm' } }),
  },
});
```

## accent.ts

```ts
// Flybyte UI — runtime accent switching (presets + custom color).
import { useMemo } from 'react';
import { mergeThemeOverrides, type MantineThemeOverride } from '@mantine/core';
import { generateColors } from '@mantine/colors-generator'; // npm i @mantine/colors-generator chroma-js
import { flybyteTheme, type FlybyteAccent } from './theme';

/** Build the theme for the user's accent. Persist `accent` and `customHex` per workspace or per user. */
export function useFlybyteTheme(accent: FlybyteAccent, customHex?: string): MantineThemeOverride {
  return useMemo(() => {
    if (accent === 'fbCustom' && customHex) {
      return mergeThemeOverrides(flybyteTheme, { primaryColor: 'fbCustom', colors: { fbCustom: generateColors(customHex) } });
    }
    return mergeThemeOverrides(flybyteTheme, { primaryColor: accent });
  }, [accent, customHex]);
}

/* Usage:
   const theme = useFlybyteTheme(settings.accent, settings.customHex);
   <MantineProvider theme={theme} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">
     <div className={clsx(settings.glow && 'fb-glow', settings.frosted && 'fb-frosted', settings.boldFocus && 'fb-bold-focus')}>…</div>
   </MantineProvider>
*/
```
