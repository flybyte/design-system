// Flybyte UI — mobile components for the Capacitor app (and the web on phones).
// MobileLayout, MobileHeader, MobileTabBar, BottomSheet, ActionSheet, MobileList (+ section, item), useLongPress,
// and PhoneFrame for previews. Sizes follow the touch rules in mobile.md: 44px minimum targets, 56px list rows,
// safe areas via --fb-safe-top / --fb-safe-bottom (defaulting to env(safe-area-inset-*)).
import React, { createContext, useContext, useRef, useState } from 'react';
import {
  Badge, Box, Button, Checkbox, Chip, Drawer, Group, ScrollArea, Stack, Switch, Text, TextInput, Title, UnstyledButton, ActionIcon,
} from '@mantine/core';
import {
  IconAlertTriangle, IconBell, IconBellOff, IconCheck, IconChevronLeft, IconChevronRight, IconClock, IconCopy, IconDots, IconExternalLink,
  IconFilter, IconGitPullRequest, IconHome, IconInbox, IconLogout, IconPlus, IconRobot, IconRocket, IconSearch, IconSettings,
  IconTrash, IconUser,
} from '@tabler/icons-react';

const I = (C: any, s = 20) => <C size={s} stroke={1.75} />;
const L = ({ children }: { children: React.ReactNode }) => <Text size="xs" fw={600} c="dimmed" mb={6}>{children}</Text>;

/* ============================================================== Preview frame */
const FrameTarget = createContext<HTMLElement | null>(null);

/** A phone-sized frame for previews and docs: sets data-platform="mobile" (touch sizes), emulates the safe areas and
 *  keeps sheets inside the frame. Not needed in the app itself. */
export function PhoneFrame({ children, height = 720, label = 'Phone preview', statusBar = true }: { children: React.ReactNode; height?: number; label?: string; statusBar?: boolean }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setEl} className="fb-phone" data-platform="mobile" style={{ height }} role="group" aria-label={label} data-statusbar={statusBar || undefined}>
      {statusBar && <div className="fb-phone-status" aria-hidden="true"><span>9:41</span><span className="fb-phone-dots"><i /><i /><i /></span></div>}
      <FrameTarget.Provider value={el}><div className="fb-phone-screen">{children}</div></FrameTarget.Provider>
      <div className="fb-phone-home" aria-hidden="true" />
    </div>
  );
}

/* ============================================================== Layout */
/** Screen skeleton: header on top, scrolling content, optional action footer (primary actions), tab bar at the bottom. */
export function MobileLayout({ header, tabBar, footer, children }: { header?: React.ReactNode; tabBar?: React.ReactNode; footer?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="fb-mlayout">
      {header}
      <main className="fb-mlayout-main">{children}</main>
      {footer && <div className="fb-mfooter">{footer}</div>}
      {tabBar}
    </div>
  );
}

/** Top bar: back button (labelled with the parent), title, up to two actions. `large` = big title for top-level screens. */
export function MobileHeader({ title, back, actions, large = false, children }: {
  title: string; back?: { label: string; onClick: () => void }; actions?: React.ReactNode; large?: boolean; children?: React.ReactNode;
}) {
  return (
    <header className="fb-mheader" data-large={large || undefined}>
      <div className="fb-mheader-bar">
        {back ? (
          <UnstyledButton className="fb-mheader-back" onClick={back.onClick} aria-label={`Back to ${back.label}`}>
            {I(IconChevronLeft, 22)}<span>{back.label}</span>
          </UnstyledButton>
        ) : <span className="fb-mheader-spacer" />}
        {!large && <Text component="h1" className="fb-mheader-title" truncate>{title}</Text>}
        <Group gap={2} wrap="nowrap" className="fb-mheader-actions">{actions}</Group>
      </div>
      {large && <Title order={1} className="fb-mheader-large">{title}</Title>}
      {children && <div className="fb-mheader-extra">{children}</div>}
    </header>
  );
}

export type TabItem = { value: string; label: string; icon: any; badge?: number };
/** Bottom navigation: 3–5 top-level sections, icon + label always visible, hint badge for items waiting on the user. */
export function MobileTabBar({ items, value, onChange, label = 'Main' }: { items: TabItem[]; value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <nav className="fb-tabbar" aria-label={label}>
      {items.map((it) => {
        const active = it.value === value;
        return (
          <UnstyledButton key={it.value} className="fb-tabbar-item" data-active={active || undefined} aria-current={active ? 'page' : undefined} onClick={() => onChange(it.value)}>
            <span className="fb-tabbar-icon">{I(it.icon, 22)}{!!it.badge && <span className="fb-tabbar-badge" aria-hidden="true">{it.badge}</span>}</span>
            <span className="fb-tabbar-label">{it.label}</span>{!!it.badge && <span className="sr-only">{`, ${it.badge} new`}</span>}
          </UnstyledButton>
        );
      })}
    </nav>
  );
}

/* ============================================================== Sheets */
/** Panel from the bottom for short tasks, filters, pickers and details. Drag the handle down (or tap outside, or Escape) to close.
 *  `footer` holds the full-width actions. `demoStill` keeps it open without trapping focus (previews only). */
export function BottomSheet({ opened, onClose, title, children, footer, demoStill = false }: {
  opened: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; demoStill?: boolean;
}) {
  const target = useContext(FrameTarget);
  const [dy, setDy] = useState(0);
  const start = useRef<number | null>(null);
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return; // let the close button work
    start.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { if (start.current !== null) setDy(Math.max(0, e.clientY - start.current)); };
  const up = () => { if (start.current === null) return; start.current = null; if (dy > 80) onClose(); setDy(0); };
  return (
    <Drawer.Root opened={opened} onClose={onClose} position="bottom" size="auto" portalProps={target ? { target } : undefined}
      trapFocus={!demoStill} lockScroll={!demoStill && !target} returnFocus>
      <Drawer.Overlay color="var(--fb-overlay)" backgroundOpacity={1} blur={1.5} />
      <Drawer.Content className="fb-sheet" style={{ translate: `0 ${dy}px`, transition: dy ? 'none' : undefined }}>
        <div className="fb-sheet-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true"><span /></div>
        <Drawer.Header className="fb-sheet-head" onPointerDown={down} onPointerMove={move} onPointerUp={up}>
          <Drawer.Title className="fb-sheet-title">{title}</Drawer.Title>
          <Drawer.CloseButton aria-label="Close" />
        </Drawer.Header>
        <Drawer.Body className="fb-sheet-body">{children}</Drawer.Body>
        {footer && <div className="fb-sheet-footer">{footer}</div>}
      </Drawer.Content>
    </Drawer.Root>
  );
}

export type SheetAction = { label: string; icon?: any; onClick?: () => void; danger?: boolean; disabled?: boolean };
/** Actions for an item, replacing Menu and ContextMenu on phones. Large rows, destructive action in red and last, Cancel below. */
export function ActionSheet({ opened, onClose, title, description, actions, demoStill }: {
  opened: boolean; onClose: () => void; title: string; description?: string; actions: SheetAction[]; demoStill?: boolean;
}) {
  return (
    <BottomSheet opened={opened} onClose={onClose} title={title} demoStill={demoStill}
      footer={<Button fullWidth size="md" variant="default" onClick={onClose}>Cancel</Button>}>
      {description && <Text size="sm" c="dimmed" mb="xs">{description}</Text>}
      <div className="fb-asheet">
        {actions.map((a) => (
          <UnstyledButton key={a.label} className="fb-asheet-item" data-danger={a.danger || undefined} disabled={a.disabled}
            onClick={() => { a.onClick?.(); onClose(); }}>
            {a.icon && I(a.icon)}<span>{a.label}</span>
          </UnstyledButton>
        ))}
      </div>
    </BottomSheet>
  );
}

/* ============================================================== Lists */
/** Long-press (500ms) or the context-menu gesture/key calls `fn`; a click right after a long-press is swallowed. */
export function useLongPress(fn?: () => void, ms = 500) {
  const t = useRef<number | undefined>(undefined);
  const fired = useRef(false);
  if (!fn) return {};
  const clear = () => window.clearTimeout(t.current);
  return {
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') return; fired.current = false; t.current = window.setTimeout(() => { fired.current = true; fn(); }, ms); },
    onPointerUp: clear, onPointerLeave: clear, onPointerCancel: clear, onPointerMove: (e: React.PointerEvent) => { if (Math.abs(e.movementY) + Math.abs(e.movementX) > 6) clear(); },
    onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); clear(); if (!fired.current) fn(); fired.current = true; window.setTimeout(() => { fired.current = false; }, 400); },
    onClickCapture: (e: React.MouseEvent) => { if (fired.current) { e.preventDefault(); e.stopPropagation(); fired.current = false; } },
  };
}

export function MobileList({ children, label, inset = true }: { children: React.ReactNode; label?: string; inset?: boolean }) {
  return <div className="fb-mlist" data-flush={!inset || undefined} aria-label={label}>{children}</div>;
}
export function MobileListSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="fb-mlist-section">
      {title && <h2 className="fb-mlist-title">{title}</h2>}
      <div className="fb-mlist-group" role="list">{children}</div>
    </section>
  );
}
/** Row: leading icon/avatar, title + description, trailing value/badge/control, chevron when it opens a page.
 *  `attention` marks items that wait on the user (hint bar); `onLongPress` opens the item's ActionSheet. */
export function MobileListItem({ leading, title, description, trailing, onClick, chevron, attention, danger, onLongPress, center }: {
  leading?: React.ReactNode; title: string; description?: React.ReactNode; trailing?: React.ReactNode; onClick?: () => void;
  chevron?: boolean; attention?: boolean; danger?: boolean; onLongPress?: () => void; center?: boolean;
}) {
  const lp = useLongPress(onLongPress);
  const body = (
    <>
      {leading && <span className="fb-mrow-lead">{leading}</span>}
      <span className="fb-mrow-text">
        <span className="fb-mrow-title">{title}</span>
        {description && <span className="fb-mrow-desc">{description}</span>}
      </span>
      {trailing && <span className="fb-mrow-trail">{trailing}</span>}
      {chevron && <span className="fb-mrow-chev" aria-hidden="true">{I(IconChevronRight, 18)}</span>}
    </>
  );
  return (
    <div role="listitem" className="fb-mrow-wrap">
      {onClick ? (
        <UnstyledButton className="fb-mrow" data-attention={attention || undefined} data-danger={danger || undefined} data-center={center || undefined} onClick={onClick} {...lp}>{body}</UnstyledButton>
      ) : (
        <div className="fb-mrow" data-attention={attention || undefined} {...lp}>{body}</div>
      )}
    </div>
  );
}

const Tile = ({ icon, tone = 'neutral' }: { icon: any; tone?: 'neutral' | 'hint' | 'ok' | 'err' | 'info' }) => <span className="fb-mtile" data-tone={tone}>{I(icon, 18)}</span>;

/* ============================================================== Demos */
const TABS: TabItem[] = [
  { value: 'home', label: 'Home', icon: IconHome },
  { value: 'inbox', label: 'Inbox', icon: IconInbox, badge: 3 },
  { value: 'agents', label: 'Agents', icon: IconRobot },
  { value: 'settings', label: 'Settings', icon: IconSettings },
];

function MobileHeaderDemo() {
  return (
    <Group gap="xl" align="flex-start">
      <div><L>Top-level screen: large title, actions</L>
        <PhoneFrame height={210} label="Large title header">
          <MobileHeader large title="Inbox" actions={<><ActionIcon variant="subtle" aria-label="Filter">{I(IconFilter)}</ActionIcon><ActionIcon variant="subtle" aria-label="New task">{I(IconPlus)}</ActionIcon></>} />
        </PhoneFrame></div>
      <div><L>Detail screen: back to the parent, title, more</L>
        <PhoneFrame height={210} label="Detail header">
          <MobileHeader title="Deploy billing-service" back={{ label: 'Inbox', onClick: () => {} }} actions={<ActionIcon variant="subtle" aria-label="More actions">{I(IconDots)}</ActionIcon>} />
        </PhoneFrame></div>
      <div><L>With a search field</L>
        <PhoneFrame height={210} label="Header with search">
          <MobileHeader title="Agents" back={{ label: 'Home', onClick: () => {} }}>
            <TextInput aria-label="Search agents" placeholder="Search agents" leftSection={I(IconSearch, 18)} />
          </MobileHeader>
        </PhoneFrame></div>
    </Group>
  );
}

function MobileTabBarDemo() {
  const [v, setV] = useState('inbox');
  const [v5, setV5] = useState('home');
  const five: TabItem[] = [...TABS.slice(0, 3), { value: 'alerts', label: 'Alerts', icon: IconBell, badge: 12 }, { value: 'me', label: 'Account', icon: IconUser }];
  return (
    <Group gap="xl" align="flex-start">
      <div><L>4 sections, interactive</L>
        <PhoneFrame height={230} statusBar={false} label="Tab bar with 4 sections">
          <MobileLayout tabBar={<MobileTabBar items={TABS} value={v} onChange={setV} />}>
            <Text p="md" size="sm" c="dimmed">Current section: <b>{TABS.find((t) => t.value === v)?.label}</b></Text>
          </MobileLayout>
        </PhoneFrame></div>
      <div><L>5 sections (the maximum)</L>
        <PhoneFrame height={230} statusBar={false} label="Tab bar with 5 sections">
          <MobileLayout tabBar={<MobileTabBar items={five} value={v5} onChange={setV5} label="Main (5)" />}>
            <Text p="md" size="sm" c="dimmed">More than 5? Put the rest under Account or a "More" page, never in a sixth tab.</Text>
          </MobileLayout>
        </PhoneFrame></div>
    </Group>
  );
}

function FilterSheetBody({ sel, setSel }: { sel: string[]; setSel: (v: string[]) => void }) {
  return (
    <Stack gap={0}>
      <Text size="xs" fw={700} c="dimmed" tt="uppercase" mb={4}>Status</Text>
      <Checkbox.Group value={sel} onChange={setSel}>
        <Stack gap={0}>
          {['Needs you', 'Running', 'Failed', 'Done'].map((s) => <Checkbox key={s} value={s} label={s} size="md" className="fb-sheet-check" />)}
        </Stack>
      </Checkbox.Group>
      <Switch mt="md" size="md" label="Only my agents" defaultChecked />
    </Stack>
  );
}

function BottomSheetDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [sel, setSel] = useState<string[]>(['Needs you', 'Running']);
  const list = (
    <MobileList>
      <MobileListSection title="Today">
        <MobileListItem leading={<Tile icon={IconRocket} tone="info" />} title="Deploy billing-service" description="Running · 2 min" chevron onClick={() => {}} />
        <MobileListItem leading={<Tile icon={IconGitPullRequest} />} title="Review PR #418" description="Waiting · 1 h" chevron onClick={() => {}} />
      </MobileListSection>
    </MobileList>
  );
  return (
    <Group gap="xl" align="flex-start">
      <div><L>Filters: content, full-width Apply in the footer</L>
        <PhoneFrame height={600} label="Bottom sheet with filters">
          <MobileLayout header={<MobileHeader large title="Inbox" actions={<ActionIcon variant="subtle" aria-label="Filter" onClick={() => setA(true)}>{I(IconFilter)}</ActionIcon>} />}>{list}</MobileLayout>
          <BottomSheet opened={a} onClose={() => setA(false)} title="Filter" demoStill
            footer={<Group grow><Button size="md" variant="default" onClick={() => setSel([])}>Clear</Button><Button size="md" variant="filled" onClick={() => setA(false)}>Show results</Button></Group>}>
            <FilterSheetBody sel={sel} setSel={setSel} />
          </BottomSheet>
        </PhoneFrame></div>
      <div><L>Details instead of a tooltip (tap the info row)</L>
        <PhoneFrame height={600} label="Bottom sheet with details">
          <MobileLayout header={<MobileHeader title="Run #4812" back={{ label: 'Agents', onClick: () => {} }} />}>
            <MobileList>
              <MobileListSection>
                <MobileListItem title="Status" trailing={<Badge color="fbOk">Succeeded</Badge>} />
                <MobileListItem title="Duration" trailing={<Text ff="monospace" size="sm">4 min 12 s</Text>} />
                <MobileListItem title="Why was it slow?" leading={<Tile icon={IconClock} />} chevron onClick={() => setB(true)} />
              </MobileListSection>
            </MobileList>
          </MobileLayout>
          <BottomSheet opened={b} onClose={() => setB(false)} title="Why was it slow?">
            <Text size="sm">The migration step waited 3 minutes for a database lock held by the nightly backup. The backup now runs 30 minutes earlier.</Text>
          </BottomSheet>
        </PhoneFrame></div>
    </Group>
  );
}

const ITEM_ACTIONS = (onDone: (s: string) => void): SheetAction[] => [
  { label: 'Open in browser', icon: IconExternalLink, onClick: () => onDone('Opened in browser') },
  { label: 'Copy link', icon: IconCopy, onClick: () => onDone('Link copied') },
  { label: 'Mute notifications', icon: IconBellOff, onClick: () => onDone('Muted') },
  { label: 'Delete', icon: IconTrash, danger: true, onClick: () => onDone('Deleted') },
];

function ActionSheetDemo() {
  const [open, setOpen] = useState(true);
  const [done, setDone] = useState('');
  return (
    <Group gap="xl" align="flex-start">
      <div><L>Long-press a row, or tap "More"</L>
        <PhoneFrame height={600} label="Action sheet">
          <MobileLayout header={<MobileHeader title="Deploy billing-service" back={{ label: 'Inbox', onClick: () => {} }} actions={<ActionIcon variant="subtle" aria-label="More actions" onClick={() => setOpen(true)}>{I(IconDots)}</ActionIcon>} />}>
            <Box p="md">
              <Text size="sm" c="dimmed">{done ? `Last action: ${done}` : 'Choose an action from the sheet.'}</Text>
            </Box>
          </MobileLayout>
          <ActionSheet opened={open} onClose={() => setOpen(false)} title="Deploy billing-service" description="production · started 09:12" actions={ITEM_ACTIONS(setDone)} demoStill />
        </PhoneFrame></div>
    </Group>
  );
}

function MobileListDemo() {
  const [notif, setNotif] = useState(true);
  return (
    <Group gap="xl" align="flex-start">
      <div><L>Navigation, values, attention, settings</L>
        <PhoneFrame height={640} label="Mobile list">
          <MobileLayout header={<MobileHeader large title="Settings" />}>
            <MobileList>
              <MobileListSection title="Needs you">
                <MobileListItem attention leading={<Tile icon={IconAlertTriangle} tone="hint" />} title="Approve deploy" description="billing-service → production" trailing={<Badge color="fbHint">Needs you</Badge>} chevron onClick={() => {}} />
              </MobileListSection>
              <MobileListSection title="Account">
                <MobileListItem leading={<Tile icon={IconUser} />} title="Profile" description="Frida Muster" chevron onClick={() => {}} />
                <MobileListItem leading={<Tile icon={IconBell} />} title="Notifications" trailing={<Switch size="md" checked={notif} onChange={(e) => setNotif(e.currentTarget.checked)} aria-label="Notifications" />} />
                <MobileListItem leading={<Tile icon={IconSettings} />} title="Theme" trailing={<Text size="sm" c="dimmed">Automatic</Text>} chevron onClick={() => {}} />
              </MobileListSection>
              <MobileListSection>
                <MobileListItem title="Sign out" danger center onClick={() => {}} leading={<span className="fb-mrow-icon-danger">{I(IconLogout, 18)}</span>} />
              </MobileListSection>
            </MobileList>
          </MobileLayout>
        </PhoneFrame></div>
    </Group>
  );
}

type Task = { id: string; title: string; desc: string; icon: any; tone: 'hint' | 'info' | 'ok' | 'err' | 'neutral'; status: string; color: string; attention?: boolean };
const TASKS: Task[] = [
  { id: 't1', title: 'Approve deploy: billing-service', desc: 'production · waiting 4 min', icon: IconRocket, tone: 'hint', status: 'Needs you', color: 'fbHint', attention: true },
  { id: 't2', title: 'Review PR #418', desc: 'Docs agent · waiting 1 h', icon: IconGitPullRequest, tone: 'hint', status: 'Needs you', color: 'fbHint', attention: true },
  { id: 't3', title: 'Nightly data import', desc: 'Data agent · 62 %', icon: IconRobot, tone: 'info', status: 'Running', color: 'fbInfo' },
  { id: 't4', title: 'Rotate API keys', desc: 'Ops agent · 08:40', icon: IconCheck, tone: 'ok', status: 'Done', color: 'fbOk' },
  { id: 't5', title: 'Invoice sync', desc: 'Finance agent · 07:15', icon: IconAlertTriangle, tone: 'err', status: 'Failed', color: 'fbErr' },
];

/** Mission Control on a phone: list → detail, filters in a BottomSheet, item actions in an ActionSheet, tab bar. */
function MobileApp({ startDetail = false, label }: { startDetail?: boolean; label: string }) {
  const [tab, setTab] = useState('inbox');
  const [open, setOpen] = useState<Task | null>(startDetail ? TASKS[0] : null);
  const [sheet, setSheet] = useState<Task | null>(null);
  const [filters, setFilters] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const [chip, setChip] = useState('all');
  const [toast, setToast] = useState('');
  const shown = TASKS.filter((t) => (chip === 'all' || (chip === 'needs' ? t.attention : t.status === 'Running')) && (!sel.length || sel.includes(t.status)));
  const rows = (ts: Task[]) => ts.map((t) => (
    <MobileListItem key={t.id} attention={t.attention} leading={<Tile icon={t.icon} tone={t.tone} />} title={t.title} description={t.desc}
      trailing={<Badge color={t.color}>{t.status}</Badge>} onClick={() => setOpen(t)} onLongPress={() => setSheet(t)} />
  ));
  const header = open ? (
    <MobileHeader title={open.title} back={{ label: 'Inbox', onClick: () => setOpen(null) }} actions={<ActionIcon variant="subtle" aria-label="More actions" onClick={() => setSheet(open)}>{I(IconDots)}</ActionIcon>} />
  ) : (
    <MobileHeader large title="Inbox" actions={<>
      <ActionIcon variant="subtle" aria-label={sel.length ? `Filter, ${sel.length} active` : 'Filter'} onClick={() => setFilters(true)} className="fb-mheader-filter" data-count={sel.length || undefined}>{I(IconFilter)}</ActionIcon>
      <ActionIcon variant="subtle" aria-label="New task">{I(IconPlus)}</ActionIcon></>}>
      <ScrollArea type="never" className="fb-mchips">
        <Chip.Group value={chip} onChange={(v) => setChip(v as string)}>
          <Group gap={6} wrap="nowrap"><Chip value="all" size="sm">All</Chip><Chip value="needs" size="sm">Needs you · 2</Chip><Chip value="running" size="sm">Running</Chip></Group>
        </Chip.Group>
      </ScrollArea>
    </MobileHeader>
  );
  return (
    <PhoneFrame label={label}>
      <MobileLayout header={header} tabBar={<MobileTabBar items={TABS} value={tab} onChange={setTab} />}
        footer={open?.attention ? <Group grow gap="sm"><Button size="md" variant="danger-outline" onClick={() => setToast('Denied')}>Deny</Button><Button size="md" variant="filled" onClick={() => setToast('Approved: deploy started')}>Approve</Button></Group> : undefined}>
        {open ? (
          <Stack gap="md" p="md">
            <Group gap={8}><Badge color={open.color}>{open.status}</Badge><Text size="sm" c="dimmed">{open.desc}</Text></Group>
            <Text size="sm">The deploy agent wants to release <b>billing-service 2.14.0</b> to production. Tests passed; the migration adds a default currency to existing invoices.</Text>
            <MobileList inset={false}>
              <MobileListSection title="Details">
                <MobileListItem title="Environment" trailing={<Text size="sm">production</Text>} />
                <MobileListItem title="Changes" trailing={<Text size="sm" ff="monospace">+42 −7</Text>} chevron onClick={() => {}} />
                <MobileListItem title="Requested by" trailing={<Text size="sm">Deploy agent</Text>} />
              </MobileListSection>
            </MobileList>
            {toast && <Text size="sm" c="var(--fb-ok)" role="status">{toast}</Text>}
          </Stack>
        ) : (
          <MobileList label="Tasks">
            {shown.some((t) => t.attention) && <MobileListSection title="Needs you">{rows(shown.filter((t) => t.attention))}</MobileListSection>}
            <MobileListSection title="Today">{rows(shown.filter((t) => !t.attention))}</MobileListSection>
          </MobileList>
        )}
      </MobileLayout>
      <BottomSheet opened={filters} onClose={() => setFilters(false)} title="Filter"
        footer={<Group grow><Button size="md" variant="default" onClick={() => setSel([])}>Clear</Button><Button size="md" variant="filled" onClick={() => setFilters(false)}>Show {shown.length} {shown.length === 1 ? "result" : "results"}</Button></Group>}>
        <FilterSheetBody sel={sel} setSel={setSel} />
      </BottomSheet>
      <ActionSheet opened={!!sheet} onClose={() => setSheet(null)} title={sheet?.title || 'Actions'} actions={ITEM_ACTIONS(setToast)} />
    </PhoneFrame>
  );
}

function MobileScreenDemo() {
  return (
    <Group gap="xl" align="flex-start">
      <div><L>List: tap opens, long-press shows actions, filter opens a sheet</L><MobileApp label="Mobile app, list" /></div>
      <div><L>Detail: back to the list, actions in the footer</L><MobileApp startDetail label="Mobile app, detail" /></div>
    </Group>
  );
}

export const DEMOS3: Record<string, () => React.ReactElement> = {
  MobileHeader: MobileHeaderDemo,
  MobileTabBar: MobileTabBarDemo,
  BottomSheet: BottomSheetDemo,
  ActionSheet: ActionSheetDemo,
  MobileList: MobileListDemo,
  MobileScreen: MobileScreenDemo,
};
