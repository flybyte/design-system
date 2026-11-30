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
  fbRed: ['#fbebeb', '#f6cdcc', '#efa5a3', '#e67270', '#db3633', '#c1302d', '#a62927', '#8c2321', '#721c1b', '#581614'], // 1. Red
  fbOrange: ['#fff3e9', '#ffe2c7', '#ffca9b', '#ffad63', '#ff8a20', '#e0791c', '#c26918', '#a35814', '#854811', '#66370d'], // 2. Orange
  fbYellow: ['#fef9e8', '#fcf0c5', '#fbe597', '#f8d65d', '#f5c518', '#d3a915', '#b08e11', '#8e720e', '#715b0b', '#534308'], // 3. Yellow
  fbGreen: ['#eaf9f0', '#cbf0da', '#a1e5bc', '#6dd697', '#2ec56b', '#28ad5e', '#239651', '#1d7e44', '#186638', '#124f2b'], // 4. Green
  fbCyan: ['#e8fbfc', '#c6f4f9', '#98ebf4', '#5ee0ee', '#19d3e6', '#16b8c8', '#129caa', '#0f818c', '#0c6771', '#094e55'], // 5. Cyan
  fbBlue: ['#ecf2ff', '#d0dfff', '#aac6ff', '#7ba6ff', '#4380ff', '#3b71e0', '#3361c2', '#2b52a3', '#234385', '#1b3366'], // 6. Blue
  fbViolet: ['#f2eefe', '#ddd6fd', '#c2b4fb', '#a08bf9', '#7859f7', '#6a4ed9', '#5b44bc', '#4d399e', '#3e2e80', '#302463'], // 7. Violet
  fbPink: ['#faedff', '#f3d2ff', '#eaaeff', '#df81ff', '#d14bff', '#b842e0', '#9f39c2', '#8630a3', '#6d2785', '#541e66'], // 8. Pink
  fbGray: ['#f4f5f7', '#e8eaed', '#d4d7db', '#bcc1c8', '#a3aab4', '#868e96', '#707780', '#5c636d', '#4b525c', '#343a40'], // 9. Gray
  fbRedDeep: ['#f5e9e9', '#e7c9c8', '#d39e9d', '#bb6866', '#9e2725', '#8b2221', '#781e1c', '#651918', '#521413', '#3f100f'], // 11. Red deep
  fbOrangeDeep: ['#f7efe8', '#ecd7c5', '#dcb796', '#c9905c', '#b26016', '#9d5413', '#874911', '#723d0e', '#5d320b', '#472609'], // 12. Orange deep
  fbYellowDeep: ['#f7f4e7', '#ebe3c4', '#dbcc94', '#c8b058', '#b08e11', '#9b7d0f', '#866c0d', '#715b0b', '#5c4a09', '#463907'], // 13. Yellow deep
  fbGreenDeep: ['#e9f3ed', '#c7e1d2', '#9ac9ad', '#62aa80', '#1f8649', '#1b7640', '#186637', '#14562f', '#104626', '#0c361d'], // 14. Green deep
  fbCyanDeep: ['#e7f5f6', '#c4e5e9', '#94d1d7', '#59b7c1', '#1298a6', '#108692', '#0e747e', '#0c616a', '#094f56', '#073d42'], // 15. Cyan deep
  fbBlueDeep: ['#eaeff8', '#cbd6ed', '#a2b6df', '#6e8dcd', '#305cb8', '#2a51a2', '#24468c', '#1f3b76', '#193060', '#13254a'], // 16. Blue deep
  fbVioletDeep: ['#eeecf7', '#d5cfec', '#b3a9dc', '#8979c9', '#5640b2', '#4c389d', '#413187', '#372972', '#2d215d', '#221a47'], // 17. Violet deep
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
// gray[6] is Mantine's secondary-text grey (notification text, tour counter…): kept at ≥4.5:1 on every light surface.
const gray: MantineColorsTuple = ['#f7f8fa', '#f0f1f3', '#e8eaed', '#e1e3e5', '#d4d7db', '#adb5bd', '#676e78', '#5c636d', '#4b525c', '#1b1e26'];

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
    // shade 6 is what Mantine uses for coloured text (e.g. Menu.Item color="fbErr"): the token is text-safe on every surface.
    return [[`--mantine-color-fb${k}-filled`, token], [`--mantine-color-fb${k}-filled-hover`, `color-mix(in srgb, ${token} 88%, #000)`], [`--mantine-color-fb${k}-6`, token]];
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

const CALENDAR_ARIA_LABELS = {
  previousMonth: 'Previous month', nextMonth: 'Next month', previousYear: 'Previous year', nextYear: 'Next year',
  previousDecade: 'Previous decade', nextDecade: 'Next decade', // level controls keep their visible text ("December 2026") as name
};
const PAGINATION_LABELS: Record<string, string> = { first: 'First page', previous: 'Previous page', next: 'Next page', last: 'Last page' };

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
    // ---- Accessible names by default (WCAG 2.2 AA): built-in icon buttons, calendar controls and colour sliders.
    CloseButton: { defaultProps: { 'aria-label': 'Close' } },
    ColorPicker: { defaultProps: { saturationLabel: 'Saturation', hueLabel: 'Hue', alphaLabel: 'Alpha' } },
    ColorInput: { defaultProps: { eyeDropperButtonProps: { 'aria-label': 'Pick a colour from the screen' } } },
    HueSlider: { defaultProps: { 'aria-label': 'Hue' } },
    AlphaSlider: { defaultProps: { 'aria-label': 'Alpha' } },
    // The country button shows the ISO code; its name includes it so voice control can target the visible text.
    PhoneInput: { defaultProps: { getCountryLabel: (c: { name: string; iso2: string; dialCode: string }) => `${c.iso2.toUpperCase()}, ${c.name} +${c.dialCode}` } },
    // @mantine/dates components are configured by name, so apps without @mantine/dates don't need the package.
    ...Object.fromEntries(['Calendar', 'DatePicker', 'DatePickerInput', 'DateInput', 'DateTimePicker', 'MonthPicker', 'MonthPickerInput', 'YearPicker', 'YearPickerInput']
      .map((n) => [n, { defaultProps: { ariaLabels: CALENDAR_ARIA_LABELS } }])),
    MiniCalendar: {
      defaultProps: {
        previousControlProps: { 'aria-label': 'Previous days' },
        nextControlProps: { 'aria-label': 'Next days' },
        // Mantine names days "2026-11-28", which differs from the visible "Nov 28": use the visible text as the name.
        getDayProps: () => ({ 'aria-label': undefined }),
      },
    },
    ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'default', size: 28 } }),
    Alert: Alert.extend({ defaultProps: { variant: 'light', radius: 'sm', color: 'fbInfo', closeButtonLabel: 'Close' } }),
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
    // No hidden focus placeholder inside role="menu" (only menu items may live there); keyboard opening focuses the first item.
    Menu: Menu.extend({ defaultProps: { shadow: 'lg', radius: 'sm', width: 200, position: 'bottom-end', withInitialFocusPlaceholder: false } }),
    Modal: Modal.extend({ defaultProps: { radius: 'sm', shadow: 'lg', overlayProps: { color: 'var(--fb-overlay)', backgroundOpacity: 1, blur: 1.5 } } }),
    NavLink: NavLink.extend({ defaultProps: { variant: 'subtle' } }),
    Notification: Notification.extend({ defaultProps: { radius: 'sm', withBorder: true } }),
    NumberInput: NumberInput.extend({ defaultProps: { size: 'sm', hideControls: true } }),
    Pagination: Pagination.extend({
      defaultProps: {
        size: 'sm', radius: 'sm',
        getItemProps: (page: number) => ({ 'aria-label': `Page ${page}` }),
        getControlProps: (control: string) => ({ 'aria-label': PAGINATION_LABELS[control] ?? control }),
      },
    }),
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
    // Pills: the active tab's text follows the fill (white or ink), like filled buttons.
    Tabs: Tabs.extend({ defaultProps: { variant: 'default' } }), // pills text colour: see flybyte.css
    Textarea: Textarea.extend({ defaultProps: { size: 'sm', minRows: 3 } }),
    TextInput: TextInput.extend({ defaultProps: { size: 'sm' } }),
    ThemeIcon: ThemeIcon.extend({ defaultProps: { variant: 'light', radius: 'sm', color: 'gray' } }),
    Timeline: Timeline.extend({ defaultProps: { bulletSize: 22, lineWidth: 2 } }),
    Title: Title.extend({ defaultProps: { c: 'var(--fb-text)' } }),
    Tooltip: Tooltip.extend({ defaultProps: { openDelay: 400, radius: 'sm' } }),
  },
});
