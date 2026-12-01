// Flybyte UI — application patterns: standard compositions and behaviour for things every app needs.
// Small helpers where the behaviour repeats; the demos at the end show the composition.
//
//   MasterDetail            list + detail; resizable split on desktop, list → detail with Back on phones
//   useUnsavedChanges       browser warning + "Discard unsaved changes?" before leaving a dirty form
//   ErrorState              what failed, what to do, Retry, technical details to copy
//   AccessDenied, PermissionHint   page-level 403 with "Request access"; disabled control that says why
//   FilterBar               search + active filters as removable chips + "Add filter" + result count
//   useShortcuts, ShortcutHelp, Keys   app shortcuts, "?" opens the list, ⌘ / Ctrl per platform
//   OfflineBanner           connection lost / back, writes queued
//   undoable                optimistic action with an Undo button in a toast
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon, SimpleGrid, Anchor, Badge, Box, Button, CloseButton, Code, Collapse, CopyButton, Group, Kbd, Menu, Modal, NavLink, Paper, Select, Splitter, Stack, Switch,
  Table, Text, TextInput, ThemeIcon, Title, Tooltip, UnstyledButton,
} from '@mantine/core';
import { useDebouncedValue, useHotkeys, useNetwork } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  IconAlertTriangle, IconCheck, IconChevronDown, IconChevronLeft, IconCopy, IconFilter, IconInbox, IconKeyboard, IconLock, IconPlus,
  IconRefresh, IconSearch, IconTrash, IconWifiOff, IconX,
} from '@tabler/icons-react';
import { useMobileLayout } from './platform';

const I = (C: any, s = 16) => <C size={s} stroke={1.75} aria-hidden />;
const L = ({ children }: { children: React.ReactNode }) => <Text size="xs" fw={600} c="dimmed" mb={6}>{children}</Text>;

/* ================================================================================ Master–detail */
/** List and detail side by side (resizable, the list keeps 280–520px); on phones the detail replaces the list and Back returns.
 *  Keep the selection in the URL (`?id=…`) so the detail can be shared and Back works. */
export function MasterDetail({ list, detail, selected, onBack, listLabel = 'List', backLabel = 'Back', forceMobile }: {
  list: React.ReactNode; detail: React.ReactNode; selected: boolean; onBack: () => void; listLabel?: string; backLabel?: string; forceMobile?: boolean;
}) {
  const auto = useMobileLayout();
  const mobile = forceMobile ?? auto;
  if (mobile) {
    return selected ? (
      <section className="fb-md-pane" aria-label="Details">
        <Button variant="subtle" leftSection={I(IconChevronLeft)} onClick={onBack} mb="xs">{backLabel}</Button>
        {detail}
      </section>
    ) : <nav className="fb-md-pane" aria-label={listLabel}>{list}</nav>;
  }
  return (
    <Splitter className="fb-md" resetOnDoubleClick>
      <Splitter.Pane defaultSize="34%" min="280px" max="520px"><nav className="fb-md-pane" aria-label={listLabel}>{list}</nav></Splitter.Pane>
      <Splitter.Pane defaultSize="66%"><section className="fb-md-pane" aria-label="Details">{detail}</section></Splitter.Pane>
    </Splitter>
  );
}

/* ================================================================================ Unsaved changes */
/** While `dirty`: the browser warns on reload/close, and `guard(action)` asks "Discard unsaved changes?" before running an
 *  in-app navigation. Use it for every editable record (pair it with the save bar, `fb-savebar`). */
export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty]);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  return {
    guard: (action: () => void) => {
      if (!dirtyRef.current) { action(); return; }
      modals.openConfirmModal({
        title: 'Discard unsaved changes?',
        children: <Text size="sm">Your changes to this page have not been saved. If you leave now, they are lost.</Text>,
        labels: { confirm: 'Discard changes', cancel: 'Keep editing' },
        confirmProps: { variant: 'danger' },
        onConfirm: action,
      });
    },
  };
}

/* ================================================================================ Error + retry */
/** A failed load: what failed (title), what the user can do (description), Retry, and the technical details to copy for support.
 *  Use inside the area that failed (a card, a table, a page); background failures use a toast with Retry instead. */
export function ErrorState({ title, description, code, onRetry, retrying = false, compact = false }: {
  title: string; description: string; code?: string; onRetry?: () => void; retrying?: boolean; compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Stack className="fb-error-state" data-compact={compact || undefined} align="center" gap="xs" role="alert">
      <ThemeIcon color="fbErr" variant="light" size={compact ? 32 : 40} radius="xl">{I(IconAlertTriangle, compact ? 16 : 20)}</ThemeIcon>
      <Text fw={600} ta="center">{title}</Text>
      <Text size="sm" c="dimmed" ta="center" maw={420}>{description}</Text>
      <Group gap="xs" mt={4}>
        {onRetry && <Button leftSection={I(IconRefresh, 14)} loading={retrying} onClick={onRetry}>Try again</Button>}
        {code && <Button variant="subtle" rightSection={<IconChevronDown size={14} aria-hidden style={{ transform: open ? 'rotate(180deg)' : undefined }} />} onClick={() => setOpen((o) => !o)} aria-expanded={open}>Details</Button>}
      </Group>
      {code && (
        <Collapse expanded={open}>
          <Group gap={6} wrap="nowrap" mt={4}>
            <Code className="fb-error-code">{code}</Code>
            <CopyButton value={code}>{({ copied, copy }) => <ActionIcon variant="subtle" aria-label={copied ? 'Copied' : 'Copy details'} onClick={copy}>{copied ? I(IconCheck, 14) : I(IconCopy, 14)}</ActionIcon>}</CopyButton>
          </Group>
        </Collapse>
      )}
    </Stack>
  );
}

/* ================================================================================ Permissions */
/** The page or area the user can't open (403): what it is, why, who decides, and a way to ask. Never a blank page or a raw error. */
export function AccessDenied({ what, owner, requested = false, onRequest }: { what: string; owner: string; requested?: boolean; onRequest?: () => void }) {
  return (
    <Stack className="fb-error-state" align="center" gap="xs">
      <ThemeIcon variant="light" color="gray" size={40} radius="xl">{I(IconLock, 20)}</ThemeIcon>
      <Text fw={600} ta="center">You don't have access to {what}</Text>
      <Text size="sm" c="dimmed" ta="center" maw={420}>Access is managed by {owner}. Ask for access, or switch to an account that has it.</Text>
      {onRequest && (requested
        ? <Badge color="fbInfo" variant="light" mt={4}>Request sent to {owner}</Badge>
        : <Button mt={4} onClick={onRequest}>Request access</Button>)}
    </Stack>
  );
}
/** A control the user may see but not use: disabled, with the reason as a visible tooltip and as its description.
 *  Hide controls the user can never use; show this when knowing it exists helps ("Only admins can delete"). */
export function PermissionHint({ allowed, reason, children }: { allowed: boolean; reason: string; children: React.ReactElement<any> }) {
  const id = React.useId();
  const phone = useMobileLayout();
  if (allowed) return children;
  // no hover on phones: the reason is visible text under the control
  if (phone) return (
    <span className="fb-perm" data-phone>
      {React.cloneElement(children, { disabled: true, 'aria-disabled': true, 'aria-describedby': id })}
      <Text id={id} size="sm" c="dimmed" mt={4}>{reason}</Text>
    </span>
  );
  return (
    <Tooltip label={reason} openDelay={0}>
      <span className="fb-perm" tabIndex={0} aria-describedby={id}>
        {React.cloneElement(children, { disabled: true, 'aria-disabled': true, tabIndex: -1 })}
        <span id={id} className="sr-only">{reason}</span>
      </span>
    </Tooltip>
  );
}

/* ================================================================================ Search + filters */
export type FilterDef = { key: string; label: string; options: string[] };
/** Search on the left; active filters as removable chips ("Status: Open ×"); "Add filter" lists what is not set yet; result count and
 *  "Clear all" on the right. Keep the state in the URL so a filtered view can be shared. */
export function FilterBar({ query, onQuery, defs, value, onChange, count, placeholder = 'Search' }: {
  query: string; onQuery: (q: string) => void; defs: FilterDef[]; value: Record<string, string>; onChange: (v: Record<string, string>) => void; count: number; placeholder?: string;
}) {
  const phone = useMobileLayout();
  const unset = defs.filter((d) => !value[d.key]);
  const active = defs.filter((d) => value[d.key]);
  return (
    <Stack gap="xs" className="fb-filterbar">
      <Group gap="xs" wrap="wrap">
        <TextInput aria-label={placeholder} placeholder={placeholder} leftSection={I(IconSearch, 14)} value={query} onChange={(e) => onQuery(e.currentTarget.value)} w={phone ? undefined : 240} style={phone ? { flex: 1, minWidth: 0 } : undefined}
          rightSection={query ? <ActionIcon variant="subtle" size={24} aria-label="Clear search" onClick={() => onQuery('')}>{I(IconX, 12)}</ActionIcon> : null} />
        <Menu position="bottom-start" width={220}>
          <Menu.Target><Button leftSection={I(IconFilter, 14)} disabled={!unset.length}>Add filter</Button></Menu.Target>
          <Menu.Dropdown>
            {unset.map((d) => (
              <React.Fragment key={d.key}>
                <Menu.Label>{d.label}</Menu.Label>
                {d.options.map((o) => <Menu.Item key={o} onClick={() => onChange({ ...value, [d.key]: o })}>{o}</Menu.Item>)}
              </React.Fragment>
            ))}
          </Menu.Dropdown>
        </Menu>
        {!phone && <Box style={{ flex: 1 }} />}
        {!phone && <Text size="sm" c="dimmed" role="status" aria-live="polite">{count} {count === 1 ? 'result' : 'results'}</Text>}
      </Group>
      {phone && <Text size="sm" c="dimmed" role="status" aria-live="polite">{count} {count === 1 ? 'result' : 'results'}</Text>}
      {active.length > 0 && (
        <Group gap={6} aria-label="Active filters" role="group" wrap={phone ? 'nowrap' : 'wrap'}>
          {active.map((d) => (
            // A chip with a real, focusable remove button (Mantine's Pill remove button is hidden from keyboard and screen readers).
            <span key={d.key} className="fb-filter-chip">
              {d.label}: <b>{value[d.key]}</b>
              <CloseButton size={20} iconSize={12} aria-label={`Remove filter ${d.label}: ${value[d.key]}`}
                onClick={() => { const next = { ...value }; delete next[d.key]; onChange(next); }} />
            </span>
          ))}
          <Anchor component="button" size="sm" onClick={() => onChange({})}>Clear all</Anchor>
        </Group>
      )}
    </Stack>
  );
}

/* ================================================================================ Keyboard shortcuts */
export type Shortcut = { keys: string; label: string; group?: string; run: () => void };
const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
/** Shows a key combination with the right modifier for the platform: "mod+k" → ⌘ K on macOS, Ctrl K elsewhere. */
export function Keys({ keys }: { keys: string }) {
  const map: Record<string, string> = isMac() ? { mod: '⌘', shift: '⇧', alt: '⌥', ctrl: '⌃' } : { mod: 'Ctrl', shift: 'Shift', alt: 'Alt', ctrl: 'Ctrl' };
  return <Group gap={4} wrap="nowrap" component="span" className="fb-kbd-hint">{keys.split('+').map((k) => <Kbd key={k}>{map[k] ?? k.toUpperCase()}</Kbd>)}</Group>;
}
const ShortcutCtx = createContext<{ list: Shortcut[]; open: () => void }>({ list: [], open: () => {} });
/** Registers app-wide shortcuts (Mantine useHotkeys: ignored while typing in fields) and "?" for the shortcut list.
 *  Conventions: mod+k search/command menu, / focus search, ? shortcuts, g then a letter for navigation, Esc closes. */
export function ShortcutProvider({ shortcuts, children }: { shortcuts: Shortcut[]; children: React.ReactNode }) {
  const [opened, setOpened] = useState(false);
  useHotkeys([['shift+?', () => setOpened(true)], ...shortcuts.map((s) => [s.keys, s.run] as [string, () => void])]);
  const value = useMemo(() => ({ list: shortcuts, open: () => setOpened(true) }), [shortcuts]);
  return (
    <ShortcutCtx.Provider value={value}>
      {children}
      <Modal opened={opened} onClose={() => setOpened(false)} title="Keyboard shortcuts" size={460}>
        <ShortcutTable list={[...shortcuts, { keys: 'shift+?', label: 'Show keyboard shortcuts', group: 'General', run: () => {} }]} />
      </Modal>
    </ShortcutCtx.Provider>
  );
}
export const useShortcuts = () => useContext(ShortcutCtx);
function ShortcutTable({ list }: { list: Shortcut[] }) {
  const groups = [...new Set(list.map((s) => s.group ?? 'General'))];
  return (
    <Stack gap="md">
      {groups.map((g) => (
        <div key={g}>
          <Text size="xs" fw={700} c="dimmed" tt="uppercase" mb={4}>{g}</Text>
          <Table verticalSpacing={6} highlightOnHover={false}>
            <Table.Tbody>{list.filter((s) => (s.group ?? 'General') === g).map((s) => <Table.Tr key={s.keys}><Table.Td>{s.label}</Table.Td><Table.Td ta="right"><Keys keys={s.keys} /></Table.Td></Table.Tr>)}</Table.Tbody>
          </Table>
        </div>
      ))}
    </Stack>
  );
}

/* ================================================================================ Offline + undo */
/** Connection lost / restored. Keep the page usable: show what still works and that changes are queued. */
export function OfflineBanner({ online, queued = 0 }: { online?: boolean; queued?: number }) {
  const net = useNetwork();
  const isOnline = online ?? net.online;
  const [wasOffline, setWasOffline] = useState(false);
  useEffect(() => { if (!isOnline) setWasOffline(true); }, [isOnline]);
  if (isOnline && !wasOffline) return null;
  return isOnline ? (
    <div className="fb-banner" data-tone="ok" role="status"><Group gap="xs" wrap="nowrap">{I(IconCheck)}<Text size="sm"><b>Back online.</b> {queued ? `${queued} queued changes were saved.` : 'Everything is up to date.'}</Text></Group></div>
  ) : (
    <div className="fb-banner" data-tone="warn" role="status"><Group gap="xs" wrap="nowrap">{I(IconWifiOff)}<Text size="sm"><b>You're offline.</b> You can keep working; {queued ? `${queued} changes are` : 'changes are'} saved when the connection is back.</Text></Group></div>
  );
}
/** Do it now, offer Undo for a few seconds: for reversible actions (archive, move, delete to trash). Irreversible actions confirm first. */
export function undoable({ message, undo, title = 'Done' }: { message: string; undo: () => void; title?: string }) {
  const id = notifications.show({
    title, autoClose: 6000, color: 'fbOk',
    message: <Group justify="space-between" wrap="nowrap" gap="sm"><Text size="sm">{message}</Text><Button size="compact-sm" variant="default" onClick={() => { undo(); notifications.hide(id); }}>Undo</Button></Group>,
  });
  return id;
}

/* ================================================================================ Demos */
type Item = { id: string; title: string; status: 'Open' | 'Waiting' | 'Closed'; owner: string; priority: 'High' | 'Normal' };
const ITEMS: Item[] = [
  { id: 'SUP-1042', title: 'Invoice PDF shows the wrong currency', status: 'Open', owner: 'Mia Keller', priority: 'High' },
  { id: 'SUP-1041', title: 'SSO login loops on Safari', status: 'Waiting', owner: 'Jonas Weber', priority: 'High' },
  { id: 'SUP-1039', title: 'Export to CSV misses the notes column', status: 'Open', owner: 'Lea Fischer', priority: 'Normal' },
  { id: 'SUP-1035', title: 'Webhook retries are not logged', status: 'Closed', owner: 'Mia Keller', priority: 'Normal' },
  { id: 'SUP-1031', title: 'Dark mode: chart labels too faint', status: 'Open', owner: 'Jonas Weber', priority: 'Normal' },
];
const STATUS_COLOR = { Open: 'fbInfo', Waiting: 'fbHint', Closed: 'gray' } as const;
const ItemRow = ({ it, selected, onSelect }: { it: Item; selected?: boolean; onSelect?: () => void }) => (
  <UnstyledButton className="fb-md-row" data-selected={selected || undefined} aria-current={selected ? 'true' : undefined} onClick={onSelect}>
    <Group justify="space-between" wrap="nowrap" gap="xs"><Text size="xs" ff="monospace" c="dimmed">{it.id}</Text><Badge size="sm" color={STATUS_COLOR[it.status]} variant="light">{it.status}</Badge></Group>
    <Text size="sm" fw={500} lineClamp={1}>{it.title}</Text>
  </UnstyledButton>
);
const Detail = ({ it }: { it: Item }) => (
  <Stack gap="xs">
    <Group gap="xs"><Text size="xs" ff="monospace" c="dimmed">{it.id}</Text><Badge size="sm" color={STATUS_COLOR[it.status]} variant="light">{it.status}</Badge>{it.priority === 'High' && <Badge size="sm" color="fbErr" variant="light">High priority</Badge>}</Group>
    <Title order={2}>{it.title}</Title>
    <Text size="sm" c="dimmed">Owner: {it.owner}</Text>
    <Text size="sm">Steps to reproduce, the customer's messages and the activity of this ticket appear here.</Text>
  </Stack>
);

function MasterDetailDemo() {
  const [sel, setSel] = useState<string | null>('SUP-1041');
  const [mSel, setMSel] = useState<string | null>(null);
  const list = (s: string | null, set: (id: string) => void) => <Stack gap={4}>{ITEMS.map((it) => <ItemRow key={it.id} it={it} selected={it.id === s} onSelect={() => set(it.id)} />)}</Stack>;
  const detail = (s: string | null) => { const it = ITEMS.find((x) => x.id === s); return it ? <Detail it={it} /> : <Stack align="center" gap={6} py="xl">{I(IconInbox, 28)}<Text size="sm" c="dimmed">Select a ticket to see its details.</Text></Stack>; };
  if (useMobileLayout()) {
    // on a phone only the phone behaviour: the detail replaces the list
    return <Paper h={330} style={{ overflow: 'auto' }}><MasterDetail listLabel="Tickets" backLabel="Tickets" selected={!!mSel} onBack={() => setMSel(null)} list={list(mSel, setMSel)} detail={detail(mSel)} /></Paper>;
  }
  return (
    <Group gap="xl" align="flex-start" wrap="nowrap">
      <Box style={{ flex: 1, minWidth: 0 }}>
        <L>Desktop: resizable split (drag, arrow keys, double-click to reset)</L>
        <Paper h={330} style={{ overflow: 'hidden' }}><MasterDetail forceMobile={false} listLabel="Tickets" selected={!!sel} onBack={() => setSel(null)} list={list(sel, setSel)} detail={detail(sel)} /></Paper>
      </Box>
      <Box w={320} style={{ flex: 'none' }}>
        <L>Phone: the detail replaces the list</L>
        <Paper h={330} style={{ overflow: 'auto' }}><MasterDetail forceMobile listLabel="Tickets (phone)" backLabel="Tickets" selected={!!mSel} onBack={() => setMSel(null)} list={list(mSel, setMSel)} detail={detail(mSel)} /></Paper>
      </Box>
    </Group>
  );
}

function UnsavedChangesDemo() {
  const saved = { name: 'Billing service', owner: 'Mia Keller' };
  const [form, setForm] = useState(saved);
  const [base, setBase] = useState(saved);
  const [section, setSection] = useState('General');
  const dirty = form.name !== base.name || form.owner !== base.owner;
  const { guard } = useUnsavedChanges(dirty);
  return (
    <Paper p={0} style={{ overflow: 'hidden' }}>
      <Group gap={0} align="stretch" wrap="nowrap">
        <Stack gap={2} p="xs" w={170} className="fb-settings-nav" component="nav" aria-label="Settings sections">
          {['General', 'Members', 'Billing'].map((s) => <NavLink key={s} component="button" label={s} active={s === section} aria-current={s === section ? 'page' : undefined} onClick={() => guard(() => { setForm(base); setSection(s); })} />)}
        </Stack>
        <Stack gap="sm" p="md" style={{ flex: 1 }}>
          <Title order={3}>{section}</Title>
          <TextInput label="Service name" value={form.name} onChange={(e) => setForm({ ...form, name: e.currentTarget.value })} />
          <Select label="Owner" data={['Mia Keller', 'Jonas Weber', 'Lea Fischer']} value={form.owner} allowDeselect={false} onChange={(v) => setForm({ ...form, owner: v ?? form.owner })} />
          <Text size="xs" c="dimmed">Change a field, then pick another section: you are asked before changes are lost. Reloading the page asks too.</Text>
        </Stack>
      </Group>
      {dirty && (
        <div className="fb-savebar" role="region" aria-label="Unsaved changes">
          <Text size="sm"><span className="fb-unsaved-dot" aria-hidden />Unsaved changes</Text>
          <Group gap="xs"><Button onClick={() => setForm(base)}>Discard</Button><Button variant="filled" onClick={() => setBase(form)}>Save</Button></Group>
        </div>
      )}
    </Paper>
  );
}

function ErrorRetryDemo() {
  const [state, setState] = useState<'error' | 'loading' | 'ok'>('error');
  const retry = () => { setState('loading'); window.setTimeout(() => setState('ok'), 900); };
  return (
    <Group gap="xl" align="flex-start" grow>
      <div>
        <L>In the area that failed (card, table, page)</L>
        <Paper p="lg" mih={250}>
          {state === 'ok' ? <Stack gap={6}><Text fw={600}>Revenue this month</Text><Text size="xl" fw={700} ff="monospace">CHF 48’210.00</Text><Text size="sm" c="dimmed">Loaded after retrying.</Text><Anchor component="button" size="sm" w="fit-content" onClick={() => setState('error')}>Show the error again</Anchor></Stack>
            : <ErrorState title="Revenue couldn't be loaded" description="The billing service did not answer. Your data is safe; try again in a moment." code="GET /api/revenue · 503 · request 7f3a-92c1" onRetry={retry} retrying={state === 'loading'} />}
        </Paper>
      </div>
      <div>
        <L>Background failure: a toast with Retry (the page stays usable)</L>
        <Paper p="lg" mih={250}>
          <Stack gap="sm" align="flex-start">
            <Text size="sm">Saving runs in the background. When it fails, say what failed and offer Retry; keep the user's input.</Text>
            <Button onClick={() => notifications.show({ color: 'fbErr', title: 'Changes not saved', autoClose: false, message: <Group justify="space-between" wrap="nowrap" gap="sm"><Text size="sm">The connection dropped while saving.</Text><Button size="compact-sm" onClick={() => notifications.clean()}>Retry</Button></Group> })}>Simulate a failed save</Button>
          </Stack>
        </Paper>
      </div>
    </Group>
  );
}

function PermissionDemo() {
  const [requested, setRequested] = useState(false);
  const [admin, setAdmin] = useState(false);
  return (
    <SimpleGrid cols={2} spacing="xl">
      <div>
        <L>Page the user can't open (403)</L>
        <Paper p="lg" mih={240}><AccessDenied what="Billing" owner="your workspace admin (Mia Keller)" requested={requested} onRequest={() => setRequested(true)} /></Paper>
      </div>
      <div>
        <L>Control the user may see but not use: disabled, with the reason</L>
        <Paper p="lg" mih={240}>
          <Stack gap="md">
            <Switch label="Signed in as an admin" checked={admin} onChange={(e) => setAdmin(e.currentTarget.checked)} />
            <Group gap="xs">
              <Button>Export</Button>
              <PermissionHint allowed={admin} reason="Only workspace admins can delete projects."><Button variant="danger-outline" leftSection={I(IconTrash, 14)}>Delete project</Button></PermissionHint>
            </Group>
            <Text size="xs" c="dimmed">Hide what the user can never use; show it disabled with the reason when knowing it exists helps.</Text>
          </Stack>
        </Paper>
      </div>
    </SimpleGrid>
  );
}

function SearchFiltersDemo() {
  const [q, setQ] = useState('');
  const [f, setF] = useState<Record<string, string>>({ status: 'Open' });
  const [dq] = useDebouncedValue(q, 200);
  const defs: FilterDef[] = [{ key: 'status', label: 'Status', options: ['Open', 'Waiting', 'Closed'] }, { key: 'priority', label: 'Priority', options: ['High', 'Normal'] }, { key: 'owner', label: 'Owner', options: ['Mia Keller', 'Jonas Weber', 'Lea Fischer'] }];
  const rows = ITEMS.filter((it) => (!dq || `${it.id} ${it.title}`.toLowerCase().includes(dq.toLowerCase())) && (!f.status || it.status === f.status) && (!f.priority || it.priority === f.priority) && (!f.owner || it.owner === f.owner));
  return (
    <Stack gap="sm">
      <FilterBar query={q} onQuery={setQ} defs={defs} value={f} onChange={setF} count={rows.length} placeholder="Search tickets" />
      <Paper p={0}>
        {rows.length ? <Stack gap={0}>{rows.map((it) => <ItemRow key={it.id} it={it} />)}</Stack>
          : <Stack align="center" gap={6} py="xl"><Text size="sm" fw={600}>No tickets match</Text><Text size="sm" c="dimmed">Change the search or remove a filter.</Text><Button size="xs" onClick={() => { setQ(''); setF({}); }}>Clear search and filters</Button></Stack>}
      </Paper>
    </Stack>
  );
}

function ShortcutsDemo() {
  const [log, setLog] = useState('Press a shortcut (focus outside text fields), or ? for the list.');
  const shortcuts: Shortcut[] = [
    { keys: 'mod+k', label: 'Open the command menu', group: 'General', run: () => setLog('mod+K → command menu') },
    { keys: '/', label: 'Focus search', group: 'General', run: () => setLog('/ → focus search') },
    { keys: 'n', label: 'New ticket', group: 'Tickets', run: () => setLog('N → new ticket') },
    { keys: 'e', label: 'Archive the selected ticket', group: 'Tickets', run: () => setLog('E → archived') },
  ];
  return (
    <ShortcutProvider shortcuts={shortcuts}>
      <ShortcutsBody log={log} />
    </ShortcutProvider>
  );
}
function ShortcutsBody({ log }: { log: string }) {
  const { list, open } = useShortcuts();
  return (
    <Group gap="xl" align="flex-start" grow>
      <div>
        <L>The shortcut list (opened with ? or the button)</L>
        <Paper p="md"><ShortcutTable list={[...list, { keys: 'shift+?', label: 'Show keyboard shortcuts', group: 'General', run: () => {} }]} /></Paper>
      </div>
      <div>
        <L>Show shortcuts where the action lives</L>
        <Paper p="md">
          <Stack gap="sm">
            <Group gap="xs"><Button leftSection={I(IconPlus, 14)} rightSection={<Keys keys="n" />}>New ticket</Button><Button leftSection={I(IconKeyboard, 14)} onClick={open}>Keyboard shortcuts</Button></Group>
            <Text size="sm" role="status" aria-live="polite">{log}</Text>
            <Text size="xs" c="dimmed">Single-key shortcuts are ignored while typing. Every shortcut also has a visible button or menu item.</Text>
          </Stack>
        </Paper>
      </div>
    </Group>
  );
}

function OfflineUndoDemo() {
  const [online, setOnline] = useState(false);
  const [items, setItems] = useState(ITEMS.slice(0, 3));
  return (
    <Group gap="xl" align="flex-start" grow>
      <div>
        <L>Connection lost and back (the banner follows the browser; the switch simulates it)</L>
        <Paper p="md"><Stack gap="sm"><Switch label="Online" checked={online} onChange={(e) => setOnline(e.currentTarget.checked)} /><OfflineBanner online={online} queued={2} /></Stack></Paper>
      </div>
      <div>
        <L>Optimistic action with Undo</L>
        <Paper p={0}>
          {items.map((it) => (
            <Group key={it.id} justify="space-between" wrap="nowrap" px="md" py={8} className="fb-row-line">
              <Text size="sm" lineClamp={1}>{it.title}</Text>
              <Button size="compact-sm" onClick={() => { const before = items; setItems(items.filter((x) => x.id !== it.id)); undoable({ title: 'Archived', message: `“${it.title}” was archived.`, undo: () => setItems(before) }); }}>Archive</Button>
            </Group>
          ))}
          {!items.length && <Text size="sm" c="dimmed" p="md">All archived. <Anchor component="button" size="sm" onClick={() => setItems(ITEMS.slice(0, 3))}>Reset</Anchor></Text>}
        </Paper>
      </div>
    </Group>
  );
}

export const DEMOS4: Record<string, () => React.ReactElement> = {
  MasterDetail: MasterDetailDemo,
  UnsavedChanges: UnsavedChangesDemo,
  ErrorRetry: ErrorRetryDemo,
  PermissionDenied: PermissionDemo,
  SearchFilters: SearchFiltersDemo,
  Shortcuts: ShortcutsDemo,
  OfflineUndo: OfflineUndoDemo,
};
