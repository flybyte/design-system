// Flybyte UI — components and templates added after the Astryx comparison (Nov 2026):
// Chat (AI conversation), ContextMenu, Banner, StatusDot + Timestamp + Timer, MetadataList, TagsInput,
// date and time ranges, LogStream, DiffViewer, and the ChatScreen / SettingsScreen templates.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon, Anchor, Avatar, Badge, Box, Button, Checkbox, Collapse, CopyButton, Divider, Group, Kbd, Loader, Menu,
  NavLink, PasswordInput, Paper, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Switch, TagsInput, Text,
  Textarea, TextInput, Title, Tooltip, UnstyledButton,
} from '@mantine/core';
import { useMobileLayout } from './platform';
import { MobileLayout, MobileHeader, MobileList, MobileListSection, MobileListItem } from './mobile';
import { DatePickerInput, DateTimePicker, TimePicker } from '@mantine/dates';
import {
  IconAlertTriangle, IconArrowUp, IconCalendar, IconBell, IconBrain, IconCheck, IconChevronRight, IconCircleCheck, IconCopy, IconCreditCard,
  IconDownload, IconEdit, IconExternalLink, IconFile, IconFolder, IconInfoCircle, IconLock, IconPaperclip, IconPlayerPause,
  IconPlayerPlay, IconPlayerStop, IconPlus, IconScissors, IconSearch, IconShare, IconSparkles, IconTool, IconTrash, IconUser,
  IconX,
} from '@tabler/icons-react';

const I = (C: any, s = 16) => <C size={s} stroke={1.75} />;
const L = ({ children }: { children: React.ReactNode }) => <Text size="xs" fw={600} c="dimmed" mb={6}>{children}</Text>;

/* =========================================================================================== Chat (AI) */
type ToolCall = { name: string; detail: string; state: 'running' | 'done' | 'approval' | 'denied' };
type Msg = { id: number; role: 'user' | 'assistant'; text: string; reasoning?: string; tools?: ToolCall[]; citations?: { n: number; title: string; url: string }[]; streaming?: boolean };

const SEED: Msg[] = [
  { id: 1, role: 'user', text: 'Why did last night’s deploy of the billing service fail?' },
  {
    id: 2, role: 'assistant',
    reasoning: 'The user asks about the billing deploy. Check the CI run, then the deploy log, then recent changes to the migration folder.',
    tools: [{ name: 'ci.get_run', detail: 'billing-service #4812', state: 'done' }, { name: 'logs.search', detail: '“migration” in deploy logs, last 24 h', state: 'done' }],
    text: 'The deploy stopped at the database migration step. Migration `0042_add_invoice_currency` adds a non-null column without a default, and the `invoices` table already has rows [1]. The run was rolled back automatically, so production is still on the previous version [2].\n\nTo fix it, give the column a default (for example `CHF`) or backfill it before adding the constraint.',
    citations: [{ n: 1, title: 'CI run #4812 · step “migrate”', url: '#' }, { n: 2, title: 'Deploy log · billing-service', url: '#' }],
  },
  { id: 3, role: 'user', text: 'Open a pull request with the default and re-run the deploy.' },
  {
    id: 4, role: 'assistant',
    tools: [{ name: 'git.create_pr', detail: 'billing-service · fix(migration): default currency', state: 'done' }, { name: 'deploy.run', detail: 'billing-service → production', state: 'approval' }],
    text: 'I opened the pull request. Re-running the deploy changes production, so it needs your approval.',
  },
];

function ToolRow({ t, onDecide }: { t: ToolCall; onDecide?: (ok: boolean) => void }) {
  const icon = t.state === 'running' ? <Loader size={12} /> : t.state === 'done' ? <IconCircleCheck size={14} color="var(--fb-ok)" />
    : t.state === 'denied' ? <IconX size={14} color="var(--fb-dimmed)" /> : <IconAlertTriangle size={14} color="var(--fb-hint)" />;
  const label = t.state === 'running' ? 'Running' : t.state === 'done' ? 'Done' : t.state === 'denied' ? 'Not run' : 'Needs your approval';
  return (
    <div className="fb-chat-tool" data-state={t.state}>
      <Group gap={8} wrap="nowrap">
        {icon}<IconTool size={13} color="var(--fb-dimmed)" />
        <Text size="xs" ff="monospace">{t.name}</Text><Text size="xs" c="dimmed" truncate style={{ flex: 1 }}>{t.detail}</Text>
        <Text size="xs" c={t.state === 'approval' ? 'var(--fb-hint-text)' : 'dimmed'} fw={t.state === 'approval' ? 600 : 400}>{label}</Text>
      </Group>
      {t.state === 'approval' && onDecide && (
        <Group gap="xs" mt={8} justify="flex-end"><Button size="compact-sm" onClick={() => onDecide(false)}>Deny</Button><Button size="compact-sm" variant="filled" onClick={() => onDecide(true)}>Approve and run</Button></Group>
      )}
    </div>
  );
}

/** Renders `code`, paragraphs and [n] citation markers. */
function RichText({ text, citations }: { text: string; citations?: Msg['citations'] }) {
  return (
    <>
      {text.split('\n\n').map((para, pi) => (
        <Text key={pi} size="sm" className="fb-reading-inline">
          {para.split(/(`[^`]+`|\[\d+\])/g).map((part, i) => {
            if (/^`[^`]+`$/.test(part)) return <code key={i} className="fb-inline-code">{part.slice(1, -1)}</code>;
            const m = part.match(/^\[(\d+)\]$/);
            if (m && citations) {
              const c = citations.find((x) => x.n === Number(m[1]));
              return c ? <Tooltip key={i} label={c.title}><Anchor href={c.url} className="fb-cite" aria-label={`Source ${c.n}: ${c.title}`}>{c.n}</Anchor></Tooltip> : part;
            }
            return <React.Fragment key={i}>{part}</React.Fragment>;
          })}
        </Text>
      ))}
    </>
  );
}

function MessageView({ m, onDecide }: { m: Msg; onDecide: (msgId: number, toolIndex: number, ok: boolean) => void }) {
  const [showReasoning, setShowReasoning] = useState(false);
  if (m.role === 'user') return <div className="fb-chat-msg" data-role="user"><div className="fb-chat-bubble"><Text size="sm">{m.text}</Text></div></div>;
  return (
    <div className="fb-chat-msg" data-role="assistant">
      <Avatar size={28} radius="xl" className="fb-chat-avatar" aria-hidden><IconSparkles size={15} /></Avatar>
      <Stack gap={8} style={{ flex: 1, minWidth: 0 }}>
        {m.reasoning && (
          <div>
            <UnstyledButton className="fb-chat-reasoning-toggle" aria-expanded={showReasoning} onClick={() => setShowReasoning((s) => !s)}>
              <IconBrain size={14} /><span>Reasoning</span><IconChevronRight size={13} className="fb-chev" data-open={showReasoning || undefined} />
            </UnstyledButton>
            <Collapse expanded={showReasoning}><Text size="xs" c="dimmed" className="fb-chat-reasoning">{m.reasoning}</Text></Collapse>
          </div>
        )}
        {m.tools?.map((t, i) => <ToolRow key={i} t={t} onDecide={(ok) => onDecide(m.id, i, ok)} />)}
        {m.text && <div><RichText text={m.text} citations={m.citations} />{m.streaming && <span className="fb-chat-caret" aria-hidden />}</div>}
        {m.citations && !m.streaming && (
          <Group gap={6}>{m.citations.map((c) => <Badge key={c.n} variant="default" tt="none" fw={500} leftSection={<Text span size="xs" ff="monospace" c="dimmed">{c.n}</Text>}>{c.title}</Badge>)}</Group>
        )}
        {!m.streaming && (
          <Group gap={2} className="fb-chat-actions">
            <CopyButton value={m.text}>{({ copied, copy }) => <Tooltip label={copied ? 'Copied' : 'Copy'}><ActionIcon variant="subtle" size="sm" aria-label="Copy answer" onClick={copy}>{copied ? <IconCheck size={14} /> : <IconCopy size={14} />}</ActionIcon></Tooltip>}</CopyButton>
            <Tooltip label="Share"><ActionIcon variant="subtle" size="sm" aria-label="Share answer"><IconShare size={14} /></ActionIcon></Tooltip>
          </Group>
        )}
      </Stack>
    </div>
  );
}

const REPLY = 'The deploy is running. Migration 0042 now completes with the default currency, and the health checks are green so far. I will tell you when it is live.';

/** The conversation: messages, tool calls with approvals, and a composer. Enter sends, Shift+Enter adds a line; Stop ends a running answer. */
export function ChatThread({ height = 520, initial = SEED, suggestions }: { height?: number; initial?: Msg[]; suggestions?: string[] }) {
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [draft, setDraft] = useState('');
  const [model, setModel] = useState<string | null>('Fast');
  const timer = useRef<number | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const busy = msgs.some((m) => m.streaming || m.tools?.some((t) => t.state === 'running'));
  useEffect(() => { viewport.current?.scrollTo({ top: viewport.current.scrollHeight }); }, [msgs]);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const stream = (text: string, tools?: ToolCall[]) => {
    const id = Date.now();
    setMsgs((ms) => [...ms, { id, role: 'assistant', text: '', streaming: true, tools: tools?.map((t) => ({ ...t, state: 'running' })) }]);
    let i = 0;
    window.setTimeout(() => {
      setMsgs((ms) => ms.map((m) => (m.id === id ? { ...m, tools: m.tools?.map((t) => ({ ...t, state: 'done' })) } : m)));
      timer.current = window.setInterval(() => {
        i += 3;
        setMsgs((ms) => ms.map((m) => (m.id === id ? { ...m, text: text.slice(0, i), streaming: i < text.length } : m)));
        if (i >= text.length && timer.current) { window.clearInterval(timer.current); timer.current = null; }
      }, 24);
    }, 600);
  };
  const stop = () => {
    if (timer.current) { window.clearInterval(timer.current); timer.current = null; }
    setMsgs((ms) => ms.map((m) => (m.streaming ? { ...m, streaming: false, text: m.text + ' …', tools: m.tools?.map((t) => (t.state === 'running' ? { ...t, state: 'denied' } : t)) } : m)));
  };
  const send = (text = draft) => {
    const t = text.trim(); if (!t || busy) return;
    setMsgs((ms) => [...ms, { id: Date.now() - 1, role: 'user', text: t }]); setDraft('');
    stream(`Here is what I found for “${t.length > 60 ? `${t.slice(0, 57)}…` : t}”: the last three runs passed, and no alerts are open for this service.`, [{ name: 'ci.list_runs', detail: 'last 3 runs', state: 'running' }]);
  };
  const decide = (msgId: number, ti: number, ok: boolean) => {
    setMsgs((ms) => ms.map((m) => (m.id === msgId ? { ...m, tools: m.tools?.map((t, j) => (j === ti ? { ...t, state: ok ? 'done' : 'denied' } : t)) } : m)));
    if (ok) stream(REPLY);
  };

  return (
    <div className="fb-chat" style={{ height }}>
      <ScrollArea className="fb-chat-log" viewportRef={viewport} type="auto" role="log" aria-label="Conversation" aria-live="polite">
        <Stack gap="lg" p="md">
          {msgs.length === 0 && suggestions && (
            <Stack align="center" gap="md" py="xl">
              <Avatar size={44} radius="xl" className="fb-chat-avatar"><IconSparkles size={22} /></Avatar>
              <Title order={3}>How can I help?</Title>
              <SimpleGrid cols={2} spacing="xs" w="100%" maw={560}>
                {suggestions.map((s) => <UnstyledButton key={s} className="fb-chat-suggestion" onClick={() => send(s)}><Text size="sm">{s}</Text></UnstyledButton>)}
              </SimpleGrid>
            </Stack>
          )}
          {msgs.map((m) => <MessageView key={m.id} m={m} onDecide={decide} />)}
        </Stack>
      </ScrollArea>
      <div className="fb-chat-composer">
        <Textarea aria-label="Message" placeholder="Ask about a service, a run or a ticket…" autosize minRows={1} maxRows={6} value={draft}
          onChange={(e) => setDraft(e.currentTarget.value)} variant="unstyled"
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
        <Group justify="space-between" gap="xs">
          <Group gap={6}>
            <Tooltip label="Attach a file"><ActionIcon variant="subtle" aria-label="Attach a file"><IconPaperclip size={16} /></ActionIcon></Tooltip>
            <Select aria-label="Model" size="xs" w={110} data={['Fast', 'Thorough']} value={model} onChange={setModel} allowDeselect={false} />
          </Group>
          <Group gap={8}>
            <Text size="xs" c="dimmed" visibleFrom="xs"><Kbd size="xs">Enter</Kbd> to send · <Kbd size="xs">Shift</Kbd>+<Kbd size="xs">Enter</Kbd> new line</Text>
            {busy
              ? <Button variant="default" leftSection={<IconPlayerStop size={14} />} onClick={stop}>Stop</Button>
              : <ActionIcon variant="filled" size="lg" aria-label="Send message" disabled={!draft.trim()} onClick={() => send()}><IconArrowUp size={17} /></ActionIcon>}
          </Group>
        </Group>
      </div>
    </div>
  );
}

function ChatDemo() { return <ChatThread height={600} />; }

/* =========================================================================================== Context menu */
const FILES = [{ name: 'Q4 roadmap.md', size: '12 KB', icon: IconFile }, { name: 'design-tokens.json', size: '24 KB', icon: IconFile }, { name: 'Screenshots', size: '18 items', icon: IconFolder }, { name: 'release-notes.md', size: '6 KB', icon: IconFile }];
/** Right-click (or the Menu key / Shift+F10) on a row opens a menu at the pointer. The same actions stay reachable through the row's … button. */
function ContextMenuDemo() {
  const [menu, setMenu] = useState<{ x: number; y: number; file: string } | null>(null);
  const [last, setLast] = useState<string>('');
  const box = useRef<HTMLDivElement>(null);
  const rows = useRef<Record<string, HTMLDivElement | null>>({});
  const dropdown = useRef<HTMLDivElement>(null);
  const returnTo = useRef<string | null>(null);
  const openAt = (file: string, x: number, y: number) => { returnTo.current = null; const r = box.current!.getBoundingClientRect(); setMenu({ file, x: x - r.left, y: y - r.top }); };
  // focus goes back to the row the menu was opened on (not to the menu's invisible anchor), again once the
  // closing transition has ended: until then the dropdown's focus trap is active and can pull focus back
  // only when focus is still in the menu or was lost: never take it from where the user has moved it since
  const refocus = () => {
    const f = returnTo.current, a = document.activeElement;
    if (f && (!a || a === document.body || dropdown.current?.contains(a))) rows.current[f]?.focus();
  };
  const close = () => { returnTo.current = menu?.file ?? null; setMenu(null); requestAnimationFrame(refocus); };
  const act = (a: string) => { setLast(`${a} · ${menu?.file}`); close(); };
  // Escape and clicks outside are handled here (Mantine's own close handling is off), so a closing menu can't close the next one
  useEffect(() => {
    if (!menu) return;
    const down = (e: MouseEvent) => { if (!dropdown.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    const t = window.setTimeout(() => document.addEventListener('mousedown', down), 0);
    document.addEventListener('keydown', key);
    return () => { window.clearTimeout(t); document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  });
  return (
    <Stack gap="xs">
      <Text size="sm" c="dimmed">Right-click a row (or focus it and press <Kbd size="xs">Shift</Kbd>+<Kbd size="xs">F10</Kbd>).</Text>
      <Box ref={box} pos="relative" maw={560}>
        <Paper withBorder radius="sm">
          {FILES.map((f) => (
            <Group key={f.name} ref={(el) => { rows.current[f.name] = el; }} className="fb-ctx-row" data-active={menu?.file === f.name || undefined} tabIndex={0} wrap="nowrap" justify="space-between" px="sm" py={8} aria-label={`${f.name}, ${f.size}`}
              onContextMenu={(e) => { e.preventDefault(); openAt(f.name, e.clientX, e.clientY); }}
              onKeyDown={(e) => { if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); openAt(f.name, r.left + 24, r.bottom - 4); } }}>
              <Group gap={8} wrap="nowrap">{I(f.icon, 16)}<Text size="sm">{f.name}</Text></Group>
              <Text size="xs" c="dimmed">{f.size}</Text>
            </Group>
          ))}
        </Paper>
        <Menu opened={!!menu} position="bottom-start" offset={2} withinPortal={false} trapFocus returnFocus={false} closeOnEscape={false} closeOnClickOutside={false} closeOnItemClick={false} transitionProps={{ onExited: () => { refocus(); returnTo.current = null; } }}>
          <Menu.Target><div aria-hidden="true" style={{ position: 'absolute', left: menu?.x ?? 0, top: menu?.y ?? 0, width: 1, height: 1 }} /></Menu.Target>
          <Menu.Dropdown ref={dropdown} aria-label={`Actions for ${menu?.file ?? ''}`}>
            <Menu.Label>{menu?.file}</Menu.Label>
            <Menu.Item leftSection={I(IconExternalLink, 14)} rightSection={<Text size="xs" c="dimmed">Enter</Text>} onClick={() => act('Open')}>Open</Menu.Item>
            <Menu.Item leftSection={I(IconEdit, 14)} rightSection={<Text size="xs" c="dimmed">F2</Text>} onClick={() => act('Rename')}>Rename</Menu.Item>
            <Menu.Item leftSection={I(IconCopy, 14)} rightSection={<Text size="xs" c="dimmed">⌘D</Text>} onClick={() => act('Duplicate')}>Duplicate</Menu.Item>
            <Menu.Item leftSection={I(IconScissors, 14)} onClick={() => act('Move')}>Move to…</Menu.Item>
            <Menu.Item leftSection={I(IconDownload, 14)} onClick={() => act('Download')}>Download</Menu.Item>
            <Menu.Divider />
            <Menu.Item leftSection={I(IconTrash, 14)} color="fbErr" rightSection={<Text size="xs" c="dimmed">⌫</Text>} onClick={() => act('Delete')}>Delete</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Box>
      <Text size="xs" c="dimmed" aria-live="polite">{last ? `Last action: ${last}` : ' '}</Text>
    </Stack>
  );
}

/* =========================================================================================== Banner */
/** Page-wide message above the app's content: a system notice that applies to the whole page or account. */
function Banner({ tone, children, action, onClose }: { tone: 'info' | 'warn' | 'err' | 'ok'; children: React.ReactNode; action?: React.ReactNode; onClose?: () => void }) {
  const icon = { info: IconInfoCircle, warn: IconAlertTriangle, err: IconAlertTriangle, ok: IconCircleCheck }[tone];
  return (
    <div className="fb-banner" data-tone={tone} role={tone === 'err' ? 'alert' : 'status'}>
      <Group gap={10} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>{I(icon, 16)}<Text size="sm" style={{ flex: 1 }}>{children}</Text></Group>
      {action}
      {onClose && <CloseButton onClose={onClose} />}
    </div>
  );
}
const CloseButton = ({ onClose }: { onClose: () => void }) => <ActionIcon variant="subtle" size="sm" aria-label="Dismiss" onClick={onClose} className="fb-banner-close"><IconX size={14} /></ActionIcon>;
function BannerDemo() {
  const [shown, setShown] = useState({ info: true, warn: true, err: true, ok: true });
  const hide = (k: keyof typeof shown) => setShown((s) => ({ ...s, [k]: false }));
  return (
    <Stack gap="sm">
      {shown.info && <Banner tone="info" onClose={() => hide('info')} action={<Anchor size="sm" href="#">Read the notes</Anchor>}>Scheduled maintenance on 3 Dec, 22:00–23:00 CET. Deploys are paused during the window.</Banner>}
      {shown.warn && <Banner tone="warn" action={<Button size="compact-sm" variant="filled">Add a card</Button>}>Your trial ends in 3 days. Add a payment method to keep your workspace.</Banner>}
      {shown.err && <Banner tone="err" action={<Button size="compact-sm">Retry</Button>}>We can’t reach the build servers. New runs are queued and will start when the connection is back.</Banner>}
      {shown.ok && <Banner tone="ok" onClose={() => hide('ok')}>All systems are back to normal.</Banner>}
      {!Object.values(shown).some(Boolean) && <Button w="fit-content" onClick={() => setShown({ info: true, warn: true, err: true, ok: true })}>Show again</Button>}
    </Stack>
  );
}

/* =========================================================================================== Status dot, timestamp, timer */
type Presence = 'online' | 'away' | 'busy' | 'offline' | 'live';
const PRESENCE: Record<Presence, { label: string; color: string }> = {
  online: { label: 'Online', color: 'var(--fb-ok)' }, away: { label: 'Away', color: 'var(--fb-warn)' }, busy: { label: 'Busy', color: 'var(--fb-err)' },
  offline: { label: 'Offline', color: 'var(--fb-dimmed)' }, live: { label: 'Live', color: 'var(--fb-err)' },
};
/** 8px dot + text. Colour never carries the meaning alone: the label is always visible or in the accessible name. */
export function StatusDot({ status, label, hideLabel }: { status: Presence; label?: string; hideLabel?: boolean }) {
  const p = PRESENCE[status]; const text = label ?? p.label;
  return (
    <span className="fb-status" role="status" aria-label={hideLabel ? text : undefined}>
      <span className="fb-status-dot" data-pulse={status === 'live' || undefined} style={{ background: p.color }} aria-hidden />
      {!hideLabel && <span>{text}</span>}
    </span>
  );
}
const NOW = () => Date.now();
function relative(ts: number, now: number) {
  const s = Math.round((now - ts) / 1000);
  if (s < 45) return 'just now';
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); if (d < 7) return d === 1 ? 'yesterday' : `${d} days ago`;
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
/** Relative time that updates itself, with the exact date and time in a tooltip and in `<time dateTime>`. */
export function Timestamp({ value }: { value: number }) {
  const [now, setNow] = useState(NOW());
  useEffect(() => { const t = window.setInterval(() => setNow(NOW()), 30_000); return () => window.clearInterval(t); }, []);
  const exact = new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return <Tooltip label={exact}><time dateTime={new Date(value).toISOString()} className="fb-timestamp" tabIndex={0}>{relative(value, now)}</time></Tooltip>;
}
/** Elapsed time for running work (builds, calls, timers): mono, tabular figures; pause/resume. */
export function Timer({ startedAt, running = true }: { startedAt: number; running?: boolean }) {
  const [now, setNow] = useState(NOW());
  useEffect(() => { if (!running) return; const t = window.setInterval(() => setNow(NOW()), 1000); return () => window.clearInterval(t); }, [running]);
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0'), mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
  return <span className="fb-timer" role="timer" aria-label={`Elapsed ${hh} hours ${mm} minutes ${ss} seconds`}>{hh}:{mm}:{ss}</span>;
}
function StatusTimeDemo() {
  const t0 = useMemo(() => NOW(), []);
  const [running, setRunning] = useState(true);
  return (
    <SimpleGrid cols={3} spacing="xl">
      <div><L>Status dot</L><Stack gap={8}>{(Object.keys(PRESENCE) as Presence[]).map((p) => <StatusDot key={p} status={p} />)}
        <Group gap={8}><Avatar size={28} radius="xl">MK</Avatar><StatusDot status="online" hideLabel label="Mia Keller is online" /></Group></Stack></div>
      <div><L>Timestamp (hover for the exact time)</L><Stack gap={8}>
        {[0.2, 4, 90, 60 * 26, 60 * 24 * 3, 60 * 24 * 40].map((m) => <Group key={m} gap={8}><Text size="sm" w={90} c="dimmed">Updated</Text><Timestamp value={t0 - m * 60_000} /></Group>)}</Stack></div>
      <div><L>Timer</L><Stack gap="xs"><Group gap="sm" wrap="nowrap"><StatusDot status="live" label="Build running" /><Timer startedAt={t0 - 754_000} running={running} /></Group>
        <Button w="fit-content" leftSection={running ? <IconPlayerPause size={14} /> : <IconPlayerPlay size={14} />} onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Resume'}</Button></Stack></div>
    </SimpleGrid>
  );
}

/* =========================================================================================== Metadata list */
type Meta = { label: string; value: React.ReactNode; copy?: string };
/** Key/value details. Labels dimmed, values in fb-text; machine values in mono with a copy button. */
export function MetadataList({ items, layout = 'columns' }: { items: Meta[]; layout?: 'columns' | 'stacked' }) {
  return (
    <dl className="fb-meta" data-layout={layout}>
      {items.map((it) => (
        <div key={it.label} className="fb-meta-row">
          <dt>{it.label}</dt>
          <dd>{it.value}{it.copy && <CopyButton value={it.copy}>{({ copied, copy }) => <Tooltip label={copied ? 'Copied' : 'Copy'}><ActionIcon variant="subtle" size="xs" aria-label={`Copy ${it.label}`} onClick={copy}>{copied ? <IconCheck size={12} /> : <IconCopy size={12} />}</ActionIcon></Tooltip>}</CopyButton>}</dd>
        </div>
      ))}
    </dl>
  );
}
function MetadataListDemo() {
  const t0 = useMemo(() => NOW(), []);
  const items: Meta[] = [
    { label: 'Status', value: <Badge variant="light" color="fbOk" tt="none">Running</Badge> },
    { label: 'Service', value: 'billing-service' },
    { label: 'Run ID', value: <Text span size="sm" ff="monospace">run_7f3a9c21</Text>, copy: 'run_7f3a9c21' },
    { label: 'Commit', value: <Anchor href="#" ff="monospace" size="sm">a4e91b0</Anchor>, copy: 'a4e91b0' },
    { label: 'Started', value: <Timestamp value={t0 - 12 * 60_000} /> },
    { label: 'Owner', value: <Group gap={6}><Avatar size={20} radius="xl">MK</Avatar><Text size="sm">Mia Keller</Text></Group> },
    { label: 'Tags', value: <Group gap={4}>{['prod', 'eu-central', 'payments'].map((t) => <Badge key={t} variant="default" size="sm" tt="none">{t}</Badge>)}</Group> },
  ];
  return (
    <SimpleGrid cols={2} spacing="xl">
      <div><L>Columns (details panels, side sheets)</L><MetadataList items={items} /></div>
      <div><L>Stacked (narrow sidebars)</L><MetadataList items={items.slice(0, 5)} layout="stacked" /></div>
    </SimpleGrid>
  );
}

/* =========================================================================================== Tags input */
function TagsDemo() {
  const [tags, setTags] = useState(['design', 'frontend']);
  const [emails, setEmails] = useState(['mia@flybyte.io']);
  const invalid = emails.filter((e) => !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e));
  return (
    <SimpleGrid cols={2} spacing="xl">
      <TagsInput label="Labels" description="Type and press Enter, or pick a suggestion · max 5" placeholder="Add a label" data={['design', 'frontend', 'backend', 'infra', 'security', 'docs', 'bug']}
        value={tags} onChange={setTags} maxTags={5} clearable comboboxProps={{ withinPortal: false }} />
      <TagsInput label="Invite people" description="Paste several addresses separated by commas" placeholder="name@company.com" value={emails} onChange={setEmails}
        splitChars={[',', ' ', ';']} error={invalid.length ? `Not an email address: ${invalid.join(', ')}` : undefined} />
      <TagsInput label="Disabled" value={['read-only', 'tags']} disabled />
    </SimpleGrid>
  );
}

/* =========================================================================================== Date and time ranges */
function DateRangeDemo() {
  const today = new Date(2026, 10, 29);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const minus = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
  const [range, setRange] = useState<[string | null, string | null]>([minus(6), iso(today)]);
  return (
    <SimpleGrid cols={2} spacing="xl">
      <DatePickerInput type="range" label="Date range" placeholder="Pick dates" value={range} onChange={setRange as any} valueFormat="D MMM YYYY" allowSingleDateInRange
        presets={[{ value: [iso(today), iso(today)], label: 'Today' }, { value: [minus(6), iso(today)], label: 'Last 7 days' }, { value: [minus(29), iso(today)], label: 'Last 30 days' }, { value: [minus(89), iso(today)], label: 'Last 90 days' }] as any}
        popoverProps={{ withinPortal: false }} leftSection={<IconCalendar size={15} />} />
      <DateTimePicker label="Date and time" placeholder="Pick date and time" defaultValue="2026-12-03 22:00:00" valueFormat="D MMM YYYY, HH:mm" popoverProps={{ withinPortal: false }} />
      <Group grow gap="xs" align="flex-end">
        <TimePicker label="From" format="24h" defaultValue="09:00" />
        <TimePicker label="To" format="24h" defaultValue="17:30" />
      </Group>
      <Text size="xs" c="dimmed">Dates read “3 Dec 2026”, times are 24-hour (TimePicker with format 24h, not the browser's time field, which follows the OS locale), ranges always show both ends.</Text>
    </SimpleGrid>
  );
}

/* =========================================================================================== Log stream */
type LogLine = { n: number; t: string; level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'; msg: string };
const LOG_SCRIPT: [LogLine['level'], string][] = [
  ['INFO', 'Pulling image registry.flybyte.io/billing:4812'], ['INFO', 'Starting container billing-7f3a'], ['DEBUG', 'Loading config from /etc/billing/config.yaml'],
  ['INFO', 'Running migration 0041_add_invoice_index'], ['INFO', 'Running migration 0042_add_invoice_currency'], ['WARN', 'Column invoices.currency has no default; backfilling 18 412 rows'],
  ['INFO', 'Backfill finished in 2.4 s'], ['INFO', 'Health check /healthz → 200'], ['ERROR', 'Webhook delivery to https://hooks.example.com failed: timeout after 5 s'],
  ['INFO', 'Retrying webhook delivery (1/3)'], ['INFO', 'Webhook delivered'], ['INFO', 'Traffic shifted 10 % → 50 % → 100 %'], ['INFO', 'Deploy finished'],
];
/** Streaming log: mono lines with number, time and level; follows the end until you scroll up; filter and level chips. */
/** Screenshot tests set window.FLYBYTE_STILL: live demos then render a fixed state instead of streaming. */
const STILL = typeof window !== 'undefined' && !!(window as any).FLYBYTE_STILL;
const logLine = (i: number): LogLine => {
  const [lv, msg] = LOG_SCRIPT[i % LOG_SCRIPT.length];
  const d = new Date(Date.UTC(2026, 10, 29, 14, 2, 0) + i * 1370);
  return { n: i + 1, t: d.toISOString().slice(11, 23), level: lv, msg };
};
function LogStreamDemo() {
  const [lines, setLines] = useState<LogLine[]>(() => (STILL ? LOG_SCRIPT.map((_, i) => logLine(i)) : []));
  const [paused, setPaused] = useState(false);
  const [follow, setFollow] = useState(true);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('all');
  const vp = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (paused || STILL) return;
    const t = window.setInterval(() => setLines((ls) => [...ls, logLine(ls.length)].slice(-400)), 450);
    return () => window.clearInterval(t);
  }, [paused]);
  useEffect(() => { if (follow && vp.current) vp.current.scrollTop = vp.current.scrollHeight; }, [lines, follow]);
  const shown = lines.filter((l) => (level === 'all' || l.level === level) && (!q || l.msg.toLowerCase().includes(q.toLowerCase())));
  const counts = { WARN: lines.filter((l) => l.level === 'WARN').length, ERROR: lines.filter((l) => l.level === 'ERROR').length };
  return (
    <div className="fb-log">
      <Group className="fb-log-bar" gap="xs" wrap="nowrap">
        <TextInput aria-label="Filter log" placeholder="Filter…" leftSection={<IconSearch size={14} />} w={220} value={q} onChange={(e) => setQ(e.currentTarget.value)} />
        <SegmentedControl size="xs" aria-label="Level" value={level} onChange={setLevel} data={[{ value: 'all', label: 'All' }, { value: 'WARN', label: `Warnings ${counts.WARN}` }, { value: 'ERROR', label: `Errors ${counts.ERROR}` }]} />
        <Box style={{ flex: 1 }} />
        <Switch size="sm" label="Follow" checked={follow} onChange={(e) => setFollow(e.currentTarget.checked)} />
        <Button leftSection={paused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />} onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</Button>
        <Tooltip label="Download log"><ActionIcon variant="subtle" aria-label="Download log"><IconDownload size={15} /></ActionIcon></Tooltip>
      </Group>
      <div className="fb-log-body" ref={vp} role="log" aria-label="Deploy log" aria-live="off" tabIndex={0}
        onScroll={(e) => { const el = e.currentTarget; const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8; if (!atEnd && follow) setFollow(false); }}>
        {shown.map((l) => (
          <div key={l.n} className="fb-log-line" data-level={l.level}>
            <span className="fb-log-n">{l.n}</span><span className="fb-log-t">{l.t}</span><span className="fb-log-lv">{l.level}</span>
            <span className="fb-log-msg">{q ? l.msg.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i')).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p)) : l.msg}</span>
          </div>
        ))}
        {!shown.length && <Text size="sm" c="dimmed" p="sm">{lines.length ? 'No lines match the filter.' : 'Waiting for output…'}</Text>}
      </div>
      <Group className="fb-log-foot" justify="space-between"><Text size="xs" c="dimmed">{shown.length} of {lines.length} lines{paused ? ' · paused' : ''}</Text>
        {!follow && <Button size="compact-sm" variant="subtle" onClick={() => setFollow(true)}>Jump to latest</Button>}</Group>
    </div>
  );
}

/* =========================================================================================== Diff viewer */
const OLD_SRC = `export async function migrate(db) {
  await db.schema.alterTable('invoices', (t) => {
    t.string('currency', 3).notNullable();
  });
}

export const version = 41;`;
const NEW_SRC = `export async function migrate(db) {
  await db.schema.alterTable('invoices', (t) => {
    t.string('currency', 3).notNullable().defaultTo('CHF');
  });
  await db('invoices').whereNull('currency').update({ currency: 'CHF' });
}

export const version = 42;`;
type DiffRow = { kind: 'same' | 'add' | 'del'; a?: number; b?: number; text: string };
/** Line diff (longest common subsequence). */
function diffLines(a: string[], b: string[]): DiffRow[] {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffRow[] = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ kind: 'same', a: i + 1, b: j + 1, text: a[i] }); i++; j++; }
    else if (i < a.length && (j >= b.length || dp[i + 1][j] >= dp[i][j + 1])) { out.push({ kind: 'del', a: i + 1, text: a[i] }); i++; } // removals before additions
    else { out.push({ kind: 'add', b: j + 1, text: b[j] }); j++; }
  }
  return out;
}
function DiffViewerDemo() {
  const [chosen, setMode] = useState('unified');
  const phone = useMobileLayout();
  const mode = phone ? 'unified' : chosen; // side by side doesn't fit a phone
  const rows = useMemo(() => diffLines(OLD_SRC.split('\n'), NEW_SRC.split('\n')), []);
  const adds = rows.filter((r) => r.kind === 'add').length, dels = rows.filter((r) => r.kind === 'del').length;
  const sign = (k: DiffRow['kind']) => (k === 'add' ? '+' : k === 'del' ? '−' : ' ');
  // side-by-side: pair deletions with following additions
  const pairs: { l?: DiffRow; r?: DiffRow }[] = [];
  for (let k = 0; k < rows.length; k++) {
    const row = rows[k];
    if (row.kind === 'same') { pairs.push({ l: row, r: row }); continue; }
    const dels: DiffRow[] = [], adds2: DiffRow[] = [];
    while (k < rows.length && rows[k].kind !== 'same') { (rows[k].kind === 'del' ? dels : adds2).push(rows[k]); k++; }
    k--;
    for (let x = 0; x < Math.max(dels.length, adds2.length); x++) pairs.push({ l: dels[x], r: adds2[x] });
  }
  return (
    <div className="fb-diff">
      <Group className="fb-diff-bar" justify="space-between">
        <Group gap="xs"><IconFile size={15} /><Text size="sm" ff="monospace">migrations/0042_add_invoice_currency.ts</Text>
          <Text size="xs" className="fb-diff-stat" data-kind="add">+{adds}</Text><Text size="xs" className="fb-diff-stat" data-kind="del">−{dels}</Text></Group>
        {!phone && <SegmentedControl size="xs" aria-label="Diff view" value={mode} onChange={setMode} data={[{ value: 'unified', label: 'Unified' }, { value: 'split', label: 'Side by side' }]} />}
      </Group>
      {/* A diff is a code grid, not a data table: plain <table> without Table's hover and striping. */}
      {mode === 'unified' ? (
        // eslint-disable-next-line flybyte/prefer-ds-components
        <table className="fb-diff-table" aria-label="Changes, unified view"><tbody>
          {rows.map((r, k) => <tr key={k} data-kind={r.kind}><td className="fb-diff-n">{r.a ?? ''}</td><td className="fb-diff-n">{r.b ?? ''}</td><td className="fb-diff-sign" aria-label={r.kind === 'add' ? 'added' : r.kind === 'del' ? 'removed' : undefined}>{sign(r.kind)}</td><td className="fb-diff-code">{r.text || ' '}</td></tr>)}
        </tbody></table>
      ) : (
        // eslint-disable-next-line flybyte/prefer-ds-components
        <table className="fb-diff-table" data-split aria-label="Changes, side by side"><tbody>
          {pairs.map((p, k) => (
            <tr key={k}>
              <td className="fb-diff-n">{p.l?.a ?? ''}</td><td className="fb-diff-code" data-kind={p.l ? (p.l.kind === 'same' ? 'same' : 'del') : 'empty'}>{p.l ? p.l.text || ' ' : ''}</td>
              <td className="fb-diff-n">{p.r?.b ?? ''}</td><td className="fb-diff-code" data-kind={p.r ? (p.r.kind === 'same' ? 'same' : 'add') : 'empty'}>{p.r ? p.r.text || ' ' : ''}</td>
            </tr>
          ))}
        </tbody></table>
      )}
    </div>
  );
}

/* =========================================================================================== Templates */
const CONVERSATIONS = ['Billing deploy failed', 'Q4 roadmap summary', 'Rotate API keys', 'Ticket FB-412 triage', 'Onboarding checklist'];
function ChatScreen() {
  const [active, setActive] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  if (useMobileLayout()) {
    // phones: the conversation list is its own page; a chat opens full screen with Back
    return (
      <div className="fb-screen" style={{ height: 720 }}>
        {open ? (
          <MobileLayout header={<MobileHeader title={active === null ? 'New chat' : CONVERSATIONS[active]} back={{ label: 'Chats', onClick: () => setOpen(false) }} />}>
            <Box p="sm" style={{ height: '100%' }}>{active === null ? <ChatThread key="new" height={600} initial={[]} suggestions={['Why did last night’s deploy fail?', 'Summarise open P1 tickets']} /> : <ChatThread key={active} height={600} />}</Box>
          </MobileLayout>
        ) : (
          <MobileLayout header={<MobileHeader large title="Chats" actions={<ActionIcon variant="subtle" aria-label="New chat" onClick={() => { setActive(null); setOpen(true); }}><IconPlus size={20} /></ActionIcon>} />}>
            <MobileList><MobileListSection title="Recent">{CONVERSATIONS.map((c, i) => <MobileListItem key={c} title={c} chevron onClick={() => { setActive(i); setOpen(true); }} />)}</MobileListSection></MobileList>
          </MobileLayout>
        )}
      </div>
    );
  }
  return (
    <div className="fb-screen" style={{ display: 'flex', height: 720 }}>
      <nav className="fb-chat-side" aria-label="Conversations">
        <Button variant="filled" leftSection={<IconPlus size={14} />} fullWidth onClick={() => setActive(null)}>New chat</Button>
        <Text size="xs" fw={600} c="dimmed" tt="uppercase" mt="md" mb={4}>Recent</Text>
        {CONVERSATIONS.map((c, i) => <NavLink key={c} label={c} active={active === i} onClick={() => setActive(i)} />)}
      </nav>
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Group className="fb-screen-top" justify="space-between"><Text fw={600}>{active === null ? 'New chat' : CONVERSATIONS[active]}</Text>
          <Badge variant="default" tt="none" leftSection={<IconSparkles size={12} />}>Flybyte Assistant</Badge></Group>
        <Box style={{ flex: 1, minHeight: 0 }} px="md" pb="md">
          {active === null
            ? <ChatThread key="new" height={640} initial={[]} suggestions={['Why did last night’s deploy fail?', 'Summarise open P1 tickets', 'Which services have no owner?', 'Draft release notes for 4.12']} />
            : <ChatThread key={active} height={640} />}
        </Box>
      </main>
    </div>
  );
}

const SETTINGS_NAV = [{ key: 'profile', label: 'Profile', icon: IconUser }, { key: 'notifications', label: 'Notifications', icon: IconBell }, { key: 'security', label: 'Security', icon: IconLock }, { key: 'billing', label: 'Billing', icon: IconCreditCard }];
/** The form of one settings section; the same on desktop and phones. */
function SettingsSection({ tab, mark }: { tab: string; mark: () => void }) {
  return (
    <>
            {tab === 'profile' && <>
              <div><Title order={2}>Profile</Title><Text size="sm" c="dimmed">How others see you across Flybyte apps.</Text></div>
              <Group gap="md"><Avatar size={56} radius="xl">MK</Avatar><Stack gap={4}><Group gap="xs"><Button>Upload photo</Button><Button variant="subtle">Remove</Button></Group><Text size="xs" c="dimmed">PNG or JPG, at least 256 × 256 px.</Text></Stack></Group>
              <SimpleGrid cols={2}><TextInput label="First name" defaultValue="Mia" onChange={mark} /><TextInput label="Last name" defaultValue="Keller" onChange={mark} /></SimpleGrid>
              <TextInput label="Email" defaultValue="mia@flybyte.io" description="Used for sign-in and notifications." onChange={mark} />
              <SimpleGrid cols={2}><Select label="Language" data={['English', 'Deutsch', 'Français']} defaultValue="English" onChange={mark} /><Select label="Time zone" data={['Europe/Zurich', 'Europe/Berlin', 'UTC']} defaultValue="Europe/Zurich" onChange={mark} /></SimpleGrid>
              <Divider />
              <div className="fb-danger-zone"><Group justify="space-between"><div><Text fw={600} size="sm">Delete account</Text><Text size="xs" c="dimmed">Removes your profile and personal data. This can’t be undone.</Text></div><Button variant="danger-outline">Delete account</Button></Group></div>
            </>}
            {tab === 'notifications' && <>
              <div><Title order={2}>Notifications</Title><Text size="sm" c="dimmed">Choose what reaches you, and where.</Text></div>
              {[['Mentions and replies', true, true], ['Assigned tickets', true, false], ['Deploy results', false, true], ['Weekly summary', true, false]].map(([l, e, p]) => (
                <Group key={l as string} justify="space-between" className="fb-setting-row"><Text size="sm">{l as string}</Text><Group gap="lg"><Checkbox label="Email" defaultChecked={e as boolean} onChange={mark} /><Checkbox label="Push" defaultChecked={p as boolean} onChange={mark} /></Group></Group>
              ))}
            </>}
            {tab === 'security' && <>
              <div><Title order={2}>Security</Title><Text size="sm" c="dimmed">Sign-in and sessions.</Text></div>
              <PasswordInput label="Current password" onChange={mark} /><SimpleGrid cols={2}><PasswordInput label="New password" onChange={mark} /><PasswordInput label="Repeat new password" onChange={mark} /></SimpleGrid>
              <Group justify="space-between" className="fb-setting-row"><div><Text size="sm" fw={500}>Two-step verification</Text><Text size="xs" c="dimmed">Ask for a code from your authenticator app.</Text></div><Switch defaultChecked aria-label="Two-step verification" onChange={mark} /></Group>
            </>}
            {tab === 'billing' && <>
              <div><Title order={2}>Billing</Title><Text size="sm" c="dimmed">Plan, payment method and invoices.</Text></div>
              <Paper withBorder p="md" radius="md"><Group justify="space-between"><div><Text fw={600}>Team plan</Text><Text size="sm" c="dimmed">12 seats · CHF 240.00 per month · renews 1 Jan 2027</Text></div><Button>Change plan</Button></Group></Paper>
              <Group justify="space-between" className="fb-setting-row"><Group gap="sm"><IconCreditCard size={18} /><Text size="sm">Visa ending in 4417 · expires 08/28</Text></Group><Button variant="subtle">Replace</Button></Group>
            </>}
    </>
  );
}

function SettingsScreen() {
  const [tab, setTab] = useState('profile');
  const [dirty, setDirty] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const mark = () => setDirty(true);
  const phone = useMobileLayout();
  if (phone && !section) {
    return (
      <div className="fb-screen" style={{ height: 720 }}>
        <MobileLayout header={<MobileHeader large title="Settings" />}>
          <MobileList><MobileListSection>{SETTINGS_NAV.map((n) => <MobileListItem key={n.key} leading={I(n.icon, 20)} title={n.label} chevron onClick={() => { setTab(n.key); setSection(n.key); }} />)}</MobileListSection></MobileList>
        </MobileLayout>
      </div>
    );
  }
  if (phone) {
    const label = SETTINGS_NAV.find((n) => n.key === tab)?.label ?? 'Settings';
    return (
      <div className="fb-screen" style={{ height: 720 }}>
        <MobileLayout header={<MobileHeader title={label} back={{ label: 'Settings', onClick: () => setSection(null) }} />}
          footer={dirty ? <Group grow gap="xs"><Button onClick={() => setDirty(false)}>Discard</Button><Button variant="filled" onClick={() => setDirty(false)}>Save</Button></Group> : undefined}>
          <Stack p="md" gap="lg"><SettingsSection tab={tab} mark={mark} /></Stack>
        </MobileLayout>
      </div>
    );
  }
  return (
    <div className="fb-screen" style={{ display: 'flex', height: 720 }}>
      <nav className="fb-settings-nav" aria-label="Settings">
        <Text fw={700} size="lg" px={10} mb="sm">Settings</Text>
        {SETTINGS_NAV.map((n) => <NavLink key={n.key} label={n.label} leftSection={I(n.icon, 16)} active={tab === n.key} onClick={() => setTab(n.key)} />)}
      </nav>
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <ScrollArea style={{ flex: 1 }}>
          <Stack maw={720} p="xl" gap="xl">
            <SettingsSection tab={tab} mark={mark} />
          </Stack>
        </ScrollArea>
        {dirty && (
          <Group className="fb-savebar" justify="space-between"><Text size="sm">You have unsaved changes.</Text>
            <Group gap="xs"><Button onClick={() => setDirty(false)}>Discard</Button><Button variant="filled" onClick={() => setDirty(false)}>Save changes</Button></Group></Group>
        )}
      </main>
    </div>
  );
}

export const DEMOS2: Record<string, React.ComponentType> = {
  Chat: ChatDemo, ContextMenu: ContextMenuDemo, Banner: BannerDemo, StatusTime: StatusTimeDemo, MetadataList: MetadataListDemo,
  TagsInput: TagsDemo, DateRange: DateRangeDemo, LogStream: LogStreamDemo, DiffViewer: DiffViewerDemo,
  ChatScreen, SettingsScreen,
};
