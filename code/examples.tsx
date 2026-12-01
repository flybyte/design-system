// Flybyte UI — source of every live preview in this design system (Mantine 9.8). Use as copy-paste reference.
import React, { useEffect, useRef, useState } from 'react';
import {
  Accordion, ActionBar, ActionIcon, Affix, Alert, AlphaSlider, Anchor, AngleSlider, AppShell, AspectRatio, Autocomplete,
  Avatar, BackgroundImage, Badge, Blockquote, Box, Breadcrumbs, Burger, Button, Card, Cascader, Center, Checkbox, CheckboxCard,
  Chip, CloseButton, Code, luminance, Collapse, ColorInput, ColorPicker, ColorSwatch, Combobox, Container, CopyButton, DataList, Dialog,
  Divider, Drawer, EmptyState, Fieldset, FileButton, FileInput, Flex, FloatingIndicator, Grid, Group, Highlight, HoverCard,
  HueSlider, Image, Indicator, Input, JsonInput, Kbd, List, Loader, LoadingOverlay, Mark, Marquee, MaskInput, Mentions,
  Menu, Menubar, Modal, MultiSelect, NativeSelect, NavLink, Notification, NumberFormatter, NumberInput, OverflowList,
  InputBase, Overlay, Pagination, Paper, PasswordInput, PhoneInput, Pill, PillsInput, PinInput, Popover, Progress, Radio, RadioCard,
  RangeSlider, Rating, RingProgress, RollingNumber, ScrollArea, Scroller, SegmentedControl, Select, SemiCircleProgress,
  SimpleGrid, Skeleton, Slider, Spoiler, Splitter, Stack, Stepper, Switch, SwitchGroup, Table, TableOfContents, Tabs,
  TagsInput, Text, Textarea, TextInput, ThemeIcon, Timeline, Title, Toggle, Toolbar, Tooltip, Tree, TreeSelect, Typography,
  UnstyledButton, useCombobox, useTree, MantineProvider, useMantineColorScheme, Tour, mergeThemeOverrides,
} from '@mantine/core';
import { Calendar, DateInput, DatePicker, DatePickerInput, DateTimePicker, MiniCalendar, MonthPicker, TimePicker, YearPicker } from '@mantine/dates';
import {
  AreaChart, BarChart, BarsList, BubbleChart, BulletChart, CandlestickChart, CompositeChart, DonutChart, FunnelChart,
  GaugeChart, Heatmap, LineChart, PieChart, RadarChart, RadialBarChart, SankeyChart, ScatterChart, Sparkline,
  SunburstChart, Treemap, WaffleChart,
} from '@mantine/charts';
import { Notifications, notifications } from '@mantine/notifications';
import { Spotlight } from '@mantine/spotlight';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { Carousel } from '@mantine/carousel';
import { ModalsProvider } from '@mantine/modals';
import { createRoot, type Root } from 'react-dom/client';
import {
  IconAlertTriangle, IconArrowRight, IconBell, IconBold, IconBook, IconBriefcase, IconCalendar, IconCheck, IconChevronRight,
  IconCircleCheck, IconClock, IconCloudUpload, IconCopy, IconDashboard, IconDots, IconDownload, IconEdit, IconFile,
  IconFileText, IconFolder, IconHome, IconInbox, IconInfoCircle, IconItalic, IconLayoutDashboard, IconLock, IconLogout,
  IconMail, IconMessage, IconMoon, IconPencil, IconPhoto, IconPlus, IconSearch, IconSend, IconSettings, IconShare, IconSparkles,
  IconStar, IconSun, IconTrash, IconUnderline, IconUpload, IconUser, IconUsers, IconX, IconWorld, IconFilter, IconRefresh,
  IconChartBar, IconTicket, IconApi, IconPlayerPlay, IconHistory, IconLink, IconListDetails, IconAlignLeft, IconAlignCenter,
  IconAlignRight, IconCode, IconTag, IconExternalLink, IconArrowUpRight, IconArrowDownRight,
  IconChevronDown, IconRobot, IconEye, IconPin, IconDeviceFloppy, IconBolt, IconCreditCard, IconStarFilled, IconGitPullRequest, IconFileCode, IconShoppingCart,
  IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand, IconSelector,
} from '@tabler/icons-react';
import { DataGrid } from './datagrid';
import { DEMOS2 } from './extras';
import { DEMOS3, PhoneFrame, MobileLayout, MobileHeader, MobileList, MobileListSection, MobileListItem, MobileTabBar, BottomSheet } from './mobile';
import { DEMOS4 } from './patterns';
import { DEMOS_AI } from './ai';
import { DEMOS_WF } from './workflows';
import { useDensity, useMobileLayout } from './platform';
import { AccountMenu, AppearanceButton, AppearancePanel, AppearanceSheet, SchemeToggle, type SchemeChoice } from './appearance';
import type { ColumnDef } from '@tanstack/react-table';
import { flybyteTheme, flybyteCssVariables, FLYBYTE_ACCENTS, FLYBYTE_ACCENT_LIST, type FlybyteAccent } from './theme';

/** Mascot image: the design-system host serves it at /_blob/…; other hosts set window.FLYBYTE_MASCOT_URL. */
const MASCOT_URL: string = (typeof window !== 'undefined' && (window as any).FLYBYTE_MASCOT_URL) || '/_blob/7c11f9332d634a75eae19d378e115ef8';

const S = { stroke: 1.6 };
const I = (C: React.ComponentType<any>, size = 16) => <C size={size} stroke={1.6} />;
/** The Flybyte infinity mark, inlined so it works on every host. `square` gives the app-icon box (size × size); otherwise `size` is the height. Pass `label=""` when a text name sits next to it. */
const LOGO_INNER = `<defs>
    <mask id="infinity-mask">
      <rect width="512" height="300" fill="#000000" />
      <path d="M 206 100 L 306 200 A 70.7107 70.7107 0 1 0 306 100 L 206 200 A 70.7107 70.7107 0 1 1 206 100 Z" fill="none" stroke="#FFFFFF" stroke-width="48" />
    </mask>
  </defs>
  <g mask="url(#infinity-mask)">
    <rect x="0" y="0" width="157" height="300" fill="#2B6CF6" />
    <polygon points="156,150 6,300 156,300" fill="#2155C9" />
    <rect x="156" y="0" width="100" height="150" fill="#5B21B6" />
    <rect x="156" y="150" width="100" height="150" fill="#F85A56" />
    <rect x="256" y="0" width="100" height="150" fill="#F59E0B" />
    <rect x="256" y="150" width="100" height="150" fill="#2155C9" />
    <rect x="356" y="0" width="156" height="300" fill="#7C3AED" />
    <polygon points="356,150 356,0 506,0" fill="#EA7A0C" />
    <polygon points="256,116.06 289.94,150 256,183.94 222.06,150" fill="#7C3AED" />
  </g>`;
let logoSeq = 0;
export function FlybyteMark({ size = 40, square = false, label = 'Flybyte' }: { size?: number; square?: boolean; label?: string }) {
  const id = React.useMemo(() => `fb-mark-${++logoSeq}`, []);
  return (
    <svg viewBox={square ? '58 -48 396 396' : '58 52 396 196'} width={square ? size : Math.round((size * 396) / 196)} height={size}
      role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} focusable="false"
      dangerouslySetInnerHTML={{ __html: LOGO_INNER.split('infinity-mask').join(id) }} />
  );
}
const L = ({ children }: { children: React.ReactNode }) => (
  <Text className="fb-demo-label" size="xs" fw={500} c="var(--fb-dimmed)" mb={6}>{children}</Text>
);
const Row = ({ children, gap = 'sm' }: { children: React.ReactNode; gap?: any }) => <Group gap={gap} align="center" wrap="wrap">{children}</Group>;
const Col = ({ children, gap = 'md' }: { children: React.ReactNode; gap?: any }) => <Stack gap={gap}>{children}</Stack>;
const people = [
  { name: 'Mia Keller', email: 'mia@example.com', role: 'Owner', status: 'Active', initials: 'MK' },
  { name: 'Jonas Weber', email: 'jonas@example.com', role: 'Editor', status: 'Invited', initials: 'JW' },
  { name: 'Lea Fischer', email: 'lea@example.com', role: 'Viewer', status: 'Suspended', initials: 'LF' },
];
const fruitsData = ['Engineering', 'Design', 'Marketing', 'Finance', 'Legal', 'Support', 'Operations'];
const months = [
  { month: 'Jan', visits: 1200, signups: 210, revenue: 4200 }, { month: 'Feb', visits: 1900, signups: 260, revenue: 5100 },
  { month: 'Mar', visits: 1600, signups: 240, revenue: 4800 }, { month: 'Apr', visits: 2400, signups: 330, revenue: 6200 },
  { month: 'May', visits: 2100, signups: 300, revenue: 5900 }, { month: 'Jun', visits: 2800, signups: 410, revenue: 7300 },
];

/* =========================================================== BUTTONS */
function ButtonDemo() {
  return (
    <Col>
      <div><L>Variants — default is secondary, filled is the one primary action per view</L>
        <Row><Button variant="filled">Save changes</Button><Button>Cancel</Button><Button variant="light">Light</Button><Button variant="outline">Outline</Button><Button variant="subtle">Subtle</Button><Button variant="transparent">Transparent</Button></Row></div>
      <div><L>Destructive</L><Row><Button variant="danger-outline">Remove</Button><Button variant="danger">Delete project</Button></Row></div>
      <div><L>Sizes — compact-sm in cards · xs toolbars (default) · sm dialogs · md hero</L>
        <Row><Button size="compact-sm">Edit</Button><Button size="xs">Toolbar</Button><Button size="sm">Dialog</Button><Button size="md" variant="filled">Get started</Button></Row></div>
      <div><L>With icons, loading, disabled, full width</L>
        <Row><Button variant="filled" leftSection={I(IconPlus, 14)}>New item</Button><Button rightSection={I(IconArrowRight, 14)}>Continue</Button><Button loading>Saving</Button><Button disabled>Disabled</Button></Row></div>
      <div><L>Group</L><Button.Group><Button>Day</Button><Button>Week</Button><Button>Month</Button></Button.Group></div>
    </Col>
  );
}
function ActionIconDemo() {
  return (
    <Col>
      <div><L>Variants</L><Row>
        <ActionIcon aria-label="Edit">{I(IconPencil)}</ActionIcon>
        <ActionIcon variant="filled" aria-label="Add">{I(IconPlus)}</ActionIcon>
        <ActionIcon variant="light" aria-label="Star">{I(IconStar)}</ActionIcon>
        <ActionIcon variant="subtle" color="gray" aria-label="More">{I(IconDots)}</ActionIcon>
        <ActionIcon variant="danger-outline" aria-label="Delete">{I(IconTrash)}</ActionIcon>
        <ActionIcon radius="xl" size={32} aria-label="Account">{I(IconUser, 15)}</ActionIcon>
        <ActionIcon loading aria-label="Loading" />
        <ActionIcon disabled aria-label="Disabled">{I(IconLock)}</ActionIcon></Row></div>
      <div><L>Group</L><ActionIcon.Group><ActionIcon aria-label="Bold">{I(IconBold)}</ActionIcon><ActionIcon aria-label="Italic">{I(IconItalic)}</ActionIcon><ActionIcon aria-label="Underline">{I(IconUnderline)}</ActionIcon></ActionIcon.Group></div>
    </Col>
  );
}
function CloseCopyFileDemo() {
  return (
    <Col>
      <div><L>CloseButton</L><Row><CloseButton aria-label="Close" /><CloseButton size="lg" aria-label="Close dialog" /></Row></div>
      <div><L>CopyButton</L><CopyButton value="https://flybyte.io/invite/7f3a">{({ copied, copy }) => <Button leftSection={copied ? I(IconCheck, 14) : I(IconCopy, 14)} onClick={copy}>{copied ? 'Copied' : 'Copy link'}</Button>}</CopyButton></div>
      <div><L>FileButton</L><FileButton onChange={() => {}} accept="image/png,image/jpeg">{(props) => <Button {...props} leftSection={I(IconUpload, 14)}>Upload image...</Button>}</FileButton></div>
      <div><L>UnstyledButton — custom clickable surfaces</L><UnstyledButton className="fb-row" style={{ borderRadius: 4, border: '1px solid var(--fb-border)', minHeight: 44 }}><Group gap="sm">{I(IconFolder)}<Text size="sm">Quarterly reports</Text></Group></UnstyledButton></div>
    </Col>
  );
}
function ToggleButtonDemo() {
  const [modes, setModes] = React.useState({ autopilot: true, yolo: false });
  return (
    <Col>
      <div><L>Text toggles — off / on / disabled</L><Row><Toggle>Auto-save</Toggle><Toggle defaultActive>Live preview</Toggle><Toggle disabled>Offline mode</Toggle></Row></div>
      <div><L>With icon</L><Row>
        <Toggle active={modes.autopilot} onActiveChange={(v) => setModes((m) => ({ ...m, autopilot: v }))}>{I(IconRobot, 14)}Autopilot</Toggle>
        <Toggle active={modes.yolo} onActiveChange={(v) => setModes((m) => ({ ...m, yolo: v }))}>{I(IconBolt, 14)}YOLO</Toggle>
        <Toggle defaultActive>{I(IconEye, 14)}Watch</Toggle></Row></div>
      <div><L>Icon-only (with tooltip)</L><Row>
        <Tooltip label="Pin"><Toggle autoWidth={false} aria-label="Pin" defaultActive>{I(IconPin, 15)}</Toggle></Tooltip>
        <Tooltip label="Favourite"><Toggle autoWidth={false} aria-label="Favourite">{I(IconStar, 15)}</Toggle></Tooltip>
        <Tooltip label="Notifications"><Toggle autoWidth={false} aria-label="Notifications" defaultActive>{I(IconBell, 15)}</Toggle></Tooltip></Row></div>
      <div><L>Compact (in cards and rows)</L><Row><Toggle size="sm">Follow</Toggle><Toggle size="sm" defaultActive>Following</Toggle></Row></div>
    </Col>
  );
}
function SplitBtn({ label, icon, items, filled }: { label: string; icon?: any; items: [string, any, boolean?][]; filled?: boolean }) {
  const v = filled ? 'filled' : 'default';
  return (
    <div className="fb-split">
      <Button variant={v} leftSection={icon ? I(icon, 14) : undefined}>{label}</Button>
      <Menu position="bottom-end" withinPortal={false} transitionProps={{ transition: 'pop-top-right', duration: 150 }}>
        <Menu.Target><Button variant={v} aria-label="More options">{I(IconChevronDown, 14)}</Button></Menu.Target>
        <Menu.Dropdown>
          {items.map(([t, ic, danger], i) => (
            <React.Fragment key={t}>{danger && i > 0 && <Menu.Divider />}<Menu.Item leftSection={I(ic, 14)} color={danger ? 'fbErr' : undefined}>{t}</Menu.Item></React.Fragment>
          ))}
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}
function SplitButtonDemo() {
  return (
    <Col>
      <div><L>Primary (filled) — the view's main action</L><Row>
        <SplitBtn filled label="Send" icon={IconSend} items={[['Schedule send', IconClock], ['Save as draft', IconDeviceFloppy]]} />
        <SplitBtn filled label="Save" icon={IconCheck} items={[['Save and close', IconCheck], ['Save as copy', IconCopy], ['Discard changes', IconTrash, true]]} /></Row></div>
      <div><L>Secondary (default)</L><Row>
        <SplitBtn label="Export" icon={IconDownload} items={[['CSV', IconFile], ['JSON', IconCode], ['PDF', IconFile]]} />
        <SplitBtn label="Run" icon={IconPlayerPlay} items={[['Run with debug log', IconCode], ['Run all', IconPlayerPlay]]} /></Row></div>
      <div><L>Open state — at the right end of a toolbar, menu aligned to the right edge</L>
        <Group justify="flex-end" w={420} pt="xs" style={{ borderTop: '1px solid var(--fb-border)' }}>
        <div className="fb-split">
          <Button variant="filled" leftSection={I(IconSend, 14)}>Send</Button>
          <Menu opened position="bottom-end" withinPortal={false}>
            <Menu.Target><Button variant="filled" aria-label="More options">{I(IconChevronDown, 14)}</Button></Menu.Target>
            <Menu.Dropdown><Menu.Item leftSection={I(IconClock, 14)}>Schedule send</Menu.Item><Menu.Item leftSection={I(IconDeviceFloppy, 14)}>Save as draft</Menu.Item><Menu.Divider /><Menu.Item leftSection={I(IconTrash, 14)} color="fbErr">Discard</Menu.Item></Menu.Dropdown>
          </Menu>
        </div>
        </Group>
      </div>
    </Col>
  );
}
function ToggleToolbarDemo() {
  return (
    <Col>
      <div><L>Toolbar</L>
        <Toolbar withBorder>
          <Toolbar.ToggleGroup type="multiple" defaultValue={['bold']}>
            <Toolbar.ToggleItem value="bold" aria-label="Bold">{I(IconBold)}</Toolbar.ToggleItem>
            <Toolbar.ToggleItem value="italic" aria-label="Italic">{I(IconItalic)}</Toolbar.ToggleItem>
            <Toolbar.ToggleItem value="underline" aria-label="Underline">{I(IconUnderline)}</Toolbar.ToggleItem>
          </Toolbar.ToggleGroup>
          <Toolbar.Divider />
          <Toolbar.ToggleGroup type="single" defaultValue="left">
            <Toolbar.ToggleItem value="left" aria-label="Align left">{I(IconAlignLeft)}</Toolbar.ToggleItem>
            <Toolbar.ToggleItem value="center" aria-label="Align centre">{I(IconAlignCenter)}</Toolbar.ToggleItem>
            <Toolbar.ToggleItem value="right" aria-label="Align right">{I(IconAlignRight)}</Toolbar.ToggleItem>
          </Toolbar.ToggleGroup>
        </Toolbar></div>
      <div><L>Burger</L><Row><Burger aria-label="Open navigation" /><Burger opened aria-label="Close navigation" /></Row></div>
    </Col>
  );
}
function ActionBarDemo() {
  return (
    <Box h={140} pos="relative" style={{ transform: 'translateZ(0)' }}>
      <Text size="sm" c="dimmed">Appears centred at the bottom of the viewport when rows are selected.</Text>
      <ActionBar opened aria-label="Bulk actions" withinPortal={false} position={{ bottom: 12, left: 0, right: 0 }}>
        <Group gap="sm" wrap="nowrap"><Text size="sm" fw={500}>3 selected</Text><ActionBar.Divider /><Button size="compact-sm" leftSection={I(IconDownload, 13)}>Export</Button><Button size="compact-sm" variant="danger-outline" leftSection={I(IconTrash, 13)}>Delete</Button><ActionBar.CloseButton aria-label="Clear selection" /></Group>
      </ActionBar>
    </Box>
  );
}

/* =========================================================== INPUTS */
function TextInputDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <TextInput label="Full name" placeholder="Jane Doe" description="As it appears on invoices." />
      <TextInput label="Email" placeholder="you@example.com" withAsterisk leftSection={I(IconMail, 14)} />
      <TextInput label="Workspace URL" defaultValue="acme" rightSection={<Text size="xs" c="dimmed" pr={8}>.flybyte.io</Text>} rightSectionWidth={84} />
      <TextInput label="Username" defaultValue="j" error="At least 3 characters." />
      <TextInput label="Search" placeholder="Search documents..." leftSection={I(IconSearch, 14)} />
      <TextInput label="Disabled" defaultValue="Read only" disabled />
      <PasswordInput label="Password" defaultValue="correct-horse" />
      <Textarea label="Description" placeholder="What is this project about?" />
    </SimpleGrid>
  );
}
function NumberMaskDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <NumberInput label="Seats" defaultValue={12} min={1} />
      <NumberInput label="Price" defaultValue={1490} prefix="CHF " thousandSeparator="'" decimalScale={2} />
      <MaskInput label="IBAN" mask="CH99 9999 9999 9999 9999 9" placeholder="CH00 0000 0000 0000 0000 0" />
      <PhoneInput label="Phone" defaultCountry="CH" />
      <div><Input.Label>Verification code</Input.Label><PinInput length={6} type="number" /></div>
      <NumberInput label="Inline sentence" defaultValue={30} w={80} />
    </SimpleGrid>
  );
}
function SelectDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <Select label="Department" placeholder="— choose —" data={fruitsData} defaultValue="Design" />
      <Select label="Searchable" placeholder="Type to filter..." data={fruitsData} searchable nothingFoundMessage="Nothing found" />
      <MultiSelect label="Teams" data={fruitsData} defaultValue={['Design', 'Finance']} clearable />
      <Autocomplete label="City" placeholder="Start typing" data={['Zürich', 'Basel', 'Bern', 'Geneva', 'Lausanne']} />
      <TagsInput label="Tags" defaultValue={['urgent', 'billing']} />
      <NativeSelect label="Native select (forms, mobile)" data={['Weekly', 'Monthly', 'Yearly']} />
    </SimpleGrid>
  );
}
function SelectOpenDemo() {
  return (
    <Box h={250} maw={360}>
      <Select label="Assignee" placeholder="— choose a person —" data={people.map((p) => p.name)} defaultValue="Jonas Weber" searchable dropdownOpened comboboxProps={{ withinPortal: false }} />
    </Box>
  );
}
function CascaderTreeSelectDemo() {
  const tree = [{ value: 'docs', label: 'Documents', children: [{ value: 'contracts', label: 'Contracts' }, { value: 'invoices', label: 'Invoices' }] }, { value: 'media', label: 'Media', children: [{ value: 'photos', label: 'Photos' }] }];
  return (
    <SimpleGrid cols={2} spacing="md">
      <Cascader label="Location" data={[{ value: 'ch', label: 'Switzerland', children: [{ value: 'zh', label: 'Zürich' }, { value: 'be', label: 'Bern' }] }, { value: 'de', label: 'Germany', children: [{ value: 'by', label: 'Bavaria' }] }] as any} defaultValue={['ch', 'zh']} />
      <TreeSelect label="Folder" data={tree} defaultValue="invoices" />
      <Mentions label="Comment with mentions" placeholder="Type @ to mention someone" />
      <PillsInput label="PillsInput"><Pill.Group><Pill withRemoveButton>Design</Pill><Pill withRemoveButton>Finance</Pill><PillsInput.Field placeholder="Add team" /></Pill.Group></PillsInput>
    </SimpleGrid>
  );
}
function ComboboxDemo() {
  const combobox = useCombobox({ opened: true } as any);
  const [value, setValue] = useState<string | null>('Owner');
  const [search, setSearch] = useState('');
  const roles = ['Owner', 'Admin', 'Editor', 'Viewer'].filter((r) => r.toLowerCase().includes(search.toLowerCase()));
  return (
    <Box h={240} maw={320}>
      <Combobox store={combobox} withinPortal={false} onOptionSubmit={(v) => setValue(v)}>
        <Combobox.Target><Button rightSection={I(IconChevronRight, 13)} fullWidth justify="space-between">{value}</Button></Combobox.Target>
        <Combobox.Dropdown>
          <Combobox.Search value={search} onChange={(e) => setSearch(e.currentTarget.value)} placeholder="Type to filter..." leftSection={I(IconSearch, 13)} />
          <Combobox.Options aria-label="Roles">{roles.map((r) => <Combobox.Option value={r} key={r} active={r === value}><Group gap={8}>{r === value ? I(IconCheck, 13) : <Box w={13} />}{r}</Group></Combobox.Option>)}</Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
    </Box>
  );
}
const ROLES_MULTI = ['Owner', 'Admin', 'Editor', 'Reviewer', 'Viewer', 'Guest'];
function MultiCombo({ display, initial }: { display: 'badges' | 'text'; initial: string[] }) {
  const combobox = useCombobox({ opened: true } as any);
  const [value, setValue] = useState<string[]>(initial);
  const [search, setSearch] = useState('');
  const toggle = (v: string) => setValue((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));
  const opts = ROLES_MULTI.filter((r) => r.toLowerCase().includes(search.toLowerCase()));
  const placeholder = <Text size="sm" c="var(--mantine-color-placeholder)">— choose —</Text>;
  const target = (
    <InputBase component="div" pointer aria-label="Roles" rightSection={I(IconChevronDown, 13)} rightSectionPointerEvents="none" onClick={() => combobox.toggleDropdown()}
      styles={{ input: { height: 'auto', minHeight: 30, paddingBlock: 3, display: 'flex', alignItems: 'center' } }}>
      {!value.length ? placeholder : display === 'badges'
        ? <Group gap={4}>{value.map((v) => <Badge key={v} size="sm" variant="default" rightSection={<CloseButton size={14} aria-label={`Remove ${v}`} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); toggle(v); }} />}>{v}</Badge>)}</Group>
        : <Text size="sm" truncate>{value.join(', ')}</Text>}
    </InputBase>
  );
  return (
    <Combobox store={combobox} withinPortal={false} onOptionSubmit={toggle}>
      <Combobox.Target>{target}</Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Search value={search} onChange={(e) => setSearch(e.currentTarget.value)} placeholder="Type to filter..." leftSection={I(IconSearch, 13)} />
        <Combobox.Options aria-label="Roles" aria-multiselectable>
          {opts.map((r) => <Combobox.Option value={r} key={r} active={value.includes(r)}><Group gap={8}><Checkbox.Indicator checked={value.includes(r)} size="xs" aria-hidden />{r}</Group></Combobox.Option>)}
        </Combobox.Options>
        <Combobox.Footer><Group justify="space-between"><Text size="xs" c="dimmed">{value.length} selected</Text><Anchor component="button" size="xs" onClick={() => setValue([])}>Clear</Anchor></Group></Combobox.Footer>
      </Combobox.Dropdown>
    </Combobox>
  );
}
function ComboboxMultiDemo() {
  return (
    <SimpleGrid cols={2} spacing="xl" maw={720}>
      <Box h={330}><L>Selected values as badges</L><MultiCombo display="badges" initial={['Admin', 'Editor']} /></Box>
      <Box h={330}><L>Selected values as comma-separated text</L><MultiCombo display="text" initial={['Admin', 'Editor', 'Reviewer']} /></Box>
    </SimpleGrid>
  );
}
/* ---------- Input groups (addons) and input sections ---------- */
const CURRENCIES = ['CHF', 'EUR', 'USD', 'GBP', 'JPY'];
const COUNTRIES = [{ value: 'CH', label: '🇨🇭 +41' }, { value: 'DE', label: '🇩🇪 +49' }, { value: 'AT', label: '🇦🇹 +43' }, { value: 'US', label: '🇺🇸 +1' }, { value: 'GB', label: '🇬🇧 +44' }];
/** Flybyte input group: segments share one border; addons are text or icons, inputs and selects go borderless inside. */
function IG({ label, description, error, children }: { label?: string; description?: string; error?: string; children: React.ReactNode }) {
  return (
    <Input.Wrapper label={label} description={description} error={error}>
      <div className="fb-ig" data-error={error ? true : undefined}>{children}</div>
    </Input.Wrapper>
  );
}
const Addon = ({ children, mono }: { children: React.ReactNode; mono?: boolean }) => <span className="fb-ig-addon" data-mono={mono || undefined}>{children}</span>;
function InputGroupDemo() {
  return (
    <SimpleGrid cols={2} spacing="md" verticalSpacing="md">
      <IG label="Amount">
        <NumberInput aria-label="Amount" placeholder="0.00" decimalScale={2} fixedDecimalScale thousandSeparator="’" defaultValue={1250} />
        <Select aria-label="Currency" data={CURRENCIES} defaultValue="CHF" w={88} allowDeselect={false} />
      </IG>
      <IG label="Website">
        <Addon mono>https://</Addon><TextInput aria-label="Website" placeholder="flybyte.io" ff="monospace" />
      </IG>
      <IG label="Email address" description="Domain as free text">
        <TextInput aria-label="Name" placeholder="name" /><Addon>@</Addon><TextInput aria-label="Domain" placeholder="example.com" />
      </IG>
      <IG label="Email address" description="Domain from a list">
        <TextInput aria-label="Name" placeholder="name" defaultValue="jane" /><Addon>@</Addon>
        <Select aria-label="Domain" data={['flybyte.io', 'flybyte.ch', 'example.com']} defaultValue="flybyte.io" w={150} allowDeselect={false} />
      </IG>
      <IG label="Phone">
        <Select aria-label="Country code" data={COUNTRIES} defaultValue="CH" w={104} allowDeselect={false} />
        <TextInput aria-label="Phone number" placeholder="79 123 45 67" />
      </IG>
      <IG label="Username">
        <Addon>{I(IconUser, 14)}</Addon><TextInput aria-label="Username" placeholder="Username" />
      </IG>
      <IG label="Price">
        <Addon>{I(IconClock, 14)}</Addon><Addon>{I(IconStar, 14)}</Addon><TextInput aria-label="Price" placeholder="Price" /><Addon>$</Addon><Addon>.00</Addon>
      </IG>
      <IG label="Keyword">
        <TextInput aria-label="Keyword" placeholder="Keyword" /><ActionIcon variant="subtle" aria-label="Search">{I(IconSearch, 15)}</ActionIcon>
      </IG>
      <IG label="Vote">
        <ActionIcon variant="subtle" aria-label="Accept">{I(IconCheck, 15)}</ActionIcon><TextInput aria-label="Vote" placeholder="Vote" /><ActionIcon variant="subtle" aria-label="Reject">{I(IconX, 15)}</ActionIcon>
      </IG>
      <IG label="Subdomain" error="This subdomain is taken.">
        <TextInput aria-label="Subdomain" defaultValue="acme" ff="monospace" /><Addon mono>.flybyte.io</Addon>
      </IG>
    </SimpleGrid>
  );
}
function InputSectionsDemo() {
  const [card, setCard] = useState('4352');
  return (
    <SimpleGrid cols={2} spacing="md" verticalSpacing="md">
      <TextInput label="Search" placeholder="Search for everything" leftSection={I(IconSearch, 14)} rightSection={<Kbd size="xs">⌘K</Kbd>} rightSectionWidth={48} />
      <TextInput label="Loading" placeholder="Processing…" readOnly leftSection={null} rightSection={<Loader size={14} />} />
      <TextInput label="Card (clearable)" value={card} onChange={(e) => setCard(e.currentTarget.value)} leftSection={I(IconCreditCard, 14)}
        rightSection={card ? <CloseButton size="sm" aria-label="Clear" onClick={() => setCard('')} /> : null} />
      <PasswordInput label="Password" defaultValue="supersecret" leftSection={I(IconLock, 14)} />
      <TextInput label="In-field units" placeholder="In label" className="fb-sections-divided" leftSection="$" rightSection=".00" />
      <TextInput label="Email" placeholder="you@example.com" leftSection={I(IconMail, 14)} rightSection={<ActionIcon variant="subtle" size="sm" aria-label="Send">{I(IconSend, 13)}</ActionIcon>} />
    </SimpleGrid>
  );
}

/* ---------- Sidebar (expanded ↔ icons only) ---------- */
type SideItem = { key: string; label: string; icon: any; count?: number; children?: { key: string; label: string }[] };
const SIDE_SECTIONS: { label: string; action?: boolean; items: SideItem[] }[] = [
  { label: 'Navigation', items: [{ key: 'home', label: 'Home', icon: IconHome }, { key: 'inbox', label: 'Inbox', icon: IconInbox, count: 12 }, { key: 'search', label: 'Search', icon: IconSearch }, { key: 'notifications', label: 'Notifications', icon: IconBell, count: 3 }] },
  { label: 'Projects', action: true, items: [
    { key: 'analytics', label: 'Analytics', icon: IconChartBar, children: [{ key: 'overview', label: 'Overview' }, { key: 'reports', label: 'Reports' }, { key: 'realtime', label: 'Real-time' }] },
    { key: 'team', label: 'Team', icon: IconUsers }, { key: 'calendar', label: 'Calendar', icon: IconCalendar },
    { key: 'documents', label: 'Documents', icon: IconFolder, children: [{ key: 'shared', label: 'Shared with me' }, { key: 'recent', label: 'Recent' }] }] },
  { label: 'Billing', items: [{ key: 'payments', label: 'Payments', icon: IconCreditCard }, { key: 'orders', label: 'Orders', icon: IconShoppingCart }, { key: 'subs', label: 'Subscriptions', icon: IconStar }] },
];
/** App sidebar: workspace switcher, labelled sections, collapsible groups, counts, user footer. Collapses to a 56px icon rail with tooltips; groups then open as flyout menus. */
function Sidebar({ collapsed }: { collapsed: boolean }) {
  const [active, setActive] = useState('overview');
  const [open, setOpen] = useState<Record<string, boolean>>({ analytics: true });
  const isActive = (it: SideItem) => it.key === active || !!it.children?.some((c) => c.key === active);
  return (
    <nav className="fb-sidebar" data-collapsed={collapsed || undefined} aria-label="Main">
      <UnstyledButton className="fb-side-head">
        <span className="fb-side-logo">A</span>
        {!collapsed && <><Text fw={700} size="sm" style={{ flex: 1 }}>Acme Inc</Text>{I(IconSelector, 14)}</>}
      </UnstyledButton>
      <ScrollArea className="fb-side-body" scrollbarSize={6} type="hover">
        {SIDE_SECTIONS.map((sec) => (
          <div key={sec.label} className="fb-side-section">
            {collapsed ? <div className="fb-side-rule" /> : (
              <Group justify="space-between" className="fb-side-label"><span>{sec.label}</span>
                {sec.action && <ActionIcon variant="subtle" size="xs" aria-label={`New ${sec.label.toLowerCase().replace(/s$/, '')}`}>{I(IconPlus, 13)}</ActionIcon>}</Group>
            )}
            {sec.items.map((it) => collapsed ? (
              it.children ? (
                <Menu key={it.key} position="right-start" offset={10} trigger="click-hover">
                  <Menu.Target><UnstyledButton className="fb-side-icon" data-active={isActive(it) || undefined} aria-label={it.label}>{I(it.icon, 18)}</UnstyledButton></Menu.Target>
                  <Menu.Dropdown><Menu.Label>{it.label}</Menu.Label>{it.children.map((c) => <Menu.Item key={c.key} onClick={() => setActive(c.key)} fw={c.key === active ? 600 : undefined}>{c.label}</Menu.Item>)}</Menu.Dropdown>
                </Menu>
              ) : (
                <Tooltip key={it.key} label={it.count ? `${it.label} · ${it.count}` : it.label} position="right" offset={10}>
                  <UnstyledButton className="fb-side-icon" data-active={isActive(it) || undefined} aria-label={it.label} onClick={() => setActive(it.key)}>
                    <Indicator disabled={!it.count} size={7} offset={2} color="fbNeutral">{I(it.icon, 18)}</Indicator>
                  </UnstyledButton>
                </Tooltip>
              )
            ) : it.children ? (
              <NavLink component="button" key={it.key} label={it.label} leftSection={I(it.icon, 16)} opened={!!open[it.key]} onChange={(o) => setOpen((x) => ({ ...x, [it.key]: o }))}
                rightSection={I(IconChevronRight, 14)} childrenOffset={22} className="fb-side-link">
                {it.children.map((c) => <NavLink key={c.key} label={c.label} active={c.key === active} onClick={() => setActive(c.key)} className="fb-side-link" />)}
              </NavLink>
            ) : (
              <NavLink key={it.key} label={it.label} leftSection={I(it.icon, 16)} active={it.key === active} onClick={() => setActive(it.key)} className="fb-side-link"
                rightSection={it.count ? <Badge size="sm" variant="default">{it.count}</Badge> : undefined} />
            ))}
          </div>
        ))}
      </ScrollArea>
      <UnstyledButton className="fb-side-foot" aria-haspopup="menu" {...(collapsed ? { 'aria-label': 'John Doe, account' } : {})}>
        <Avatar size={26} radius="xl" aria-hidden>JD</Avatar>{!collapsed && <Text size="sm" fw={500}>John Doe</Text>}
      </UnstyledButton>
    </nav>
  );
}
function SidebarDemo() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="fb-sidebar-demo">
      <Sidebar collapsed={collapsed} />
      <div className="fb-sidebar-main">
        <Group className="fb-sidebar-top" gap="xs">
          <Tooltip label={collapsed ? 'Expand sidebar' : 'Collapse to icons'} withinPortal={false}>
            <ActionIcon variant="subtle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>
              {I(collapsed ? IconLayoutSidebarLeftExpand : IconLayoutSidebarLeftCollapse, 17)}</ActionIcon>
          </Tooltip>
          <Text size="sm" c="dimmed">Analytics › Overview</Text>
        </Group>
        <Stack p="md" gap="md" style={{ flex: 1 }}><Box className="fb-skel-block" h={150} /><Box className="fb-skel-block" style={{ flex: 1 }} /></Stack>
      </div>
    </div>
  );
}

const PERMS = ['Read', 'Write', 'Delete'];
/** "Select all": the parent is checked when all children are, indeterminate when some are, unchecked when none are. */
function SelectAllCheckbox() {
  const [on, setOn] = useState<string[]>(['Read']);
  const all = on.length === PERMS.length, some = on.length > 0 && !all;
  return (
    <Stack gap={6}>
      <Checkbox label="All permissions" checked={all} indeterminate={some} aria-checked={some ? 'mixed' : all} onChange={() => setOn(all ? [] : PERMS)} />
      {/* 22px = checkbox (16) + its label gap (6): children line up with the parent's label */}
      {/* eslint-disable-next-line flybyte/spacing-scale */}
      <Stack gap={6} pl={22}>{PERMS.map((x) => <Checkbox key={x} label={x} checked={on.includes(x)} onChange={(e) => { const checked = e.currentTarget.checked; setOn((c) => checked ? [...c, x] : c.filter((y) => y !== x)); }} />)}</Stack>
    </Stack>
  );
}
type Tri = 'unchecked' | 'checked' | 'indeterminate';
/** Click order for opt-in tri-state checkboxes: checked → unchecked → indeterminate → checked → … */
const TRI_NEXT: Record<Tri, Tri> = { checked: 'unchecked', unchecked: 'indeterminate', indeterminate: 'checked' };
/**
 * Flybyte checkbox with an opt-in third state. Without `allowIndeterminate` it is a normal two-state checkbox.
 * With it, each click cycles checked → unchecked → indeterminate → checked. `meaning` labels the current state.
 */
function FbCheckbox({ label, allowIndeterminate, defaultValue = 'unchecked', meaning }: { label: string; allowIndeterminate?: boolean; defaultValue?: Tri; meaning?: Record<Tri, string> }) {
  const [v, setV] = useState<Tri>(defaultValue);
  const next = () => setV(allowIndeterminate ? TRI_NEXT[v] : v === 'checked' ? 'unchecked' : 'checked');
  return (
    <Group gap="xs">
      <Checkbox label={label} checked={v === 'checked'} indeterminate={v === 'indeterminate'} aria-checked={v === 'indeterminate' ? 'mixed' : v === 'checked'} onChange={next} />
      {meaning && <Badge size="sm" variant="default">{meaning[v]}</Badge>}
    </Group>
  );
}
/* ---------- DataGrid examples ---------- */
function seeded(seed: number) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
const PEOPLE = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams', 'Charlie Brown', 'Diana Prince', 'Evan Davis', 'Fiona Garcia', 'George Miller', 'Hana Keller', 'Luca Rossi', 'Mia Weber'];
const PROJECTS = ['Website Redesign', 'Mobile App Development', 'Marketing Campaign', 'Database Migration', 'Security Audit', 'Customer Portal', 'Content Management System', 'API Integration', 'Analytics Dashboard', 'Billing Revamp', 'Onboarding Flow', 'Search Upgrade', 'Data Warehouse', 'Design System', 'Support Chatbot'];
const STATUSES = ['Active', 'Pending', 'Completed', 'Inactive'];
const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
const CATEGORIES = ['Design', 'Development', 'Marketing', 'Infrastructure', 'Security', 'Analytics'];
const STATUS_COLOR: Record<string, string> = { Active: 'fbOk', Pending: 'fbWarn', Completed: 'fbInfo', Inactive: 'fbErr' };
const PRIORITY_COLOR: Record<string, string> = { Critical: 'var(--fb-err)', High: 'var(--fb-warn)', Medium: 'var(--fb-info)', Low: 'var(--fb-ok)' };
const AVATAR_HUES = [210, 260, 330, 20, 150, 190, 45, 290, 0, 120, 230, 170];
/** Tiny generated portrait (SVG data URI) so the image cell renders without network access. */
function portrait(i: number) {
  const h = AVATAR_HUES[i % AVATAR_HUES.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h},70%,72%)'/><stop offset='1' stop-color='hsl(${(h + 40) % 360},60%,45%)'/></linearGradient></defs><rect width='40' height='40' fill='url(#g)'/><circle cx='20' cy='16' r='7' fill='hsla(0,0%,100%,.85)'/><path d='M6 40c2-9 8-13 14-13s12 4 14 13z' fill='hsla(0,0%,100%,.85)'/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
type ProjectRow = { id: string; assignee: number; project: string; status: string; priority: string; progress: number; category: string; due: string; budget: number; hours: number; rating: number };
function makeProjects(n: number, seed = 7): ProjectRow[] {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(2026, 11, 1 + Math.floor(r() * 120));
    return { id: `P-${1001 + i}`, assignee: i % PEOPLE.length, project: PROJECTS[i % PROJECTS.length] + (i >= PROJECTS.length ? ` ${Math.floor(i / PROJECTS.length) + 1}` : ''),
      status: STATUSES[Math.floor(r() * 4)], priority: PRIORITIES[Math.floor(r() * 4)], progress: Math.round(r() * 20) * 5, category: CATEGORIES[Math.floor(r() * 6)],
      due: d.toISOString().slice(0, 10), budget: Math.round(r() * 24 + 2) * 5000, hours: Math.round(r() * 160), rating: 1 + Math.floor(r() * 5) };
  });
}
const fmtDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtMoney = (v: number) => `CHF ${v.toLocaleString('de-CH', { minimumFractionDigits: 2 })}`;
const Stars = ({ n }: { n: number }) => <Group gap={2} wrap="nowrap" role="img" aria-label={`${n} of 5 stars`}>{Array.from({ length: 5 }, (_, i) => i < n ? <IconStarFilled key={i} size={14} className="fb-star" /> : <IconStar key={i} size={14} className="fb-star-off" />)}</Group>;
const PROJECT_COLUMNS: ColumnDef<ProjectRow, any>[] = [
  { accessorKey: 'assignee', size: 190, meta: { label: 'Assignee', filter: { type: 'select', options: PEOPLE } }, sortingFn: (a, b) => PEOPLE[a.original.assignee].localeCompare(PEOPLE[b.original.assignee]),
    filterFn: (row, _id, f: any) => !f?.values?.length || f.values.includes(PEOPLE[row.original.assignee]), header: 'Assignee',
    cell: ({ row }) => <Group gap={8} wrap="nowrap"><Avatar src={portrait(row.original.assignee)} size={26} radius="xl" alt="" /><Text size="sm" truncate>{PEOPLE[row.original.assignee]}</Text></Group> },
  { accessorKey: 'project', size: 230, header: 'Project name', meta: { label: 'Project name', filter: { type: 'text' }, edit: { mode: 'dblclick', type: 'text' }, locked: true }, cell: (c) => <Text size="sm" truncate>{c.getValue()}</Text> },
  { accessorKey: 'status', size: 130, header: 'Status', meta: { label: 'Status', filter: { type: 'select', options: STATUSES }, edit: { mode: 'dblclick', type: 'select', options: STATUSES } },
    cell: (c) => <Badge variant="light" color={STATUS_COLOR[c.getValue()]} tt="none">{c.getValue()}</Badge> },
  { accessorKey: 'priority', size: 120, header: 'Priority', meta: { label: 'Priority', filter: { type: 'select', options: PRIORITIES } }, sortingFn: (a, b) => PRIORITIES.indexOf(a.original.priority) - PRIORITIES.indexOf(b.original.priority),
    cell: (c) => <Group gap={8} wrap="nowrap"><span className="fb-grid-dot" style={{ background: PRIORITY_COLOR[c.getValue()] }} /><Text size="sm">{c.getValue()}</Text></Group> },
  { accessorKey: 'progress', size: 160, header: 'Progress', meta: { label: 'Progress', filter: { type: 'number' } },
    cell: (c) => <Group gap={8} wrap="nowrap" w="100%"><Progress value={c.getValue()} size="sm" style={{ flex: 1 }} aria-label="Progress" /><Text size="xs" c="dimmed" w={34} ta="right" ff="monospace">{c.getValue()}%</Text></Group> },
  { accessorKey: 'category', size: 160, header: 'Category', meta: { label: 'Category', filter: { type: 'select', options: CATEGORIES } }, cell: (c) => <Badge variant="default" radius="sm" tt="none" fw={500}>{c.getValue()}</Badge> },
  { accessorKey: 'due', size: 130, header: 'Due', meta: { label: 'Due date', filter: { type: 'text' } }, cell: (c) => <Text size="sm" c={c.getValue() < '2027-01-01' ? 'var(--fb-err)' : undefined}>{fmtDate(c.getValue())}</Text> },
  { accessorKey: 'budget', size: 160, header: 'Budget', meta: { label: 'Budget', align: 'right', filter: { type: 'number', prefix: 'CHF' }, edit: { mode: 'dblclick', type: 'number', prefix: 'CHF', min: 0 } },
    cell: (c) => <Text size="sm" ff="monospace" className="fb-num">{fmtMoney(c.getValue())}</Text> },
  { accessorKey: 'hours', size: 120, header: 'Hours', meta: { label: 'Hours (editable)', align: 'right', filter: { type: 'number' }, edit: { mode: 'always', type: 'number', min: 0, max: 999 } } },
  { accessorKey: 'rating', size: 120, header: 'Rating', meta: { label: 'Rating', filter: { type: 'number' } }, cell: (c) => <Stars n={c.getValue()} /> },
];
const SPARK = (seed: number) => { const r = seeded(seed); return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({ day: d, hours: Math.round(r() * 9) })); };
function ProjectDetail({ p, onSave }: { p: ProjectRow; onSave: (notes: string) => void }) {
  const [notes, setNotes] = useState('');
  return (
    <SimpleGrid cols={2} spacing="lg">
      <Stack gap="xs">
        <Text size="sm" fw={600}>Edit {p.project}</Text>
        <Group grow><Select label="Owner" data={PEOPLE} defaultValue={PEOPLE[p.assignee]} size="xs" /><DateInput label="Due date" defaultValue={p.due} size="xs" valueFormat="DD MMM YYYY" /></Group>
        <Textarea label="Notes" placeholder="What changed?" size="xs" autosize minRows={2} value={notes} onChange={(e) => setNotes(e.currentTarget.value)} />
        <Group justify="flex-end" gap="xs"><Button size="xs">Cancel</Button><Button size="xs" variant="filled" onClick={() => onSave(notes)}>Save</Button></Group>
      </Stack>
      <Stack gap="xs">
        <Text size="sm" fw={600}>Hours logged this week</Text>
        <AreaChart h={150} data={SPARK(p.hours)} dataKey="day" series={[{ name: 'hours', color: 'var(--fb-primary)' }]} curveType="monotone" withDots={false} gridAxis="y" tickLine="none" />
      </Stack>
    </SimpleGrid>
  );
}
function DataGridDemo() {
  const [rows, setRows] = useState(() => makeProjects(87));
  const [numbers, setNumbers] = useState(true);
  const edit = (id: string, col: string, v: unknown) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [col]: v } : r)));
  return (
    <Stack gap="sm">
      <Group gap="lg"><Switch size="sm" label="Row numbers" checked={numbers} onChange={(e) => setNumbers(e.currentTarget.checked)} />
        <Text size="xs" c="dimmed">Double-click Project name, Status or Budget to edit · Hours are always editable · expand a row for its detail view · drag header edges to resize</Text></Group>
      <DataGrid data={rows} columns={PROJECT_COLUMNS} getRowId={(r) => r.id} rowNumbers={numbers} selectable mode="pagination" pageSize={20} maxHeight={560}
        onCellEdit={edit} renderDetail={(row) => <ProjectDetail p={row.original} onSave={() => row.toggleExpanded(false)} />}
        actionsWidth={210}
        rowActions={() => <><Button size="compact-sm">View</Button><Button size="compact-sm" variant="filled">Edit</Button><Button size="compact-sm" variant="danger">Delete</Button></>}
        toolbar={(sel) => sel.length ? <Button variant="danger-outline" leftSection={I(IconTrash, 14)} onClick={() => setRows((rs) => rs.filter((r) => !sel.some((x) => x.id === r.id)))}>Delete {sel.length}</Button> : null} />
    </Stack>
  );
}

type TaskRow = { id: string; name: string; owner: number; status: string; progress: number; hours: number; due: string; children?: TaskRow[] };
function makeTree(start: number, count: number): TaskRow[] {
  const r = seeded(start + 3);
  return Array.from({ length: count }, (_, k) => {
    const i = start + k; const pid = `T-${100 + i}`;
    const tasks = (prefix: string, n: number, depth: number): TaskRow[] => Array.from({ length: n }, (_, j) => {
      const id = `${prefix}.${j + 1}`;
      return { id, name: depth === 1 ? ['Planning', 'Build', 'Review', 'Launch'][j % 4] : ['Draft spec', 'Implement', 'Write tests', 'QA pass'][j % 4], owner: Math.floor(r() * PEOPLE.length),
        status: STATUSES[Math.floor(r() * 4)], progress: Math.round(r() * 20) * 5, hours: Math.round(r() * 40), due: new Date(2027, 0, 5 + Math.floor(r() * 90)).toISOString().slice(0, 10),
        children: depth < 2 && r() > 0.35 ? tasks(id, 2 + Math.floor(r() * 2), depth + 1) : undefined };
    });
    const children = tasks(pid, 2 + Math.floor(r() * 3), 1);
    return { id: pid, name: PROJECTS[i % PROJECTS.length], owner: i % PEOPLE.length, status: STATUSES[i % 4], progress: Math.round(children.reduce((a, c) => a + c.progress, 0) / children.length),
      hours: children.reduce((a, c) => a + c.hours, 0), due: new Date(2027, 2, 1 + (i % 28)).toISOString().slice(0, 10), children };
  });
}
const TREE_COLUMNS: ColumnDef<TaskRow, any>[] = [
  { accessorKey: 'name', size: 300, header: 'Name', meta: { label: 'Name', filter: { type: 'text' }, locked: true }, cell: ({ row, getValue }) => <Text size="sm" fw={row.depth === 0 ? 600 : 400} truncate>{getValue()}</Text> },
  { accessorKey: 'id', size: 110, header: 'ID', meta: { label: 'ID' }, cell: (c) => <Text size="xs" ff="monospace" c="dimmed">{c.getValue()}</Text> },
  { accessorKey: 'owner', size: 180, header: 'Owner', meta: { label: 'Owner' }, cell: (c) => <Group gap={8} wrap="nowrap"><Avatar src={portrait(c.getValue())} size={22} radius="xl" alt="" /><Text size="sm" truncate>{PEOPLE[c.getValue()]}</Text></Group> },
  { accessorKey: 'status', size: 130, header: 'Status', meta: { label: 'Status', filter: { type: 'select', options: STATUSES } }, cell: (c) => <Badge variant="light" color={STATUS_COLOR[c.getValue()]} tt="none">{c.getValue()}</Badge> },
  { accessorKey: 'progress', size: 170, header: 'Progress', meta: { label: 'Progress', filter: { type: 'number' } }, cell: (c) => <Group gap={8} wrap="nowrap" w="100%"><Progress value={c.getValue()} size="sm" style={{ flex: 1 }} aria-label="Progress" /><Text size="xs" c="dimmed" w={34} ta="right" ff="monospace">{c.getValue()}%</Text></Group> },
  { accessorKey: 'hours', size: 100, header: 'Hours', meta: { label: 'Hours', align: 'right', filter: { type: 'number' } }, cell: (c) => <Text size="sm" ff="monospace">{c.getValue()}</Text> },
  { accessorKey: 'due', size: 130, header: 'Due', meta: { label: 'Due date' }, cell: (c) => <Text size="sm">{fmtDate(c.getValue())}</Text> },
];
function DataGridTreeDemo() {
  const TOTAL = 60, BATCH = 15;
  const [rows, setRows] = useState<TaskRow[]>(() => makeTree(0, BATCH));
  const [loading, setLoading] = useState(false);
  const loadMore = React.useCallback(() => {
    setLoading(true);
    setTimeout(() => { setRows((rs) => [...rs, ...makeTree(rs.length, BATCH)]); setLoading(false); }, 900);
  }, []);
  return (
    <DataGrid data={rows} columns={TREE_COLUMNS} getRowId={(r) => r.id} getSubRows={(r) => r.children} rowNumbers mode="infinite" total={TOTAL}
      hasMore={rows.length < TOTAL} loading={loading} onLoadMore={loadMore} maxHeight={430}
      actionsWidth={84} rowActions={() => <><Tooltip label="Open"><ActionIcon variant="subtle" aria-label="Open">{I(IconExternalLink, 15)}</ActionIcon></Tooltip>
        <Menu position="bottom-end"><Menu.Target><ActionIcon variant="subtle" aria-label="More actions">{I(IconDots, 15)}</ActionIcon></Menu.Target>
          <Menu.Dropdown><Menu.Item leftSection={I(IconEdit, 14)}>Edit</Menu.Item><Menu.Item leftSection={I(IconCopy, 14)}>Duplicate</Menu.Item><Menu.Divider /><Menu.Item leftSection={I(IconTrash, 14)} color="fbErr">Delete</Menu.Item></Menu.Dropdown></Menu></>} />
  );
}

function CheckboxDemo() {
  return (
    <Col>
      <div><L>States — unchecked, checked, indeterminate (third state), disabled, error</L>
        <Row gap="lg"><Checkbox label="Unchecked" /><Checkbox label="Checked" defaultChecked /><Checkbox label="Indeterminate" indeterminate /><Checkbox label="Disabled" disabled /><Checkbox label="Disabled checked" disabled defaultChecked /><Checkbox label="Disabled mixed" disabled indeterminate /><Checkbox label="Error" error="Required" /></Row></div>
      <SimpleGrid cols={2} spacing="xl">
        <div><L>Select all — parent shows the mixed state</L><SelectAllCheckbox /></div>
        <div><L>Opt-in tri-state — click: checked → unchecked → indeterminate</L><Stack gap="sm">
          <FbCheckbox label="Has attachments" allowIndeterminate defaultValue="checked" meaning={{ unchecked: 'Without attachments', checked: 'With attachments', indeterminate: 'Any' }} />
          <FbCheckbox label="Can publish" allowIndeterminate defaultValue="indeterminate" meaning={{ unchecked: 'Denied', checked: 'Allowed', indeterminate: 'Inherited from team' }} />
          <FbCheckbox label="Send a copy to me (normal, two states)" defaultValue="checked" />
        </Stack></div>
      </SimpleGrid>
      <Checkbox.Group label="Notify me about" defaultValue={['comments']}><Group mt={6}><Checkbox value="comments" label="Comments" /><Checkbox value="mentions" label="Mentions" /><Checkbox value="releases" label="Releases" /></Group></Checkbox.Group>
      <SimpleGrid cols={2}><CheckboxCard defaultChecked p="md"><Group><Checkbox.Indicator /><div><Text fw={600} size="sm">Daily digest</Text><Text size="xs" c="dimmed">One email at 8:00</Text></div></Group></CheckboxCard>
        <CheckboxCard p="md"><Group><Checkbox.Indicator /><div><Text fw={600} size="sm">Instant</Text><Text size="xs" c="dimmed">Every event, as it happens</Text></div></Group></CheckboxCard></SimpleGrid>
    </Col>
  );
}
function RadioDemo() {
  return (
    <Col>
      <Radio.Group label="Billing period" defaultValue="year"><Group mt={6}><Radio value="month" label="Monthly" /><Radio value="year" label="Yearly" /><Radio value="custom" label="Custom" disabled /></Group></Radio.Group>
      <Radio.Group defaultValue="pro"><SimpleGrid cols={2}>
        <RadioCard value="team" p="md"><Group><Radio.Indicator /><div><Text fw={600} size="sm">Team</Text><Text size="xs" c="dimmed">Up to 10 people</Text></div></Group></RadioCard>
        <RadioCard value="pro" p="md"><Group><Radio.Indicator /><div><Text fw={600} size="sm">Business</Text><Text size="xs" c="dimmed">Unlimited people</Text></div></Group></RadioCard>
      </SimpleGrid></Radio.Group>
    </Col>
  );
}
function SwitchChipDemo() {
  return (
    <Col>
      <Row gap="lg"><Switch label="Email notifications" defaultChecked /><Switch label="Off" /><Switch label="Disabled" disabled /><Switch size="sm" label="Small" defaultChecked /></Row>
      <SwitchGroup label="Channels" defaultValue={['email']}><Group mt={6}><Switch value="email" label="Email" /><Switch value="push" label="Push" /></Group></SwitchGroup>
      <div><L>Chip — filters</L><Chip.Group multiple defaultValue={['open']}><Group gap={6}><Chip value="open">Open</Chip><Chip value="mine">Assigned to me</Chip><Chip value="overdue">Overdue</Chip></Group></Chip.Group></div>
      <div><L>SegmentedControl — views & filters</L><Row><SegmentedControl aria-label="Filter" data={['All', 'Unread', 'Archived']} /><SegmentedControl size="xs" aria-label="Mode" data={['Code', 'Preview']} /><SchemeDemoToggle /></Row></div>
    </Col>
  );
}
function BrandDemo() {
  return (
    <Col gap="lg">
      <div><L>Logo mark on light and dark grounds</L><Row gap="md"><Center className="fb-brand-ground fb-brand-ground--light"><FlybyteMark size={44} /></Center><Center className="fb-brand-ground fb-brand-ground--dark"><FlybyteMark size={44} /></Center></Row></div>
      <div><L>Lockup: mark + wordmark, product name optional</L><Row gap="xl"><Group gap={10} wrap="nowrap"><FlybyteMark size={26} label="" /><Text fw={700} fz={22} lh={1}>Flybyte</Text></Group><Group gap={10} wrap="nowrap"><FlybyteMark size={26} label="" /><Text fw={700} fz={22} lh={1}>Flybyte <Text span inherit c="dimmed" fw={500}>Wiki</Text></Text></Group></Row></div>
      <div><L>App icon (square): 16 · 24 · 32 · 40 · 48 px</L><Group gap="lg" align="flex-end">{[16, 24, 32, 40, 48].map((s) => <Stack key={s} gap={4} align="center"><FlybyteMark square size={s} label={`App icon, ${s} pixels`} /><Text size="xs" ff="monospace" c="dimmed">{s}</Text></Stack>)}</Group></div>
      <div><L>Mascot: personality moments, never the app icon</L><Group gap="lg" wrap="nowrap"><img src={MASCOT_URL} alt="" width={88} height={88} /><Stack gap={2}><Text fw={600}>Welcome to Flybyte Wiki</Text><Text size="sm" c="dimmed">Create your first page to get started.</Text><Button variant="filled" size="xs" mt={6} w="fit-content" leftSection={I(IconPlus, 14)}>New page</Button></Stack></Group></div>
    </Col>
  );
}
function SliderDemo() {
  return (
    <Col gap="lg">
      <div><L>Slider</L><Slider defaultValue={60} thumbLabel="Volume" /></div>
      <div><L>With marks (steps)</L><Slider defaultValue={50} step={50} thumbLabel="Density" marks={[{ value: 0, label: 'Relaxed' }, { value: 50, label: 'Standard' }, { value: 100, label: 'Tight' }]} mb="md" mx="lg" /></div>
      <div><L>RangeSlider</L><RangeSlider defaultValue={[20, 70]} thumbFromLabel="Minimum" thumbToLabel="Maximum" /></div>
      <div><L>AngleSlider</L><AngleSlider aria-label="Angle" size={64} defaultValue={120} /></div>
    </Col>
  );
}
function RatingDemo() {
  const [v, setV] = useState(4);
  const words = ['Not rated', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  return (
    <Col gap="lg">
      <div><L>Interactive, with value label</L><Row gap="sm"><Rating value={v} onChange={setV} role="radiogroup" aria-label="Your rating" /><Text size="sm" c="dimmed">{words[v]}</Text></Row></div>
      <div><L>Read-only, half stars, with count</L><Row gap="sm"><Rating value={4.5} fractions={2} readOnly role="img" aria-label="Rated 4.5 out of 5" /><Text size="sm" ff="monospace">4.5</Text><Text size="sm" c="dimmed">· 128 reviews</Text></Row></div>
      <div><L>Sizes (sm · md · lg)</L><Row gap="lg"><Rating defaultValue={3} size="sm" role="radiogroup" aria-label="Small rating" /><Rating defaultValue={3} size="md" role="radiogroup" aria-label="Medium rating" /><Rating defaultValue={3} size="lg" role="radiogroup" aria-label="Large rating" /></Row></div>
      <div><L>Compact, in table rows</L><Row gap={6}><Rating value={3} readOnly size="xs" role="img" aria-label="Rated 3 out of 5" /><Text size="xs" c="dimmed">3.0</Text></Row></div>
    </Col>
  );
}
function ColorDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <Stack><ColorInput label="Brand colour" defaultValue="#2b6cf6" /><div><L>Swatches</L><Row gap={8}>{FLYBYTE_ACCENT_LIST.map((a) => <Tooltip key={a.key} label={`${a.number}. ${a.label}`}><ColorSwatch color={(FLYBYTE_ACCENTS as any)[a.key][4]} size={22} /></Tooltip>)}</Row></div><div><L>HueSlider · AlphaSlider</L><Stack gap="xs"><HueSlider value={220} onChange={() => {}} /><AlphaSlider color="#2b6cf6" value={0.7} onChange={() => {}} /></Stack></div></Stack>
      <ColorPicker format="rgb" defaultValue="rgb(125, 133, 144)" swatches={FLYBYTE_ACCENT_LIST.map((a) => (FLYBYTE_ACCENTS as any)[a.key][4])} swatchesPerRow={10} />
    </SimpleGrid>
  );
}
function FileJsonFieldsetDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <Fieldset legend="Billing address"><Stack gap="sm"><TextInput label="Street" placeholder="Bahnhofstrasse 1" /><Group grow><TextInput label="ZIP" placeholder="8001" /><TextInput label="City" placeholder="Zürich" /></Group></Stack></Fieldset>
      <Stack><FileInput label="Attachment" placeholder="Choose a file..." leftSection={I(IconFile, 14)} /><JsonInput label="Payload (JSON)" defaultValue={'{\n  "name": "Acme",\n  "seats": 12\n}'} formatOnBlur autosize minRows={4} /></Stack>
    </SimpleGrid>
  );
}

/* =========================================================== NAVIGATION */
function NavLinkDemo() {
  return (
    <Box w={240}>
      <Text className="fb-overline" mb={6} px={10}>Workspace</Text>
      <Stack gap={6}>
        <NavLink label="Overview" leftSection={I(IconLayoutDashboard, 18)} active />
        <NavLink label="Inbox" leftSection={I(IconInbox, 18)} rightSection={<Badge color="fbHint" variant="filled" size="sm" circle>4</Badge>} />
        <NavLink label="Documents" leftSection={I(IconFileText, 18)} rightSection={<Badge size="sm" circle>12</Badge>} />
        <NavLink component="button" label="Settings" leftSection={I(IconSettings, 18)} childrenOffset={28} defaultOpened><NavLink label="General" /><NavLink label="Members" /></NavLink>
        <NavLink label="Disabled" leftSection={I(IconLock, 18)} disabled aria-disabled />
      </Stack>
    </Box>
  );
}
const EDITOR_TABS = [{ value: 'app', label: 'app.tsx' }, { value: 'theme', label: 'theme.ts' }, { value: 'readme', label: 'README.md' }, { value: 'css', label: 'flybyte.css' }];
/** Closeable tabs: the close control is a span (a tab is already a button); Delete/Backspace on a focused tab closes it too. */
function CloseableTabs() {
  const [tabs, setTabs] = useState(EDITOR_TABS);
  const [active, setActive] = useState<string | null>('theme');
  const [n, setN] = useState(1);
  const close = (v: string) => setTabs((cur) => {
    const i = cur.findIndex((t) => t.value === v); const next = cur.filter((t) => t.value !== v);
    if (v === active) setActive(next[Math.min(i, next.length - 1)]?.value ?? null);
    return next;
  });
  const add = () => { const v = `new-${n}`; setTabs((c) => [...c, { value: v, label: `untitled-${n}.md` }]); setActive(v); setN(n + 1); };
  return (
    <Tabs variant="outline" value={active} onChange={setActive} className="fb-tabs-closeable">
      <div className="fb-tabs-row">
      <Tabs.List>
        {tabs.map((t) => (
          <Tabs.Tab key={t.value} value={t.value} leftSection={I(IconFileCode, 14)}
            aria-keyshortcuts="Delete" aria-description="Press Delete to close"
            onKeyDown={(e) => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); close(t.value); } }}
            rightSection={<span aria-hidden="true" className="fb-tab-close" title="Close"
              onMouseDown={(e: React.MouseEvent) => e.stopPropagation()} onClick={(e: React.MouseEvent) => { e.stopPropagation(); close(t.value); }}>{I(IconX, 12)}</span>}>
            {t.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
        <ActionIcon variant="subtle" size="sm" aria-label="New tab" onClick={add} className="fb-tab-add">{I(IconPlus, 14)}</ActionIcon>
      </div>
    </Tabs>
  );
}
function TabsDemo() {
  return (
    <Col>
      <div><L>Default — page and dialog tabs</L><Tabs defaultValue="overview"><Tabs.List><Tabs.Tab value="overview">Overview</Tabs.Tab><Tabs.Tab value="activity">Activity</Tabs.Tab><Tabs.Tab value="files" rightSection={<Badge size="xs" circle>3</Badge>}>Files</Tabs.Tab><Tabs.Tab value="input" rightSection={<Box w={6} h={6} bg="var(--fb-hint)" style={{ borderRadius: 99 }} aria-label="Needs input" />}>Review</Tabs.Tab></Tabs.List></Tabs></div>
      <div><L>With icons · disabled tab</L><Tabs defaultValue="issues"><Tabs.List>
        <Tabs.Tab value="code" leftSection={I(IconCode, 14)}>Code</Tabs.Tab>
        <Tabs.Tab value="issues" leftSection={I(IconInfoCircle, 14)}>Issues</Tabs.Tab>
        <Tabs.Tab value="prs" leftSection={I(IconGitPullRequest, 14)}>Pull requests</Tabs.Tab>
        <Tabs.Tab value="settings" leftSection={I(IconSettings, 14)} disabled>Settings</Tabs.Tab>
      </Tabs.List></Tabs></div>
      <div><L>Closeable (editor / document tabs) — × or Delete closes, + opens a new tab</L><CloseableTabs /></div>
      <div><L>Pills</L><Tabs variant="pills" defaultValue="week"><Tabs.List><Tabs.Tab value="day">Day</Tabs.Tab><Tabs.Tab value="week">Week</Tabs.Tab><Tabs.Tab value="month">Month</Tabs.Tab><Tabs.Tab value="year" disabled>Year</Tabs.Tab></Tabs.List></Tabs></div>
      <div><L>Outline</L><Tabs variant="outline" defaultValue="request"><Tabs.List><Tabs.Tab value="request">Request</Tabs.Tab><Tabs.Tab value="response">Response</Tabs.Tab></Tabs.List></Tabs></div>
    </Col>
  );
}
type Crumb = { label: string; icon?: any; hidden?: { label: string }[] };
/** Flybyte breadcrumbs: links in fb-text-2 without underline, current page last in fb-text (aria-current), optional icons and a collapsed "…" menu. */
function Crumbs({ items, sep = 'chevron' }: { items: Crumb[]; sep?: 'chevron' | 'slash' }) {
  const separator = sep === 'slash' ? <span className="fb-crumb-sep">/</span> : <IconChevronRight size={13} stroke={1.75} className="fb-crumb-sep" />;
  return (
    <Breadcrumbs separator={separator} className="fb-crumbs" separatorMargin={6}>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        if (it.hidden) return (
          <Menu key={i} position="bottom-start" withinPortal={false}>
            <Menu.Target><UnstyledButton className="fb-crumb" aria-label="Show hidden path">{I(IconDots, 14)}</UnstyledButton></Menu.Target>
            <Menu.Dropdown>{it.hidden.map((h) => <Menu.Item key={h.label}>{h.label}</Menu.Item>)}</Menu.Dropdown>
          </Menu>
        );
        const content = <>{it.icon && I(it.icon, 14)}{it.label && <span>{it.label}</span>}</>;
        return last
          ? <span key={i} className="fb-crumb" aria-current="page">{content}</span>
          : <Anchor key={i} href="#" className="fb-crumb" underline="never" aria-label={it.label ? undefined : 'Home'}>{content}</Anchor>;
      })}
    </Breadcrumbs>
  );
}
function BreadcrumbsDemo() {
  return (
    <Col>
      <div><L>Default — chevron separators, current page last</L><Crumbs items={[{ label: 'Home' }, { label: 'Users' }, { label: 'Documents' }, { label: 'Work' }, { label: 'Reports' }]} /></div>
      <div><L>Home icon, item icons, collapsed middle (click …)</L><Crumbs items={[{ label: '', icon: IconHome }, { label: '', hidden: [{ label: 'Catalogue' }, { label: 'Shop' }] }, { label: 'Products' }, { label: 'Electronics', icon: IconBolt }, { label: 'Laptops' }, { label: 'Dell' }]} /></div>
      <div><L>Slash separators</L><Crumbs sep="slash" items={[{ label: '', icon: IconHome }, { label: 'Products' }, { label: 'Electronics', icon: IconBolt }, { label: 'Laptops' }, { label: 'Dell' }]} /></div>
      <div><L>Above a page title</L><Stack gap={4}><Crumbs items={[{ label: 'Wiki' }, { label: 'Engineering' }, { label: 'Deploying' }]} /><Title order={3}>Deploying</Title></Stack></div>
    </Col>
  );
}
function PaginationDemo() {
  return (
    <Col>
      <div><L>Pagination</L><Pagination total={12} defaultValue={3} /></div>
      <div><L>With range summary (under tables)</L><Group justify="space-between" maw={620}><Text size="sm" c="dimmed">Showing 41–60 of 340</Text><Pagination total={17} defaultValue={3} size="sm" /></Group></div>
      <div><L>Anchor</L><Row><Anchor href="#">Inline link</Anchor><Anchor href="#" underline="hover">Hover underline</Anchor><Anchor href="#" c="var(--fb-primary-text)">Accent link</Anchor></Row></div>
    </Col>
  );
}
function StepperDemo() {
  return (
    <Stepper active={1}>
      <Stepper.Step label="Account" description="Create the workspace" />
      <Stepper.Step label="Invite" description="Add your team" />
      <Stepper.Step label="Billing" description="Choose a plan" />
      <Stepper.Completed>Done</Stepper.Completed>
    </Stepper>
  );
}
const TREE_DEMO_DATA = [{ value: 'src', label: 'src', children: [{ value: 'src/app.tsx', label: 'app.tsx' }, { value: 'src/theme.ts', label: 'theme.ts' }] }, { value: 'readme', label: 'README.md' }];
const WIKI_TREE = [{ value: 'handbook', label: 'Handbook', children: [{ value: 'onboard', label: 'Onboarding' }, { value: 'travel', label: 'Travel policy' }] }, { value: 'eng', label: 'Engineering', children: [{ value: 'deploy', label: 'Deploying' }, { value: 'oncall', label: 'On-call' }] }, { value: 'design', label: 'Design system' }];
const TREE_DEMO_EXPANDED: any = { src: true };
const WIKI_EXPANDED: any = { handbook: true, eng: true };
const TOC_DATA: any = [{ id: 'a', value: 'Introduction', depth: 1 }, { id: 'b', value: 'Setup', depth: 1 }, { id: 'c', value: 'Configuration', depth: 2 }, { id: 'd', value: 'FAQ', depth: 1 }];
const tocControl = ({ data }: any) => ({ children: data.value });
function TreeTocMenubarDemo() {
  const tree = useTree({ initialExpandedState: TREE_DEMO_EXPANDED });
  return (
    <SimpleGrid cols={3} spacing="lg">
      <div><L>Tree</L><Tree data={TREE_DEMO_DATA} tree={tree} levelOffset={18} renderNode={({ node, expanded, hasChildren, elementProps }) => <Group gap={6} {...elementProps}>{hasChildren ? I(IconFolder, 14) : I(IconFile, 14)}<Text size="sm">{node.label}</Text></Group>} /></div>
      <div><L>TableOfContents</L><Box pos="relative"><TableOfContents scrollSpyOptions={{ selector: '.fb-toc-none' }} initialData={TOC_DATA} getControlProps={tocControl} /></Box></div>
      <div><L>Menubar</L><Menubar><Menubar.Menu><Menubar.Target>File</Menubar.Target><Menubar.Dropdown><Menu.Item>New</Menu.Item><Menu.Item>Open...</Menu.Item></Menubar.Dropdown></Menubar.Menu><Menubar.Menu><Menubar.Target>Edit</Menubar.Target><Menubar.Dropdown><Menu.Item>Undo</Menu.Item></Menubar.Dropdown></Menubar.Menu></Menubar></div>
    </SimpleGrid>
  );
}

/* =========================================================== FEEDBACK */
function AlertDemo() {
  return (
    <Col gap="sm">
      <Alert color="fbInfo" icon={I(IconInfoCircle, 15)} title="Heads up">Changes apply to everyone in this workspace after saving.</Alert>
      <Alert color="fbOk" icon={I(IconCircleCheck, 15)} title="Backup completed">All 1,204 documents were saved at 03:00.</Alert>
      <Alert color="fbWarn" icon={I(IconAlertTriangle, 15)} title="Storage almost full">You have used 86 % of your plan. Archive old files or upgrade.</Alert>
      <Alert color="fbErr" icon={I(IconAlertTriangle, 15)} title="Sync failed" withCloseButton>The server could not be reached. We will retry in 5 minutes.</Alert>
      <Alert color="fbHint" icon={I(IconBell, 15)} title="Needs your review">2 documents are waiting for your approval.</Alert>
    </Col>
  );
}
function NotificationDemo() {
  return (
    <Col gap="sm">
      <Notification title="Invitation sent" color="fbOk" icon={I(IconCheck, 16)} withCloseButton>jonas@example.com can now join the workspace.</Notification>
      <Notification title="Uploading 3 files" loading withCloseButton={false}>Please keep this tab open.</Notification>
      <Notification title="Could not save" color="fbErr" icon={I(IconX, 16)}>Check your connection and try again.</Notification>
      <Button w="fit-content" onClick={() => notifications.show({ title: 'Saved', message: 'Your changes are live.', color: 'fbOk' })}>Show a toast</Button>
    </Col>
  );
}
function ProgressDemo() {
  return (
    <Col>
      <div><L>Progress</L><Stack gap="xs"><Progress value={64} aria-label="Upload" /><Progress value={86} color="fbWarn" aria-label="Storage used" /><Progress.Root size={10}><Progress.Section value={40} color="fbOk" aria-label="Passed" /><Progress.Section value={25} color="fbInfo" aria-label="Running" /><Progress.Section value={10} color="fbErr" aria-label="Failed" /></Progress.Root></Stack></div>
      <Row gap="xl">
        <div><L>RingProgress</L><RingProgress size={96} sections={[{ value: 72, color: 'fbGray' }]} label={<Text ta="center" fw={700} size="sm">72 %</Text>} /></div>
        <div><L>SemiCircleProgress</L><SemiCircleProgress value={58} size={140} thickness={10} label="58 %" /></div>
        <div><L>Loader</L><Row><Loader /><Loader type="dots" /><Loader type="bars" size="xs" /></Row></div>
        <div><L>RollingNumber</L><Title order={2}><RollingNumber value={12480} thousandSeparator="'" /></Title></div>
      </Row>
    </Col>
  );
}
type SkMotion = 'none' | 'pulse' | 'shimmer';
/** Flybyte skeleton: Mantine Skeleton with three motions — none (static), pulse (Mantine animate) and shimmer (class fb-sk-shimmer). */
function Sk({ motion, className, ...p }: { motion: SkMotion } & React.ComponentProps<typeof Skeleton>) {
  return <Skeleton animate={motion === 'pulse'} className={[motion === 'shimmer' ? 'fb-sk-shimmer' : '', className].filter(Boolean).join(' ') || undefined} {...p} />;
}
const SkMedia = ({ m }: { m: SkMotion }) => (
  <Stack gap="sm"><Sk motion={m} h={120} radius="md" /><Group gap="sm" wrap="nowrap"><Sk motion={m} circle h={32} w={32} /><Stack gap={6} style={{ flex: 1 }}><Sk motion={m} h={10} /><Sk motion={m} h={10} w="55%" /></Stack></Group></Stack>
);
const SkPost = ({ m }: { m: SkMotion }) => (
  <Group align="flex-start" gap="sm" wrap="nowrap"><Sk motion={m} circle h={40} w={40} />
    <Stack gap={8} style={{ flex: 1 }}><Sk motion={m} h={14} w="35%" /><Sk motion={m} h={8} /><Sk motion={m} h={8} w="85%" /><Sk motion={m} h={96} radius="md" mt={4} /><Group gap="xs"><Sk motion={m} h={22} w={56} /><Sk motion={m} h={22} w={56} /></Group></Stack></Group>
);
function SkeletonDemo() {
  const [m, setM] = useState<SkMotion>('shimmer');
  return (
    <Stack gap="lg">
      <Group justify="space-between"><Text size="sm" c="dimmed">Placeholders mirror the final layout while content loads.</Text>
        <SegmentedControl size="xs" aria-label="Skeleton animation" value={m} onChange={(v) => setM(v as SkMotion)} data={[{ value: 'none', label: 'Static' }, { value: 'pulse', label: 'Pulse' }, { value: 'shimmer', label: 'Shimmer' }]} /></Group>
      <SimpleGrid cols={3} spacing="lg">
        <div><L>Shapes</L><Stack gap="sm">
          <Group gap="sm" align="flex-end"><Sk motion={m} circle h={48} w={48} /><Sk motion={m} circle h={36} w={36} /><Sk motion={m} circle h={24} w={24} /><Sk motion={m} h={48} w={48} /><Sk motion={m} h={36} w={36} /><Sk motion={m} h={24} w={24} /></Group>
          <Sk motion={m} h={8} /><Sk motion={m} h={8} w="60%" /><Sk motion={m} h={8} w="35%" /><Sk motion={m} h={40} radius="md" /><Sk motion={m} h={8} radius="xl" w="70%" /></Stack></div>
        <div><L>Media card</L><SkMedia m={m} /></div>
        <div><L>Text lines</L><Stack gap="sm">{[100, 100, 92, 100, 64].map((w, i) => <Sk key={i} motion={m} h={10} w={`${w}%`} />)}</Stack></div>
      </SimpleGrid>
      <SimpleGrid cols={2} spacing="lg">
        <div><L>Post / comment</L><SkPost m={m} /></div>
        <div><L>Card grid</L><SimpleGrid cols={3} spacing="sm">{Array.from({ length: 3 }).map((_, i) => <Box key={i} p="xs" className="fb-sk-card"><SkMedia m={m} /></Box>)}</SimpleGrid></div>
      </SimpleGrid>
    </Stack>
  );
}
function EmptyStateDemo() {
  return (
    <EmptyState icon={I(IconInbox, 24)} title="No documents yet" description="Documents you create or upload appear here.">
      <EmptyState.Actions><Button variant="filled" leftSection={I(IconPlus, 14)}>New document</Button></EmptyState.Actions></EmptyState>
  );
}
function LoadingOverlayDemo() {
  return <Box pos="relative" h={140}><LoadingOverlay visible overlayProps={{ blur: 1 }} /><Text size="sm" p="md">Report content is loading...</Text></Box>;
}

/* =========================================================== OVERLAYS */
function useRootRef() { const r = useRef<HTMLDivElement>(null); const [el, setEl] = useState<HTMLDivElement | null>(null); useEffect(() => setEl(r.current), []); return [r, el] as const; }
function ModalDemo() {
  const [ref, el] = useRootRef();
  return (
    <Box ref={ref} pos="relative" h={340} style={{ overflow: 'hidden', transform: 'translateZ(0)' }}>
      {el && <Modal opened onClose={() => {}} title="Invite people" portalProps={{ target: el }} trapFocus={false} returnFocus={false} lockScroll={false} size={420}>
        <Stack><TextInput label="Email addresses" placeholder="name@example.com, ..." /><Select label="Role" data={['Viewer', 'Editor', 'Admin']} defaultValue="Editor" /><Group justify="flex-end" mt="sm"><Button size="sm">Cancel</Button><Button size="sm" variant="filled">Send invites</Button></Group></Stack>
      </Modal>}
    </Box>
  );
}
function ConfirmDemo() {
  const [ref, el] = useRootRef();
  return (
    <Box ref={ref} pos="relative" h={230} style={{ overflow: 'hidden', transform: 'translateZ(0)' }}>
      {el && <Modal opened onClose={() => {}} title="Delete “Q3 report”?" portalProps={{ target: el }} trapFocus={false} lockScroll={false} size={378}>
        <Text size="sm" c="var(--fb-text-2)">The document and its 4 versions will be removed for everyone. This cannot be undone.</Text>
        <Group justify="flex-end" mt="lg" gap={8}><Button size="sm">Cancel</Button><Button size="sm" variant="danger">Delete document</Button></Group>
      </Modal>}
    </Box>
  );
}
const DRAWER_ROWS = [['FB-412', 'Login fails with SSO', 'Open'], ['FB-409', 'Export to CSV times out', 'In progress'], ['FB-401', 'Dark mode contrast in tables', 'Open'], ['FB-398', 'Invite email has wrong link', 'Closed']];
/** Drawer inside a mini app page: the Filters button opens it from the right, Details opens one from the left; ×, Escape, the overlay and Apply close it. */
function DrawerDemo() {
  const [ref, el] = useRootRef();
  const [side, setSide] = useState<'right' | 'left' | null>('right');
  const close = () => setSide(null);
  return (
    <Box ref={ref} pos="relative" h={340} style={{ overflow: 'hidden', transform: 'translateZ(0)', border: '1px solid var(--fb-border)', borderRadius: 6, background: 'var(--fb-body)' }}>
      <Group justify="space-between" px="md" py="sm" style={{ borderBottom: '1px solid var(--fb-border)' }}>
        <Text fw={700}>Tickets</Text>
        <Group gap="xs">
          <Button leftSection={I(IconInfoCircle, 14)} onClick={() => setSide('left')}>Details</Button>
          <Button leftSection={I(IconFilter, 14)} onClick={() => setSide('right')}>Filters</Button>
        </Group>
      </Group>
      <Table verticalSpacing={6} fz="sm"><Table.Tbody>{DRAWER_ROWS.map(([id, t, st]) => <Table.Tr key={id}><Table.Td w={90} ff="monospace" c="dimmed">{id}</Table.Td><Table.Td>{t}</Table.Td><Table.Td w={120}><Badge size="sm" variant="default">{st}</Badge></Table.Td></Table.Tr>)}</Table.Tbody></Table>
      {el && <>
        <Drawer opened={side === 'right'} onClose={close} title="Filters" position="right" size={300} portalProps={{ target: el }} trapFocus={false} lockScroll={false}>
          <Stack><MultiSelect label="Status" data={['Open', 'In progress', 'Closed']} defaultValue={['Open']} comboboxProps={{ withinPortal: false }} /><DatePickerInput label="Created" placeholder="Any time" popoverProps={{ withinPortal: false }} />
            <Group justify="flex-end"><Button onClick={close}>Reset</Button><Button variant="filled" onClick={close}>Apply</Button></Group></Stack>
        </Drawer>
        <Drawer opened={side === 'left'} onClose={close} title="FB-412 · Login fails with SSO" position="left" size={320} portalProps={{ target: el }} trapFocus={false} lockScroll={false}>
          <Stack gap="xs"><Group gap={6}><Badge size="sm" variant="default">Open</Badge><Badge size="sm" color="fbErr" variant="light">High</Badge></Group>
            <Text size="sm">Users signing in through Okta are sent back to the login page after the redirect.</Text>
            <Text size="xs" c="dimmed">Reported by Mia Keller · 2 h ago</Text></Stack>
        </Drawer>
      </>}
    </Box>
  );
}
function PopoverMenuDemo() {
  return (
    <Box h={240}>
      <Group align="flex-start" gap={260}>
        <Menu opened withinPortal={false} position="bottom-start">
          <Menu.Target><ActionIcon radius="xl" size={32} aria-label="Account">{I(IconUser, 15)}</ActionIcon></Menu.Target>
          <Menu.Dropdown><Box px={10} pt={4} pb={8}><Text fw={700} size="sm">Mia Keller</Text><Text size="xs" c="dimmed">Owner</Text></Box><Menu.Divider />
            <Menu.Item leftSection={I(IconUser, 15)}>Profile</Menu.Item><Menu.Item leftSection={I(IconSettings, 15)} rightSection={<Kbd>⌘,</Kbd>}>Settings</Menu.Item><Menu.Item leftSection={I(IconLogout, 15)} color="fbErr">Sign out</Menu.Item></Menu.Dropdown>
        </Menu>
        <Popover opened withinPortal={false} position="bottom-start" width={240}>
          <Popover.Target><Button leftSection={I(IconShare, 14)}>Share</Button></Popover.Target>
          <Popover.Dropdown><Stack gap="sm"><Text size="sm" fw={600}>Share link</Text><TextInput size="xs" defaultValue="flybyte.io/s/7f3a" readOnly aria-label="Share link" /><Switch size="sm" label="Anyone with the link" defaultChecked /></Stack></Popover.Dropdown>
        </Popover>
      </Group>
    </Box>
  );
}
function TooltipHoverDemo() {
  return (
    <Box h={200}>
      <Group gap={90} align="flex-start">
        <Tooltip label="Edit document" opened withinPortal={false}><ActionIcon aria-label="Edit document">{I(IconPencil)}</ActionIcon></Tooltip>
        <HoverCard initiallyOpened withinPortal={false} width={240} position="bottom-start">
          <HoverCard.Target><Anchor href="#">@lea</Anchor></HoverCard.Target>
          <HoverCard.Dropdown><Group><Avatar color="fbViolet">LF</Avatar><div><Text fw={600} size="sm">Lea Fischer</Text><Text size="xs" c="dimmed">Finance · Zürich</Text></div></Group></HoverCard.Dropdown>
        </HoverCard>
      </Group>
    </Box>
  );
}
function DialogOverlayDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <Box pos="relative" h={150} style={{ transform: 'translateZ(0)', overflow: 'hidden' }}><Dialog opened withinPortal={false} withCloseButton size="md" radius="sm" position={{ top: 10, left: 10 }}><Text size="sm" fw={600} mb={6}>New version available</Text><Group gap="xs"><Button size="compact-sm" variant="filled">Reload</Button><Button size="compact-sm">Later</Button></Group></Dialog></Box>
      <Box pos="relative" h={150} style={{ borderRadius: 4, overflow: 'hidden' }}><Text p="md" size="sm">Content behind an overlay</Text><Overlay color="var(--fb-overlay)" backgroundOpacity={1} blur={1.5} center><Badge variant="filled" color="gray">Locked</Badge></Overlay></Box>
    </SimpleGrid>
  );
}
function TourDemo() {
  return (
    <Box h={220} pos="relative">
      <Group><Button id="tour-new" variant="filled" leftSection={I(IconPlus, 14)}>New document</Button></Group>
      <Tour active withinPortal={false} withOverlay={false} defaultStep={0}>
        <Tour.Step target="#tour-new" title="Create your first document">Start from a blank page or a template.</Tour.Step>
        <Tour.Step target="#tour-new" title="Second step">More tips.</Tour.Step>
      </Tour>
    </Box>
  );
}
function SpotlightDemo() {
  const [ref, el] = useRootRef();
  return (
    <Box ref={ref} pos="relative" h={330} style={{ overflow: 'hidden', transform: 'translateZ(0)' }}>
      {el && <Spotlight forceOpened portalProps={{ target: el }} trapFocus={false} lockScroll={false} nothingFound="Nothing found" searchProps={{ leftSection: I(IconSearch, 16), placeholder: 'Search or jump to...' }}
        actions={[{ id: 'home', label: 'Home', description: 'Go to the overview', leftSection: I(IconHome, 18) }, { id: 'docs', label: 'Documents', description: 'All files and pages', leftSection: I(IconFileText, 18) }, { id: 'settings', label: 'Settings', description: 'Workspace preferences', leftSection: I(IconSettings, 18) }]} />}
    </Box>
  );
}

/* =========================================================== DATA DISPLAY */
function BadgeDemo() {
  return (
    <Col>
      <div><L>Status — light + dot (default for states)</L><Row gap={6}>
        <Badge color="fbOk" leftSection={<span className="fb-grid-dot" />}>Active</Badge><Badge color="fbInfo" leftSection={<span className="fb-dot" />}>In progress</Badge><Badge color="fbWarn" leftSection={<span className="fb-dot" />}>Pending</Badge><Badge color="fbErr" leftSection={<span className="fb-dot" />}>Failed</Badge><Badge color="gray" leftSection={<span className="fb-dot" />}>Draft</Badge></Row></div>
      <div><L>Attention — filled hint, only for things waiting on the user</L><Row gap={6}><Badge color="fbHint" variant="filled">Needs you</Badge><Badge color="fbHint" variant="filled" circle size="sm">4</Badge><Badge color="fbHint">Review requested</Badge></Row></div>
      <div><L>Counts — neutral circle</L><Row gap={6}><Badge circle size="sm">3</Badge><Badge circle>12</Badge><Badge size="sm">99+</Badge></Row></div>
      <div><L>Variants (neutral)</L><Row gap={6}><Badge variant="light">Light</Badge><Badge variant="filled" color="gray">Filled</Badge><Badge variant="outline" color="gray">Outline</Badge><Badge variant="default">Default</Badge><Badge variant="dot" color="fbOk">Dot</Badge></Row></div>
      <div><L>Accent — the user's accent, for "new" or "selected"</L><Row gap={6}><Badge variant="filled" color="fbGray">New</Badge><Badge variant="outline" color="fbGray">Beta</Badge></Row></div>
      <div><L>Sizes · with icon · tags</L><Row gap={6}><Badge size="xs">xs</Badge><Badge size="sm">sm</Badge><Badge size="md">md</Badge><Badge size="lg">lg</Badge><Badge size="xl">xl</Badge><Badge leftSection={I(IconLock, 11)}>Read-only</Badge><Badge variant="outline" color="gray" ff="monospace" tt="none">v2.4.0</Badge><Badge radius="xs" size="xs" ff="monospace">PRJ</Badge></Row></div>
    </Col>
  );
}
function AvatarIndicatorDemo() {
  return (
    <Col>
      <div><L>Avatar — initials, image, group</L><Row><Avatar>MK</Avatar><Avatar color="fbBlue">JW</Avatar><Avatar color="fbViolet" variant="filled">LF</Avatar><Avatar radius="sm">AC</Avatar><Avatar src={null} alt="No image" />
        <Avatar.Group>{people.map((p) => <Avatar key={p.initials}>{p.initials}</Avatar>)}<Avatar>+5</Avatar></Avatar.Group></Row></div>
      <div><L>Indicator — counts and presence</L><Row gap="xl">
        <Indicator label="3" size={16} color="fbHint" offset={2}><Paper w={40} h={40} className="fb-tile-demo"><Center h="100%"><Text size="xs" fw={700}>AB</Text></Center></Paper></Indicator>
        <Indicator color="fbOk" position="bottom-end" offset={4} withBorder size={10}><Avatar>MK</Avatar></Indicator>
        <Indicator processing color="fbInfo" size={10}><ActionIcon aria-label="Notifications">{I(IconBell)}</ActionIcon></Indicator></Row></div>
    </Col>
  );
}
function CardPaperDemo() {
  return (
    <SimpleGrid cols={3} spacing="md">
      <Card><Group gap="sm" mb="sm"><ThemeIcon size={32}>{I(IconFileText)}</ThemeIcon><div><Title order={3}>Brand guidelines</Title><Text size="xs" c="dimmed" ff="monospace">PDF · 2.4 MB</Text></div></Group><Text size="sm" c="var(--fb-text-2)">Logo use, colours and tone of voice.</Text><Group gap={6} mt="md"><Button size="compact-sm">Open</Button><Button size="compact-sm">Share</Button><Box style={{ flex: 1 }} /><Button size="compact-sm" variant="danger-outline">Delete</Button></Group></Card>
      <Card padding={0}><Card.Section><Image h={90} src={null} fallbackSrc="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='90'><rect width='300' height='90' fill='%23868e96' opacity='.25'/></svg>" alt="" /></Card.Section><Box p="md"><Title order={3}>Team offsite</Title><Text size="sm" c="dimmed">12 photos</Text></Box></Card>
      <UnstyledButton className="fb-add-card">{I(IconPlus)}New document</UnstyledButton>
    </SimpleGrid>
  );
}
function TableDemo() {
  return (
    <Table.ScrollContainer minWidth={520} className="fb-table-frame">
      <Table>
        <Table.Thead><Table.Tr><Table.Th>Name</Table.Th><Table.Th>Role</Table.Th><Table.Th>Status</Table.Th><Table.Th style={{ textAlign: 'right' }}>Actions</Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{people.map((p) => (
          <Table.Tr key={p.email}><Table.Td><Group gap="sm"><Avatar size="sm">{p.initials}</Avatar><div><Text size="sm" fw={500}>{p.name}</Text><Text size="xs" c="dimmed" ff="monospace">{p.email}</Text></div></Group></Table.Td><Table.Td>{p.role}</Table.Td>
            <Table.Td><Badge color={p.status === 'Active' ? 'fbOk' : p.status === 'Invited' ? 'fbInfo' : 'fbErr'} leftSection={<span className="fb-grid-dot" />}>{p.status}</Badge></Table.Td><Table.Td style={{ textAlign: 'right' }}><Button size="compact-sm">Edit</Button></Table.Td></Table.Tr>))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
function ListTimelineDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <div><L>Timeline</L><Timeline active={1}>
        <Timeline.Item bullet={I(IconCheck, 12)} title="Draft created"><Text size="xs" c="dimmed">Mia Keller · 2 h ago</Text></Timeline.Item>
        <Timeline.Item bullet={I(IconClock, 12)} title="Waiting for review"><Text size="xs" c="dimmed">Assigned to you</Text></Timeline.Item>
        <Timeline.Item title="Published" lineVariant="dashed"><Text size="xs" c="dimmed">Not yet</Text></Timeline.Item></Timeline></div>
      <div><L>List</L><List size="sm" spacing={6}><List.Item>Unlimited documents</List.Item><List.Item>Version history (90 days)</List.Item><List.Item>Single sign-on</List.Item></List>
        <L>DataList</L><DataList size="sm" orientation="horizontal" labelWidth={110}><DataList.Item><DataList.ItemLabel>Owner</DataList.ItemLabel><DataList.ItemValue>Mia Keller</DataList.ItemValue></DataList.Item><DataList.Item><DataList.ItemLabel>Created</DataList.ItemLabel><DataList.ItemValue>Nov 26, 2026</DataList.ItemValue></DataList.Item><DataList.Item><DataList.ItemLabel>Size</DataList.ItemLabel><DataList.ItemValue><NumberFormatter value={2480000} thousandSeparator="'" suffix=" B" /></DataList.ItemValue></DataList.Item></DataList></div>
    </SimpleGrid>
  );
}
function AccordionSpoilerDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <Accordion defaultValue="billing" variant="separated">
        <Accordion.Item value="billing"><Accordion.Control icon={I(IconBriefcase, 16)}>Billing</Accordion.Control><Accordion.Panel>Invoices are sent on the first day of each month.</Accordion.Panel></Accordion.Item>
        <Accordion.Item value="security"><Accordion.Control icon={I(IconLock, 16)}>Security</Accordion.Control><Accordion.Panel>Two-factor authentication is required for admins.</Accordion.Panel></Accordion.Item>
      </Accordion>
      <div><L>Spoiler</L><Spoiler maxHeight={60} showLabel="Show more" hideLabel="Show less"><Text size="sm">Flybyte keeps every version of a document for 90 days. You can compare any two versions side by side and restore one with a single click. Older versions move to the archive and stay searchable.</Text></Spoiler></div>
    </SimpleGrid>
  );
}
function ThemeIconKbdDemo() {
  return (
    <Col>
      <div><L>ThemeIcon — category and status tiles</L><Row>
        <ThemeIcon size={44} className="fb-cat-cyan">{I(IconInbox, 24)}</ThemeIcon><ThemeIcon size={44} className="fb-cat-red">{I(IconBook, 24)}</ThemeIcon><ThemeIcon size={44} className="fb-cat-violet">{I(IconSettings, 24)}</ThemeIcon>
        <ThemeIcon size={31} color="fbOk">{I(IconCheck, 14)}</ThemeIcon><ThemeIcon size={31} color="fbWarn">{I(IconAlertTriangle, 14)}</ThemeIcon><ThemeIcon size={31} color="fbErr">{I(IconAlertTriangle, 14)}</ThemeIcon><ThemeIcon size={31} color="fbInfo">{I(IconInfoCircle, 14)}</ThemeIcon><ThemeIcon size={31}>{I(IconFile, 14)}</ThemeIcon></Row></div>
      <div><L>Kbd</L><Row gap={4}><Kbd>⌘</Kbd>+<Kbd>K</Kbd><Text size="sm" c="dimmed" ml="sm">Open search</Text></Row></div>
      <div><L>ColorSwatch · NumberFormatter</L><Row><ColorSwatch color="var(--fb-ok)" size={20} /><ColorSwatch color="var(--fb-hint)" size={20} /><Text size="sm"><NumberFormatter value={1234567.891} thousandSeparator="'" decimalScale={2} prefix="CHF " /></Text></Row></div>
    </Col>
  );
}
function ImageMediaDemo() {
  const svg = (c: string) => `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='200'><rect width='400' height='200' fill='${encodeURIComponent(c)}'/></svg>`;
  return (
    <SimpleGrid cols={3} spacing="md">
      <div><L>Image</L><Image radius="sm" h={100} src={svg('#2b6cf6')} alt="Sample" /></div>
      <div><L>BackgroundImage</L><BackgroundImage src={svg('#5b21b6')} radius="sm" h={100}><Center h="100%"><Text c="white" fw={700} px={8} py={2} className="fb-scrim">Cover title</Text></Center></BackgroundImage></div>
      <div><L>AspectRatio 16:9</L><AspectRatio ratio={16 / 9}><Box bg="var(--fb-surface-2)" style={{ borderRadius: 4 }}><Center h="100%">{I(IconPhoto, 24)}</Center></Box></AspectRatio></div>
    </SimpleGrid>
  );
}
function MarqueeOverflowScrollerDemo() {
  const tags = ['design', 'finance', 'legal', 'q3', 'urgent', 'contracts', 'hr', 'marketing', 'roadmap'];
  return (
    <Col>
      <div><L>OverflowList — collapse extra items into "+N"</L><Box maw={360}><OverflowList data={tags} gap={6} renderItem={(t: string) => <Badge key={t} variant="outline" color="gray">{t}</Badge>} renderOverflow={(rest: string[]) => <Badge>+{rest.length}</Badge>} /></Box></div>
      <div><L>Scroller — horizontal overflow with controls</L><Box maw={420}><Scroller><Group gap={6} wrap="nowrap">{tags.concat(tags).map((t, i) => <Chip key={i} size="xs" checked={i === 0}>{t}</Chip>)}</Group></Scroller></Box></div>
      <div><L>Marquee</L><Marquee gap="lg" fadeEdges><Group gap="xl" wrap="nowrap">{['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli'].map((n) => <Text key={n} fw={700} c="dimmed">{n}</Text>)}</Group></Marquee></div>
    </Col>
  );
}

/* =========================================================== TYPOGRAPHY */
function TypographyDemo() {
  return (
    <SimpleGrid cols={2} spacing="xl">
      <Stack gap={6}>
        <Title order={1}>Page title 28</Title><Title order={2}>Dialog title 20</Title><Title order={3}>Card title 15</Title>
        <Text>Body 14 — default interface text.</Text><Text size="sm" c="var(--fb-text-2)">Small 13 — labels and secondary text.</Text><Text size="xs" c="dimmed">Hint 12 — descriptions, timestamps.</Text>
        <Text className="fb-overline">Overline label</Text><Text ff="monospace" size="xs">mono · RE-42 · ~/projects/site</Text>
      </Stack>
      <Typography className="fb-reading">
        <h3>Reading content</h3>
        <p>Long-form text such as wiki pages uses <strong>Inter</strong> at 15/1.6 for comfortable reading. Inline <code>code</code> and <a href="#">links</a> follow the theme.</p>
        <blockquote>Write for the reader, not for the system.</blockquote>
      </Typography>
    </SimpleGrid>
  );
}
function TextBitsDemo() {
  return (
    <Col>
      <div><L>Code</L><Row><Code>npm i @mantine/core</Code></Row><Code block mt="xs">{'const theme = useFlybyteTheme(accent);\nreturn <MantineProvider theme={theme} />;'}</Code></div>
      <div><L>Highlight · Mark</L><Highlight highlight="invoice" size="sm">Search results for invoice: “Invoice 1042 — overdue”</Highlight><Text size="sm" mt={4}>Text with a <Mark>marked</Mark> phrase.</Text></div>
      <div><L>Blockquote</L><Blockquote cite="– Team handbook" icon={I(IconMessage, 18)} color="fbGray">Decisions are documented where the work happens.</Blockquote></div>
    </Col>
  );
}

/* =========================================================== LAYOUT */
const Box_ = ({ children, h = 36 }: any) => <Box h={h} bg="var(--fb-surface-2)" style={{ border: '1px solid var(--fb-border)', borderRadius: 4, display: 'grid', placeItems: 'center', fontSize: 12, color: 'var(--fb-dimmed)' }}>{children}</Box>;
function LayoutDemo() {
  return (
    <Col>
      <div><L>Stack · Group · Flex</L><Group align="flex-start"><Stack gap={6} w={120}><Box_>Stack</Box_><Box_>gap 6</Box_></Stack><Group gap={8}><Box_ h={36}>&nbsp;Group&nbsp;</Box_><Box_>&nbsp;gap 8&nbsp;</Box_></Group><Flex gap="sm" direction="row" wrap="wrap"><Box_>&nbsp;Flex&nbsp;</Box_></Flex></Group></div>
      <div><L>Grid (12 col) · SimpleGrid</L><Grid gap="sm"><Grid.Col span={8}><Box_>span 8</Box_></Grid.Col><Grid.Col span={4}><Box_>span 4</Box_></Grid.Col></Grid><SimpleGrid cols={3} spacing="sm" mt="sm"><Box_>1</Box_><Box_>2</Box_><Box_>3</Box_></SimpleGrid></div>
      <div><L>Container · Center · Divider · Space</L><Container size="xs" px={0}><Box_>Container xs</Box_></Container><Divider my="sm" label="Divider with label" labelPosition="center" /><Center><Box_>&nbsp;Centered&nbsp;</Box_></Center></div>
    </Col>
  );
}
function ScrollSplitterDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <div><L>ScrollArea</L><ScrollArea h={140} type="always" viewportProps={{ tabIndex: 0, 'aria-label': 'Items' }} style={{ border: '1px solid var(--fb-border)', borderRadius: 4 }}><Stack gap={0}>{Array.from({ length: 12 }).map((_, i) => <Text key={i} size="sm" px="sm" py={6} className="fb-row-line">Item {i + 1}</Text>)}</Stack></ScrollArea></div>
      <div><L>Splitter</L><Box h={140} style={{ border: '1px solid var(--fb-border)', borderRadius: 4 }}><Splitter><Splitter.Pane defaultSize="40%"><Box p="sm"><Text size="sm">Navigation</Text></Box></Splitter.Pane><Splitter.Pane defaultSize="60%"><Box p="sm"><Text size="sm">Content</Text></Box></Splitter.Pane></Splitter></Box></div>
    </SimpleGrid>
  );
}
function AppShellDemo() {
  return (
    <Box h={330} style={{ border: '1px solid var(--fb-border)', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
      <RailMini />
      <SubNav title="Documents" items={[['All documents', IconFileText, 128], ['Shared with me', IconUsers, 6], ['Recent', IconHistory, null], ['Trash', IconTrash, null]]} active={0} />
      <Box p="md" style={{ flex: 1 }}><PageHead title="All documents" sub="Everything in this workspace." /><Text size="sm" c="dimmed" mt="lg">Page content</Text></Box>
    </Box>
  );
}

/* =========================================================== DATES */
function DatesInputsDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <DatePickerInput label="Due date" placeholder="Pick a date" leftSection={I(IconCalendar, 14)} defaultValue="2026-12-04" />
      <DatePickerInput type="range" label="Period" placeholder="Pick dates" defaultValue={['2026-12-01', '2026-12-14']} />
      <DateInput label="Birthday (typed)" placeholder="DD.MM.YYYY" valueFormat="DD.MM.YYYY" />
      <DateTimePicker label="Meeting" placeholder="Pick date and time" defaultValue="2026-12-04 14:30:00" />
      <TimePicker label="Start time" format="24h" leftSection={I(IconClock, 14)} defaultValue="09:00" />
      <TimePicker label="Reminder" defaultValue="16:45" withDropdown />
    </SimpleGrid>
  );
}
function CalendarDemo() {
  return (
    <Group align="flex-start" gap="xl">
      <div><L>DatePicker (inline)</L><DatePicker defaultDate="2026-12-01" defaultValue="2026-12-04" /></div>
      <Stack><div><L>MonthPicker</L><MonthPicker defaultDate="2026-01-01" defaultValue="2026-12-01" /></div></Stack>
      <Stack><div><L>MiniCalendar</L><MiniCalendar defaultDate="2026-11-28" numberOfDays={5} /></div><div><L>YearPicker</L><YearPicker defaultValue="2026-01-01" /></div></Stack>
    </Group>
  );
}

/* =========================================================== CHARTS */
const chartProps = { h: 200, withLegend: true, legendProps: { verticalAlign: 'bottom' as const } };
function AreaLineDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <div><L>AreaChart</L><AreaChart {...chartProps} data={months} dataKey="month" series={[{ name: 'visits', color: 'fbGray.4' }, { name: 'signups', color: 'fbBlue.4' }]} curveType="monotone" /></div>
      <div><L>LineChart</L><LineChart {...chartProps} data={months} dataKey="month" series={[{ name: 'revenue', color: 'fbBlue.4' }]} curveType="linear" /></div>
    </SimpleGrid>
  );
}
function BarCompositeDemo() {
  return (
    <SimpleGrid cols={2} spacing="lg">
      <div><L>BarChart</L><BarChart {...chartProps} data={months} dataKey="month" series={[{ name: 'signups', color: 'fbGray.4' }]} /></div>
      <div><L>CompositeChart</L><CompositeChart {...chartProps} data={months} dataKey="month" series={[{ name: 'signups', color: 'fbGray.4', type: 'bar' }, { name: 'revenue', color: 'fbBlue.4', type: 'line', yAxisId: 'right' }]} withRightYAxis /></div>
    </SimpleGrid>
  );
}
const share = [{ name: 'Documents', value: 48, color: 'fbBlue.4' }, { name: 'Media', value: 27, color: 'fbViolet.4' }, { name: 'Archives', value: 15, color: 'fbCyan.4' }, { name: 'Other', value: 10, color: 'fbGray.4' }];
function DonutPieDemo() {
  return (
    <Group gap={48} align="center">
      <div><L>DonutChart</L><DonutChart data={share} size={150} thickness={18} withLabelsLine={false} chartLabel="1.2 TB" /></div>
      <div><L>PieChart</L><PieChart data={share} size={150} /></div>
      <div><L>Sparkline</L><Sparkline w={180} h={60} data={[10, 14, 12, 20, 18, 26, 30]} curveType="natural" color="fbGray.4" fillOpacity={0.3} /></div>
      <div><L>BarsList</L><Box w={220}><BarsList data={[{ name: 'Chrome', value: 6400 }, { name: 'Safari', value: 2800 }, { name: 'Firefox', value: 900 }]} /></Box></div>
    </Group>
  );
}
function RadarScatterDemo() {
  return (
    <SimpleGrid cols={3} spacing="lg">
      <div><L>RadarChart</L><RadarChart h={200} data={[{ k: 'Speed', a: 80 }, { k: 'Quality', a: 92 }, { k: 'Cost', a: 60 }, { k: 'Support', a: 75 }, { k: 'Docs', a: 68 }]} dataKey="k" series={[{ name: 'a', color: 'fbBlue.4', opacity: 0.25 }]} /></div>
      <div><L>ScatterChart</L><ScatterChart h={200} data={[{ color: 'fbBlue.4', name: 'Projects', data: [{ x: 10, y: 30 }, { x: 25, y: 50 }, { x: 40, y: 45 }, { x: 60, y: 80 }] }]} dataKey={{ x: 'x', y: 'y' }} /></div>
      <div><L>RadialBarChart</L><RadialBarChart h={200} data={[{ name: 'Done', value: 72, color: 'fbOk.4' }, { name: 'Open', value: 45, color: 'fbInfo.4' }, { name: 'Blocked', value: 18, color: 'fbErr.4' }]} dataKey="value" /></div>
    </SimpleGrid>
  );
}
function FunnelHeatmapDemo() {
  const heat: Record<string, number> = {}; for (let d = 0; d < 120; d++) { const dt = new Date(2026, 7, 1 + d); heat[dt.toISOString().slice(0, 10)] = (d * 7) % 5; }
  return (
    <Group gap={40} align="flex-start">
      <div><L>FunnelChart</L><FunnelChart size={170} data={[{ name: 'Visits', value: 1000, color: 'fbGray.4' }, { name: 'Sign-ups', value: 420, color: 'fbBlue.4' }, { name: 'Paid', value: 120, color: 'fbViolet.4' }]} /></div>
      <div><L>Heatmap</L><Heatmap data={heat} startDate="2026-08-01" endDate="2026-11-28" withMonthLabels colors={['var(--fb-switch-track)', '#3c7bff55', '#3c7bff99', '#3c7bffcc', '#3c7bff']} /></div>
      <div><L>GaugeChart</L><GaugeChart value={68} size={160} /></div>
    </Group>
  );
}
function HierarchyChartsDemo() {
  const t = [{ name: 'Engineering', value: 40, color: 'fbBlue.4' }, { name: 'Design', value: 18, color: 'fbViolet.4' }, { name: 'Sales', value: 26, color: 'fbCyan.4' }, { name: 'Support', value: 16, color: 'fbGray.4' }];
  return (
    <SimpleGrid cols={3} spacing="lg">
      <div><L>Treemap</L><Treemap data={t} h={180} /></div>
      <div><L>SunburstChart</L><SunburstChart data={[{ name: 'Product', color: 'fbBlue.4', children: [{ name: 'Web', value: 30, color: 'fbBlue.3' }, { name: 'Mobile', value: 20, color: 'fbBlue.5' }] }, { name: 'Ops', value: 25, color: 'fbGray.4' }]} size={180} /></div>
      <div><L>WaffleChart</L><WaffleChart data={[{ name: 'Used', value: 64, color: 'fbGray.4' }, { name: 'Free', value: 36, color: 'fbBlue.4' }]} /></div>
    </SimpleGrid>
  );
}
function FinanceChartsDemo() {
  const c = [{ d: 'Mon', open: '10', high: '14', low: '9', close: '13' }, { d: 'Tue', open: '13', high: '15', low: '11', close: '12' }, { d: 'Wed', open: '12', high: '16', low: '12', close: '15' }, { d: 'Thu', open: '15', high: '17', low: '13', close: '14' }];
  return (
    <SimpleGrid cols={2} spacing="lg">
      <div><L>CandlestickChart</L><CandlestickChart h={200} data={c as any} dataKey="d" /></div>
      <Stack><div><L>BulletChart</L><BulletChart value={72} target={85} ranges={[{ value: 50, color: 'var(--fb-switch-track)' }, { value: 80, color: 'var(--fb-badge)' }, { value: 100, color: 'var(--fb-surface-2)' }] as any} /></div>
        <div><L>SankeyChart</L><SankeyChart h={140} data={{ nodes: [{ name: 'Visits' }, { name: 'Trial' }, { name: 'Paid' }, { name: 'Churn' }], links: [{ source: 0, target: 1, value: 40 }, { source: 1, target: 2, value: 25 }, { source: 1, target: 3, value: 15 }] }} /></div>
        <div><L>BubbleChart</L><BubbleChart h={70} data={[{ hour: '08', i: 1, v: 40 }, { hour: '12', i: 1, v: 120 }, { hour: '16', i: 1, v: 80 }]} range={[16, 225]} label="Calls" color="fbBlue.4" dataKey={{ x: 'hour', y: 'i', z: 'v' }} /></div></Stack>
    </SimpleGrid>
  );
}

/* =========================================================== EXTENSIONS */
function DropzoneDemo() {
  return (
    <Dropzone onDrop={() => {}} accept={IMAGE_MIME_TYPE} maxSize={5 * 1024 ** 2} className="fb-dropzone">
      <Group justify="center" gap="lg" mih={120} style={{ pointerEvents: 'none' }}>
        <Dropzone.Idle>{I(IconCloudUpload, 36)}</Dropzone.Idle><Dropzone.Accept>{I(IconUpload, 36)}</Dropzone.Accept><Dropzone.Reject>{I(IconX, 36)}</Dropzone.Reject>
        <div><Text fw={600}>Drop images here or click to browse</Text><Text size="sm" c="dimmed">PNG, JPG or WebP, up to 5 MB each.</Text></div>
      </Group>
    </Dropzone>
  );
}
function CarouselDemo() {
  return (
    <Carousel slideSize="40%" slideGap="md" withIndicators height={130} emblaOptions={{ align: 'start', loop: true }}>
      {['Overview', 'Reports', 'Settings', 'People', 'Billing'].map((t, i) => <Carousel.Slide key={t}><Paper h="100%" p="md" bg="var(--fb-surface)"><Text fw={700}>{t}</Text><Text size="sm" c="dimmed">Slide {i + 1}</Text></Paper></Carousel.Slide>)}
    </Carousel>
  );
}

/* =========================================================== FLYBYTE PATTERNS */
function RailMini({ active = 1 }: { active?: number }) {
  const ws = [['MK', 0], ['AC', 3], ['FN', 0]] as const;
  return (
    <nav className="fb-rail" aria-label="Workspaces" style={{ flex: '0 0 70px' }}>
      <span className="fb-rail-indicator" style={{ top: 87 + active * 50 + 11 }} />
      <FlybyteMark square size={40} label="Flybyte home" />
      <hr className="fb-rail-sep" />
      {ws.map(([m, n], i) => <Tooltip key={m} label={['Marketing', 'Acme Corp', 'Finance'][i]} position="right"><Indicator disabled={!n} label={n} size={16} color="fbHint" offset={2}><a className="fb-tile" href="#" aria-current={i === active ? 'page' : undefined}>{m}</a></Indicator></Tooltip>)}
      <UnstyledButton className="fb-tile fb-tile--add" aria-label="Add workspace">{I(IconPlus)}</UnstyledButton>
    </nav>
  );
}
function SubNav({ title, items, active }: { title: string; items: any[]; active: number }) {
  return (
    <nav className="fb-subnav" aria-label={title} style={{ flex: '0 0 216px' }}>
      <Text className="fb-overline">{title}</Text>
      {items.map(([label, Icon, count, hint], i) => <NavLink key={label} label={label} leftSection={I(Icon, 18)} active={i === active} rightSection={count != null ? <Badge size="sm" circle={count < 100} color={hint ? 'fbHint' : 'gray'} variant={hint ? 'filled' : 'light'}>{count}</Badge> : null} />)}
    </nav>
  );
}
/** Icon-only scheme switch for demos (local state; the real app wires it to useMantineColorScheme). */
function SchemeDemoToggle() {
  const [s, setS] = useState<SchemeChoice>('auto');
  return <SchemeToggle scheme={s} onSchemeChange={setS} />;
}
function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  return (
    <Group justify="space-between" align="flex-start" wrap="wrap">
      <div><Title order={1}>{title}</Title>{sub && <Text c="dimmed" mt={2}>{sub}</Text>}</div>
      <Group gap={8}>{actions}<SchemeToggle scheme={colorScheme} onSchemeChange={setColorScheme} />
        <ActionIcon radius="xl" size={32} aria-label="Account">{I(IconUser, 15)}</ActionIcon></Group>
    </Group>
  );
}
function SectionCard({ title, sub, action, children }: any) {
  return (
    <Paper className="fb-section-paper">
      <div className="fb-section-head"><div><h3 className="fb-section-title">{title}</h3>{sub && <div className="fb-section-sub">{sub}</div>}</div>{action}</div>
      <Box px={20} pb={8}>{children}</Box>
    </Paper>
  );
}
function Setting({ label, desc, children }: any) {
  return <div className="fb-setting"><div><div className="fb-setting-label">{label}</div>{desc && <div className="fb-setting-desc">{desc}</div>}</div>{children}</div>;
}
function StatusTile({ kind, icon }: { kind: 'ok' | 'warn' | 'err' | 'info'; icon: any }) { return <span className={`fb-status fb-status--${kind}`}>{I(icon, 14)}</span>; }
function ListRows() {
  return (
    <Paper className="fb-list">
      {[['err', IconAlertTriangle, 'Payment failed for invoice 1042', 'Card declined · Acme Corp', '12 min ago', true], ['warn', IconClock, 'Contract renewal due', 'Globex · expires Dec 31', '1 h ago', true], ['ok', IconCheck, 'Export finished', 'reports-2026-11.csv · 2.1 MB', 'Yesterday', false], ['info', IconInfoCircle, 'New member joined', 'jonas@example.com', '2 days ago', false]].map(([k, ic, t, s, time, unread]: any) => (
        <div className="fb-row" key={t}><StatusTile kind={k} icon={ic} /><div style={{ flex: 1 }}><div className="fb-row-title">{t}{unread && <span className="fb-unread" role="img" aria-label="Unread" />}</div><div className="fb-row-sub">{s}</div></div><span className="fb-row-time">{time}</span></div>))}
    </Paper>
  );
}
function PatternsShellDemo() { return <AppShellDemo />; }
function SectionCardDemo() {
  return (
    <SectionCard title="Notifications" sub="Applies to every member of this workspace." action={<Button leftSection={I(IconPlus, 13)}>Add rule</Button>}>
      <Setting label="Email digest" desc="One summary per day instead of single emails."><Switch defaultChecked aria-label="Email digest" /></Setting>
      <Setting label="Digest time" desc="Local time of each member."><Select w={140} data={['07:00', '08:00', '09:00']} defaultValue="08:00" aria-label="Digest time" /></Setting>
      <Setting label="Delete account data" desc="Built in. Managed by your organisation."><Group gap={6} c="dimmed" fz="sm" fw={500}>{I(IconLock, 12)}Locked</Group></Setting>
      <div className="fb-setting" style={{ justifyContent: 'flex-start', fontSize: 14 }}>Lock an account after<NumberInput size="xs" w={62} mx={8} defaultValue={5} aria-label="Attempts" />failed sign-ins within<NumberInput size="xs" w={62} mx={8} defaultValue={10} aria-label="Minutes" />minutes.</div>
    </SectionCard>
  );
}
function ListRowDemo() { return <ListRows />; }
function AttentionDemo() {
  return (
    <SimpleGrid cols={2} spacing="md">
      <Paper className="fb-attention" p="md"><Group justify="space-between" mb={4}><Text fw={600} size="sm">Approve expense report</Text><Badge color="fbHint" variant="filled">Needs you</Badge></Group><Text size="sm" c="dimmed">Jonas Weber · CHF 1'240.00 · submitted 2 h ago</Text><Group gap={6} mt="sm"><Button size="compact-sm" variant="filled">Approve</Button><Button size="compact-sm">Dismiss</Button></Group></Paper>
      <Paper p="md"><Text fw={600} size="sm">Normal item</Text><Text size="sm" c="dimmed">Nothing needed from you.</Text></Paper>
    </SimpleGrid>
  );
}
function KanbanDemo() {
  const card = (id: string, title: string, meta: string, sub: string, att = false) => (
    <a className={`fb-kanban-card${att ? ' fb-attention' : ''}`} href="#" key={id}><Group gap={6}><span className="fb-kanban-id">{id}</span><Text size="xs" c="dimmed" ff="monospace">{meta}</Text></Group><div className="fb-kanban-title">{title}</div><Group justify="space-between" mt={6}><Text size="xs" c="dimmed">{sub}</Text>{att && <Badge color="fbHint" variant="filled" size="sm">Needs you</Badge>}</Group></a>);
  return (
    <Stack gap={10}>
      <Group justify="space-between"><Group gap={10}><Box style={{ display: "flex", transform: "rotate(90deg)" }}>{I(IconChevronRight, 14)}</Box><Text fw={700}>Sprint 48</Text><Badge color="fbInfo" leftSection={<span className="fb-grid-dot" />}>In progress</Badge><Text size="xs" c="dimmed">3/8 done</Text></Group><Button leftSection={I(IconPlus, 13)}>Card</Button></Group>
      <SimpleGrid cols={3} spacing={10}>
        <div className="fb-well">{card('WEB-12', 'Update pricing page', '3 pts', 'Mia K.')}{card('WEB-15', 'Fix footer links', '1 pt', 'Lea F.')}</div>
        <div className="fb-well">{card('WEB-9', 'Approve new hero copy', '2 pts', 'You', true)}</div>
        <div className="fb-well">{card('WEB-3', 'Cookie banner', '2 pts', 'Jonas W.')}</div>
      </SimpleGrid>
    </Stack>
  );
}
function StatCardsDemo() {
  return (
    <SimpleGrid cols={4} spacing="sm" data-phone-cols="2">
      {[['Revenue', "CHF 48'210", '+12 %', true], ['Active users', '1,284', '+4 %', true], ['Open tickets', '37', '−8 %', false], ['Avg. response', '2h 14m', 'not counted on weekends', null]].map(([l, v, d, up]: any) => (
        <Paper key={l} className="fb-stat"><div className="fb-stat-label">{l}</div><div className="fb-stat-value">{v}</div>{up === null ? <div className="fb-stat-label">{d}</div> : <Group gap={4} c={up ? 'var(--fb-ok)' : 'var(--fb-err)'}>{up ? I(IconArrowUpRight, 13) : I(IconArrowDownRight, 13)}<Text size="xs" fw={600}>{d}</Text></Group>}</Paper>))}
    </SimpleGrid>
  );
}
function AuthCardDemo() {
  return (
    <Center bg="var(--fb-backdrop)" p="xl">
      <Paper w={360} p="xl" shadow="lg" bg="var(--fb-body)">
        <Group justify="space-between"><FlybyteMark square size={46} /><SchemeDemoToggle /></Group>
        <Title order={1} fz={26} mt="lg">Sign in</Title><Text c="dimmed" size="sm">Enter your credentials to continue.</Text>
        <Stack mt="lg"><TextInput label="Email" /><PasswordInput label="Password" /><Button variant="filled" size="sm" fullWidth mt="md" rightSection={I(IconArrowRight, 14)}>Sign in</Button></Stack>
      </Paper>
    </Center>
  );
}
const AccentCtx = React.createContext<{ accent: FlybyteAccent; setAccent: (a: FlybyteAccent) => void }>({ accent: 'fbGray', setAccent: () => {} });
function AccentSwatch({ n, k, label, active, onPick }: { n: number; k: FlybyteAccent; label: string; active: boolean; onPick: () => void }) {
  return (
    <Stack gap={4} align="center" w={44}>
      <UnstyledButton aria-label={`${n}. ${label}`} aria-pressed={active} onClick={onPick} className="fb-swatch" style={{ background: (FLYBYTE_ACCENTS as any)[k][4] }} />
      <Text size="xs" ff="monospace" fw={active ? 700 : 500} c={active ? 'var(--fb-text)' : 'var(--fb-dimmed)'}>{n}</Text>
    </Stack>
  );
}
/** Appearance (colour scheme + accent) in its three placements. Changing the theme here flips this preview. */
function AppearanceDemo() {
  const { accent, setAccent } = React.useContext(AccentCtx);
  const [scheme, setSchemeState] = useState<SchemeChoice>(() => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'));
  const setScheme = (s: SchemeChoice) => {
    setSchemeState(s);
    const dark = s === 'dark' || (s === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  };
  const [density, setDensity] = useDensity();
  const p = { scheme, onSchemeChange: setScheme, accent, onAccentChange: setAccent, density, onDensityChange: setDensity };
  if (useMobileLayout()) {
    // phones use the third placement only: a Settings row that opens the panel in a sheet
    return <MobileList><MobileListSection title="General"><AppearanceSheet {...p} /></MobileListSection></MobileList>;
  }
  return (
    <Stack gap="xl">
      <Group gap={40} align="flex-start" wrap="nowrap">
        <div style={{ flex: 1, minWidth: 0 }}>
          <L>1 · Page header, top right: button with a popover</L>
          <Paper p="sm" px="md"><Group justify="space-between" wrap="nowrap"><div><Title order={3}>Overview</Title><Text size="xs" c="dimmed">Mission Control</Text></div><Group gap="xs" wrap="nowrap"><AppearanceButton {...p} /><AccountMenu {...p} name="Frida Muster" email="frida@flybyte.io" /></Group></Group></Paper>
          <Text size="xs" c="dimmed" mt={6}>Popover content:</Text>
          <Paper p="md" mt={4} maw={380}><AppearancePanel {...p} /></Paper>
        </div>
        <div style={{ width: 560, flex: 'none' }}>
          <L>2 · Account menu: Appearance submenu</L>
          <Box h={370} pos="relative" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}><AccountMenu {...p} name="Frida Muster" email="frida@flybyte.io" demoOpen /></Box>
        </div>
      </Group>
      <Group gap={40} align="flex-start" wrap="nowrap">
        <div>
          <L>3 · Mobile app: Settings → Appearance (sheet)</L>
          <PhoneFrame height={560} label="Appearance on mobile">
            <MobileLayout header={<MobileHeader large title="Settings" />}>
              <MobileList><MobileListSection title="General"><AppearanceSheet {...p} demoOpen /></MobileListSection></MobileList>
            </MobileLayout>
          </PhoneFrame>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <L>What follows the accent (surfaces, text, status and hint colours never change)</L>
          <Box p="md" style={{ border: '1px solid var(--fb-border)', borderRadius: 4 }}>
        <SimpleGrid cols={2} spacing="lg">
          <Stack gap="sm"><Group><Button variant="filled" leftSection={I(IconCheck, 13)}>Save</Button><Button>Cancel</Button></Group><Box w={220}><NavLink label="Active item" leftSection={I(IconFolder, 18)} active rightSection={<Badge size="sm" circle>3</Badge>} /><NavLink label="Other item" leftSection={I(IconWorld, 18)} /></Box><TextInput placeholder="Focused field" className="fb-force-focus" aria-label="Focused field" /></Stack>
          <Stack gap="sm"><Group><SegmentedControl aria-label="Sample segmented control" data={['On', 'Off']} /><Switch defaultChecked aria-label="Switch" /><Radio defaultChecked aria-label="Radio" /><Checkbox defaultChecked aria-label="Checkbox" /></Group><Slider defaultValue={64} thumbLabel="Sample slider" /><Progress value={58} aria-label="Sample progress" /><Group gap={6}><Badge variant="filled" color={accent}>New</Badge><Anchor href="#" c="var(--fb-primary-text)">Accent link</Anchor></Group></Stack>
        </SimpleGrid>
      </Box>
        </div>
      </Group>
    </Stack>
  );
}

function AccentOverviewDemo() {
  return (
    <SimpleGrid cols={9} spacing={8}>
      {FLYBYTE_ACCENT_LIST.map((a) => {
        const t = (FLYBYTE_ACCENTS as any)[a.key];
        return (
          <Stack key={a.key} gap={4} align="center">
            <Box w="100%" h={40} style={{ borderRadius: 4, background: t[4], color: luminance(t[4]) > 0.21 ? '#1b1e26' : '#ffffff', display: 'grid', placeItems: 'center' }}>
              <Text size="sm" fw={700} ff="monospace" c="inherit">{a.number}</Text></Box>
            <Box w="100%" h={16} style={{ borderRadius: 3, background: `var(--fb-accent-text-${a.key})` }} title="Accent as text in this scheme" />
            <Text size="xs" c="dimmed" ta="center" lh={1.2}>{a.label}</Text>
          </Stack>
        );
      })}
    </SimpleGrid>
  );
}

/* =========================================================== EXAMPLE SCREENS */
function Frame({ children, h = 760 }: any) { return <Box className="fb-app" h={h} style={{ display: 'flex', overflow: 'hidden', border: '1px solid var(--fb-border)', borderRadius: 4 }}>{children}</Box>; }
const PHONE_TABS = [{ value: 'home', label: 'Overview', icon: IconLayoutDashboard }, { value: 'reports', label: 'Reports', icon: IconChartBar }, { value: 'alerts', label: 'Alerts', icon: IconBell, badge: 2 }, { value: 'more', label: 'More', icon: IconDots }];
/** Phone version of a screen: header, scrolling content, tab bar; same height as the desktop frame. */
function PhoneScreen({ header, children, tab = 'home' }: { header: React.ReactNode; children: React.ReactNode; tab?: string }) {
  const [t, setT] = React.useState(tab);
  return <Frame><MobileLayout header={header} tabBar={<MobileTabBar items={PHONE_TABS} value={t} onChange={setT} />}>{children}</MobileLayout></Frame>;
}
function DashboardPhone() {
  return (
    <PhoneScreen header={<MobileHeader large title="Overview" actions={<ActionIcon variant="subtle" aria-label="Export">{I(IconDownload, 20)}</ActionIcon>}><Text size="sm" c="dimmed">Acme Corp · last 30 days</Text></MobileHeader>}>
      <Stack gap="md" p="md">
        <SegmentedControl fullWidth aria-label="Period" data={['7d', '30d', '90d']} defaultValue="30d" />
        <StatCardsDemo />
        <Paper p="md"><Group justify="space-between" mb="sm"><Title order={3}>Traffic and sign-ups</Title><Badge color="fbOk" leftSection={<span className="fb-grid-dot" />}>Live</Badge></Group><AreaChart h={180} data={months} dataKey="month" series={[{ name: 'visits', color: 'fbGray.4' }, { name: 'signups', color: 'fbBlue.4' }]} curveType="monotone" withLegend /></Paper>
        <Paper p="md"><Title order={3} mb="sm">Top pages</Title><BarsList data={[{ name: '/pricing', value: 4210 }, { name: '/docs/getting-started', value: 3120 }, { name: '/blog/release-2-4', value: 1840 }]} /></Paper>
        <div><Group justify="space-between" mb="sm"><Title order={3}>Needs attention</Title><Anchor href="#" size="sm">View all</Anchor></Group><ListRows /></div>
      </Stack>
    </PhoneScreen>
  );
}
function DashboardScreen() {
  if (useMobileLayout()) return <DashboardPhone />;
  return (
    <Frame>
      <RailMini active={1} />
      <SubNav title="Analytics" items={[['Overview', IconLayoutDashboard, null], ['Reports', IconChartBar, 12], ['Alerts', IconBell, 2, true], ['Data sources', IconLink, 5]]} active={0} />
      <Box style={{ flex: 1, minWidth: 0, overflow: 'auto' }} p="18px 36px 36px">
        <PageHead title="Overview" sub="Acme Corp · last 30 days" actions={<><SegmentedControl size="xs" aria-label="Period" data={['7d', '30d', '90d']} defaultValue="30d" /><Button leftSection={I(IconDownload, 13)}>Export</Button></>} />
        <Box mt="lg"><StatCardsDemo /></Box>
        <SimpleGrid cols={3} spacing="md" mt="md">
          <Paper p="md" style={{ gridColumn: 'span 2' }}><Group justify="space-between" mb="sm"><Title order={3}>Traffic and sign-ups</Title><Badge color="fbOk" leftSection={<span className="fb-grid-dot" />}>Live</Badge></Group><AreaChart h={220} data={months} dataKey="month" series={[{ name: 'visits', color: 'fbGray.4' }, { name: 'signups', color: 'fbBlue.4' }]} curveType="monotone" withLegend /></Paper>
          <Paper p="md"><Title order={3} mb="sm">Storage</Title><Center><DonutChart data={share} size={150} thickness={18} chartLabel="1.2 TB" /></Center><Stack gap={6} mt="sm">{share.map((s) => <Group key={s.name} justify="space-between"><Text size="sm">{s.name}</Text><Text size="sm" ff="monospace" c="dimmed">{s.value} %</Text></Group>)}</Stack></Paper>
        </SimpleGrid>
        <SimpleGrid cols={2} spacing="md" mt="md">
          <Box><Group justify="space-between" mb="sm"><Title order={3}>Needs attention</Title><Anchor href="#" size="sm">View all</Anchor></Group><ListRows /></Box>
          <Paper p="md"><Title order={3} mb="sm">Top pages</Title><BarsList data={[{ name: '/pricing', value: 4210 }, { name: '/docs/getting-started', value: 3120 }, { name: '/blog/release-2-4', value: 1840 }, { name: '/about', value: 920 }]} /></Paper>
        </SimpleGrid>
      </Box>
    </Frame>
  );
}
function WikiPhone() {
  const tree = useTree({ initialExpandedState: WIKI_EXPANDED });
  const [pages, setPages] = React.useState(false);
  return (
    <PhoneScreen tab="more" header={<MobileHeader title="Deploying" back={{ label: 'Engineering', onClick: () => setPages(true) }}
      actions={<><ActionIcon variant="subtle" aria-label="Pages" onClick={() => setPages(true)}>{I(IconFolder, 20)}</ActionIcon><ActionIcon variant="subtle" aria-label="Share">{I(IconShare, 20)}</ActionIcon></>} />}>
      <Box p="md">
        <Group gap={6} mb="xs"><Badge color="fbOk" leftSection={<span className="fb-grid-dot" />}>Verified</Badge><Text size="xs" c="dimmed">Mia Keller · 3 days ago</Text></Group>
        <Typography className="fb-reading">
          <h1>Deploying to production</h1>
          <p className="fb-lead">Every change reaches production through the release pipeline.</p>
          <h2>Before you deploy</h2>
          <ul><li>The pull request has one approval.</li><li>All checks are green on the release branch.</li></ul>
          <h2>Run the release</h2>
        </Typography>
        <Code block>flybyte release create --env production</Code>
      </Box>
      <BottomSheet opened={pages} onClose={() => setPages(false)} title="Marketing space">
        <Tree data={WIKI_TREE} tree={tree} levelOffset={16} renderNode={({ node, hasChildren, elementProps }) => <Group gap={6} {...elementProps} className={`${elementProps.className} fb-tree-node`} data-selected={node.value === 'deploy' || undefined}>{hasChildren ? I(IconFolder, 16) : I(IconFile, 16)}<Text size="md">{node.label}</Text></Group>} />
      </BottomSheet>
    </PhoneScreen>
  );
}
function WikiScreen() {
  const tree = useTree({ initialExpandedState: WIKI_EXPANDED });
  if (useMobileLayout()) return <WikiPhone />;
  return (
    <Frame>
      <RailMini active={0} />
      <Box className="fb-subnav" style={{ flex: '0 0 240px' }}>
        <TextInput size="xs" aria-label="Search pages" placeholder="Search pages" leftSection={I(IconSearch, 13)} rightSection={<Kbd>⌘K</Kbd>} rightSectionWidth={44} mb="sm" />
        <Text className="fb-overline" mb={4}>Marketing space</Text>
        <Tree data={WIKI_TREE} tree={tree} levelOffset={16} renderNode={({ node, hasChildren, elementProps }) => <Group gap={6} {...elementProps} className={`${elementProps.className} fb-tree-node`} data-active={node.value === 'deploy' || undefined}>{hasChildren ? I(IconFolder, 14) : I(IconFileText, 14)}<Text size="sm">{node.label}</Text></Group>} />
        <Button mt="md" size="compact-sm" leftSection={I(IconPlus, 13)}>New page</Button>
      </Box>
      <Box style={{ flex: 1, minWidth: 0, overflow: 'auto' }}>
        <Group justify="space-between" p="14px 36px" style={{ borderBottom: '1px solid var(--fb-border)' }}>
          <Breadcrumbs separator="›"><Anchor href="#" size="sm">Engineering</Anchor><Text size="sm">Deploying</Text></Breadcrumbs>
          <Group gap={8}><Avatar.Group>{people.map((p) => <Avatar key={p.initials} size="sm">{p.initials}</Avatar>)}</Avatar.Group><Button leftSection={I(IconShare, 13)}>Share</Button><Button variant="filled" leftSection={I(IconEdit, 13)}>Edit</Button><ActionIcon radius="xl" size={32} aria-label="Account">{I(IconUser, 15)}</ActionIcon></Group>
        </Group>
        <Container size={760} py="xl">
          <Group gap={6} mb="xs"><Badge color="fbOk" leftSection={<span className="fb-grid-dot" />}>Verified</Badge><Text size="xs" c="dimmed">Updated by Mia Keller · 3 days ago · 6 min read</Text></Group>
          <Typography className="fb-reading">
            <h1>Deploying to production</h1>
            <p className="fb-lead">Every change reaches production through the release pipeline. This page explains when to deploy, who approves and how to roll back.</p>
            <h2>Before you deploy</h2>
            <ul><li>The pull request has one approval.</li><li>All checks are green on the release branch.</li><li>The change log entry is written.</li></ul>
            <h2>Run the release</h2>
            <p>Start the pipeline from the release page, or with the CLI:</p>
          </Typography>
          <Code block>flybyte release create --env production --tag v2.4.0</Code>
          <Alert color="fbWarn" icon={I(IconAlertTriangle, 15)} mt="md">No deployments on Friday after 15:00 unless the on-call engineer agrees.</Alert>
          <Typography className="fb-reading" mt="md"><h2>Rolling back</h2><p>Open the release, choose <strong>Roll back</strong> and confirm. The previous version is live within two minutes.</p></Typography>
          <Divider my="lg" /><Group justify="space-between"><Text size="sm" c="dimmed">Was this page helpful?</Text><Group gap={6}><Button size="compact-sm">Yes</Button><Button size="compact-sm">No</Button></Group></Group>
        </Container>
      </Box>
    </Frame>
  );
}
function TicketsScreen() {
  const rows = [
    ['SUP-1042', 'Cannot export invoices as PDF', 'Acme Corp', 'High', 'Open', 'MK', '12 min', true],
    ['SUP-1041', 'SSO login loops back to sign-in', 'Globex', 'Urgent', 'In progress', 'JW', '1 h', false],
    ['SUP-1038', 'Request: dark mode for reports', 'Initech', 'Low', 'Waiting', 'LF', '1 d', false],
    ['SUP-1035', 'Wrong VAT rate on Swiss invoices', 'Umbrella', 'High', 'Open', '—', '2 d', true],
    ['SUP-1031', 'Password reset email not received', 'Hooli', 'Normal', 'Resolved', 'MK', '3 d', false],
  ];
  const prio: any = { Urgent: 'fbErr', High: 'fbWarn', Normal: 'gray', Low: 'gray' };
  const st: any = { Open: 'fbInfo', 'In progress': 'fbInfo', Waiting: 'fbWarn', Resolved: 'fbOk' };
  return (
    <Frame>
      <RailMini active={1} />
      <SubNav title="Service desk" items={[['Assigned to me', IconUser, 4, true], ['All open', IconInbox, 37], ['Waiting on customer', IconClock, 9], ['Resolved', IconCircleCheck, null], ['Knowledge base', IconBook, null]]} active={1} />
      <Box style={{ flex: 1, minWidth: 0, overflow: 'auto' }} p="18px 36px 36px">
        <PageHead title="All open" sub="37 tickets across 12 customers." actions={<Button variant="filled" leftSection={I(IconPlus, 13)}>New ticket</Button>} />
        <Group justify="space-between" mt="lg" mb="sm" wrap="wrap">
          <Group gap="sm"><TextInput aria-label="Search tickets" placeholder="Search tickets..." leftSection={I(IconSearch, 14)} w={260} size="xs" /><Chip.Group multiple defaultValue={['high']}><Group gap={6}><Chip value="high">High priority</Chip><Chip value="unassigned">Unassigned</Chip><Chip value="sla">SLA at risk</Chip></Group></Chip.Group></Group>
          <Group gap={8}><SegmentedControl size="xs" aria-label="View" data={['List', 'Board']} /><Button leftSection={I(IconFilter, 13)}>Filters</Button></Group>
        </Group>
        <Table.ScrollContainer minWidth={760} className="fb-table-frame">
          <Table>
            <Table.Thead><Table.Tr><Table.Th w={36}><Checkbox aria-label="Select all" /></Table.Th><Table.Th>Ticket</Table.Th><Table.Th>Customer</Table.Th><Table.Th>Priority</Table.Th><Table.Th>Status</Table.Th><Table.Th>Assignee</Table.Th><Table.Th>Updated</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>{rows.map(([id, t, c, p, s, a, u, att]: any) => (
              <Table.Tr key={id} className={att ? 'fb-attention-row' : undefined}><Table.Td><Checkbox aria-label={`Select ${id}`} /></Table.Td>
                <Table.Td><Text size="sm" fw={500}>{t}</Text><Group gap={6}><Text size="xs" ff="monospace" c="dimmed">{id}</Text>{att && <Badge color="fbHint" variant="filled" size="xs">Needs you</Badge>}</Group></Table.Td>
                <Table.Td><Text size="sm">{c}</Text></Table.Td><Table.Td><Badge color={prio[p]} variant={p === 'Urgent' ? 'filled' : 'light'}>{p}</Badge></Table.Td>
                <Table.Td><Badge color={st[s]} leftSection={<span className="fb-grid-dot" />}>{s}</Badge></Table.Td><Table.Td>{a === '—' ? <Text size="sm" c="dimmed">Unassigned</Text> : <Avatar size="sm">{a}</Avatar>}</Table.Td><Table.Td><Text size="xs" c="dimmed">{u} ago</Text></Table.Td></Table.Tr>))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
        <Group justify="space-between" mt="md"><Text size="xs" c="dimmed">Showing 1–5 of 37</Text><Pagination total={8} size="sm" /></Group>
      </Box>
    </Frame>
  );
}
function ApiClientScreen() {
  const [ref, setRef] = useState<HTMLDivElement | null>(null);
  return (
    <Frame>
      <RailMini active={2} />
      <Box className="fb-subnav" style={{ flex: '0 0 250px' }}>
        <Group justify="space-between" mb={6}><Text className="fb-overline">Collections</Text><ActionIcon size={24} aria-label="New request">{I(IconPlus, 13)}</ActionIcon></Group>
        {[['GET', 'List customers', true], ['POST', 'Create customer', false], ['GET', 'Customer by id', false], ['DELETE', 'Remove customer', false], ['GET', 'Invoices', false]].map(([m, n, a]: any) => (
          <NavLink key={n} active={a} label={<Group gap={8} wrap="nowrap"><Text ff="monospace" size="xs" fw={700} w={44} c={m === 'GET' ? 'var(--fb-ok)' : m === 'POST' ? 'var(--fb-info)' : 'var(--fb-err)'}>{m}</Text><Text size="sm" truncate>{n}</Text></Group>} />))}
        <Text className="fb-overline" mt="md" mb={6}>Environments</Text>
        <Select size="xs" data={['Production', 'Staging', 'Local']} defaultValue="Staging" aria-label="Environment" />
      </Box>
      <Box style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box p="16px 24px" style={{ borderBottom: '1px solid var(--fb-border)' }}>
          <Group justify="space-between" mb="sm"><Breadcrumbs separator="›"><Text size="sm" c="dimmed">Customers API</Text><Text size="sm" fw={600}>List customers</Text></Breadcrumbs><Group gap={8}><Button leftSection={I(IconCode, 13)}>Code</Button><Button leftSection={I(IconShare, 13)}>Share</Button><ActionIcon radius="xl" size={32} aria-label="Account">{I(IconUser, 15)}</ActionIcon></Group></Group>
          <Group gap={8} wrap="nowrap"><Select w={110} data={['GET', 'POST', 'PUT', 'PATCH', 'DELETE']} defaultValue="GET" aria-label="Method" styles={{ input: { fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--fb-ok)' } }} />
            <TextInput style={{ flex: 1 }} ff="monospace" defaultValue="{{baseUrl}}/v1/customers?limit=20&status=active" aria-label="URL" styles={{ input: { fontFamily: 'var(--font-mono)', fontSize: 13 } }} />
            <Button size="sm" variant="filled" rightSection={I(IconSend, 14)}>Send</Button></Group>
        </Box>
        <Splitter orientation="vertical" style={{ flex: 1 }}>
          <Splitter.Pane defaultSize="45%"><Box p="sm" px="lg">
            <Tabs defaultValue="params"><Tabs.List><Tabs.Tab value="params" rightSection={<Badge size="xs" circle>2</Badge>}>Params</Tabs.Tab><Tabs.Tab value="headers" rightSection={<Badge size="xs" circle>3</Badge>}>Headers</Tabs.Tab><Tabs.Tab value="body">Body</Tabs.Tab><Tabs.Tab value="auth">Auth</Tabs.Tab><Tabs.Tab value="tests">Tests</Tabs.Tab></Tabs.List>
              <Tabs.Panel value="params" pt="sm"><Table className="fb-table-frame"><Table.Thead><Table.Tr><Table.Th w={30} /><Table.Th>Key</Table.Th><Table.Th>Value</Table.Th><Table.Th>Description</Table.Th></Table.Tr></Table.Thead><Table.Tbody>
                {[['limit', '20', 'Page size'], ['status', 'active', 'Filter by status']].map(([k, v, d]) => <Table.Tr key={k}><Table.Td><Checkbox defaultChecked aria-label={`Enable ${k}`} /></Table.Td><Table.Td ff="monospace" fz={13}>{k}</Table.Td><Table.Td ff="monospace" fz={13}>{v}</Table.Td><Table.Td c="dimmed" fz={13}>{d}</Table.Td></Table.Tr>)}</Table.Tbody></Table></Tabs.Panel></Tabs>
          </Box></Splitter.Pane>
          <Splitter.Pane defaultSize="55%"><Box p="sm" px="lg">
            <Group justify="space-between" mb="xs"><Group gap="sm"><Text fw={600} size="sm">Response</Text><Badge color="fbOk" variant="light" ff="monospace">200 OK</Badge><Text size="xs" c="dimmed" ff="monospace">142 ms · 2.3 KB</Text></Group><SegmentedControl size="xs" aria-label="Response format" data={['Pretty', 'Raw', 'Headers']} /></Group>
            <pre className="fb-code-block">{'{\n  "data": [\n    { "id": "cus_1042", "name": "Acme Corp", "status": "active" },\n    { "id": "cus_1043", "name": "Globex", "status": "active" }\n  ],\n  "next": "cus_1044"\n}'}</pre>
          </Box></Splitter.Pane>
        </Splitter>
      </Box>
    </Frame>
  );
}

/* =========================================================== REGISTRY & MOUNT */
export const DEMOS: Record<string, () => React.ReactElement> = {
  Button: ButtonDemo, ActionIcon: ActionIconDemo, UtilityButtons: CloseCopyFileDemo, ToggleButton: ToggleButtonDemo, SplitButton: SplitButtonDemo, ToggleToolbar: ToggleToolbarDemo, ActionBar: ActionBarDemo,
  TextInput: TextInputDemo, NumberInput: NumberMaskDemo, Select: SelectDemo, SelectDropdown: SelectOpenDemo, CascaderTreeSelect: CascaderTreeSelectDemo, InputGroup: InputGroupDemo, InputSections: InputSectionsDemo, Combobox: ComboboxDemo, ComboboxMulti: ComboboxMultiDemo,
  Checkbox: CheckboxDemo, Radio: RadioDemo, Switch: SwitchChipDemo, Slider: SliderDemo, Rating: RatingDemo, Brand: BrandDemo, ColorInput: ColorDemo, FileInput: FileJsonFieldsetDemo,
  NavLink: NavLinkDemo, Sidebar: SidebarDemo, Tabs: TabsDemo, DataGrid: DataGridDemo, DataGridTree: DataGridTreeDemo, Breadcrumbs: BreadcrumbsDemo, Pagination: PaginationDemo, Stepper: StepperDemo, Tree: TreeTocMenubarDemo,
  Alert: AlertDemo, Notification: NotificationDemo, Progress: ProgressDemo, Skeleton: SkeletonDemo, EmptyState: EmptyStateDemo, LoadingOverlay: LoadingOverlayDemo,
  Modal: ModalDemo, ConfirmDialog: ConfirmDemo, Drawer: DrawerDemo, Menu: PopoverMenuDemo, Tooltip: TooltipHoverDemo, Dialog: DialogOverlayDemo, Tour: TourDemo, Spotlight: SpotlightDemo,
  Badge: BadgeDemo, Avatar: AvatarIndicatorDemo, Card: CardPaperDemo, Table: TableDemo, Timeline: ListTimelineDemo, Accordion: AccordionSpoilerDemo, ThemeIcon: ThemeIconKbdDemo, Image: ImageMediaDemo, OverflowList: MarqueeOverflowScrollerDemo,
  Typography: TypographyDemo, Code: TextBitsDemo,
  Layout: LayoutDemo, ScrollArea: ScrollSplitterDemo, AppShell: AppShellDemo,
  DatePickerInput: DatesInputsDemo, Calendar: CalendarDemo,
  AreaChart: AreaLineDemo, BarChart: BarCompositeDemo, DonutChart: DonutPieDemo, RadarChart: RadarScatterDemo, FunnelChart: FunnelHeatmapDemo, Treemap: HierarchyChartsDemo, CandlestickChart: FinanceChartsDemo,
  Dropzone: DropzoneDemo, Carousel: CarouselDemo,
  SectionCard: SectionCardDemo, ListRow: ListRowDemo, Attention: AttentionDemo, Kanban: KanbanDemo, StatCard: StatCardsDemo, AuthCard: AuthCardDemo, Appearance: AppearanceDemo, AccentOverview: AccentOverviewDemo,
  DashboardScreen, WikiScreen, TicketsScreen, ApiClientScreen,
  ...Object.fromEntries(Object.entries(DEMOS2).map(([k, C]) => [k, () => <C />])),
  ...Object.fromEntries(Object.entries(DEMOS3).map(([k, C]) => [k, () => <C />])),
  ...Object.fromEntries(Object.entries(DEMOS4).map(([k, C]) => [k, () => <C />])),
  ...Object.fromEntries(Object.entries(DEMOS_AI).map(([k, C]) => [k, () => <C />])),
  ...Object.fromEntries(Object.entries(DEMOS_WF).map(([k, C]) => [k, () => <C />])),
};

function useHtmlTheme(): 'light' | 'dark' {
  const read = () => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  const [t, setT] = useState<'light' | 'dark'>(read);
  useEffect(() => { const o = new MutationObserver(() => setT(read())); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return () => o.disconnect(); }, []);
  return t;
}
function Root({ name }: { name: string }) {
  const scheme = useHtmlTheme();
  const Demo = DEMOS[name];
  // A host page may preset the accent (window.FLYBYTE_ACCENT) and change it live ('flybyte:accent' event with the accent key).
  const preset = (window as any).FLYBYTE_ACCENT;
  const [accent, setAccent] = useState<FlybyteAccent>(preset && preset in FLYBYTE_ACCENTS ? preset : name === 'Appearance' ? 'fbBlue' : 'fbGray');
  useEffect(() => {
    const onAccent = (e: Event) => { const a = (e as CustomEvent).detail; if (a in FLYBYTE_ACCENTS) setAccent(a); };
    window.addEventListener('flybyte:accent', onAccent);
    return () => window.removeEventListener('flybyte:accent', onAccent);
  }, []);
  const theme = React.useMemo(() => mergeThemeOverrides(flybyteTheme, { primaryColor: accent }), [accent]);
  return (
    <AccentCtx.Provider value={{ accent, setAccent }}>
    <MantineProvider theme={theme} cssVariablesResolver={flybyteCssVariables} forceColorScheme={scheme}>
      <ModalsProvider>
        <Notifications position="top-right" />
        <Box className="fb-app" p={name.endsWith('Screen') ? 0 : 'md'} style={{ background: 'var(--fb-body)' }}>{Demo ? <Demo /> : <Text c="var(--fb-err)">Unknown demo: {name}</Text>}</Box>
      </ModalsProvider>
    </MantineProvider>
    </AccentCtx.Provider>
  );
}
const roots = new WeakMap<Element, Root>();
export function mount(name: string, el?: Element | null) {
  const target = el || document.getElementById('root') || document.body.appendChild(document.createElement('div'));
  let r = roots.get(target); if (!r) { r = createRoot(target); roots.set(target, r); }
  r.render(<Root name={name} />);
}
export const names = Object.keys(DEMOS);
