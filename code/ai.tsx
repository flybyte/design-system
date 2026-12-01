// Flybyte UI — AI interface components. Provider-neutral: every component renders typed state and reports events;
// none of them talks to a model, an SDK or a backend. Feed them from any agent runtime (Go, Node, a queue, a websocket).
//
//   Message, MessageText        one turn in a conversation (user, assistant, system), streaming / error / stopped states
//   PromptInput                 composer: auto-growing text, attachments, a toolbar slot (e.g. ModelSelector), Send ↔ Stop
//   ReasoningSummary            "Thought for 12 s", collapsed; "Thinking…" while running
//   ToolExecution               one tool call: state, duration, input and output on demand
//   ApprovalRequest             a human decision before an action with side effects: what, impact, risk, Approve / Deny
//   AgentPlan                   the steps an agent intends to take, with the current step and results
//   TaskProgress                a long-running agent task: progress, current activity, elapsed time, Cancel / Retry
//   TerminalOutput              a command and its output, exit code, copy
//   Citation, SourceList        numbered inline source markers and the list of sources
//   Artifact                    a generated output (code, document, data, image) with version and actions
//   Attachment                  a file, image or link attached to a prompt, with upload progress and errors
//   Checkpoint                  a restorable point in a conversation or run
//   ModelSelector               choose a model: provider groups, description, capabilities
//
// Templates built from them: AgentRunScreen (below). See components/<Name>/README.md for rules.
import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon, Anchor, Avatar, Badge, Box, Button, Collapse, CopyButton, Group, Loader, Progress, ScrollArea, Select, Stack,
  Text, Textarea, Title, Tooltip, UnstyledButton,
} from '@mantine/core';
import {
  IconAlertTriangle, IconArrowBackUp, IconArrowUp, IconBolt, IconBrain, IconCheck, IconChevronRight, IconCircleCheck,
  IconCircleDashed, IconCircleX, IconCode, IconCopy, IconDownload, IconEye, IconFile, IconFileText, IconFlag, IconLink,
  IconPhoto, IconPlayerStop, IconPaperclip, IconRefresh, IconShieldCheck, IconSparkles, IconTable, IconTerminal2, IconTool, IconX,
} from '@tabler/icons-react';
import { Timer } from './extras';

const I = (C: any, s = 16, color?: string) => <C size={s} stroke={1.75} color={color} aria-hidden />;

/* ================================================================================ shared types */
/** State of anything an agent runs (a step, a tool call, a task). */
export type RunState = 'pending' | 'running' | 'done' | 'error' | 'cancelled' | 'skipped';
export type Source = { n: number; title: string; href?: string; kind?: 'web' | 'doc' | 'code' | 'data'; snippet?: string; origin?: string };

const STATE_LABEL: Record<RunState, string> = { pending: 'Pending', running: 'Running', done: 'Done', error: 'Failed', cancelled: 'Cancelled', skipped: 'Skipped' };
/** The icon for a run state: spinner while running, check, cross, dashed circle for waiting. Decorative; pair it with text. */
export function StateIcon({ state, size = 16 }: { state: RunState | 'approval'; size?: number }) {
  if (state === 'running') return <Loader size={size - 4} color="var(--fb-text-2)" aria-hidden />;
  if (state === 'done') return I(IconCircleCheck, size, 'var(--fb-ok)');
  if (state === 'error') return I(IconCircleX, size, 'var(--fb-err)');
  if (state === 'approval') return I(IconAlertTriangle, size, 'var(--fb-hint-text)');
  if (state === 'cancelled' || state === 'skipped') return I(IconCircleX, size, 'var(--fb-dimmed)');
  return I(IconCircleDashed, size, 'var(--fb-dimmed)');
}
const duration = (ms?: number) => (ms === undefined ? '' : ms < 1000 ? `${ms} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)} s` : `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`);
const bytes = (n?: number) => (n === undefined ? '' : n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);

/* ================================================================================ Citation, SourceList */
/** Inline source marker: a small numbered link with the source title in a tooltip and as its accessible name. */
export function Citation({ source, onOpen }: {
  /** The source this marker points to. */
  source: Source;
  /** Called instead of following `href` (e.g. to scroll to the source list or open a side panel). */
  onOpen?: (s: Source) => void;
}) {
  return (
    <Tooltip label={source.title}>
      <Anchor href={source.href ?? `#source-${source.n}`} className="fb-cite" aria-label={`Source ${source.n}: ${source.title}`}
        onClick={onOpen ? (e) => { e.preventDefault(); onOpen(source); } : undefined}>{source.n}</Anchor>
    </Tooltip>
  );
}
const KIND_ICON = { web: IconLink, doc: IconFileText, code: IconCode, data: IconTable } as const;
/** The sources behind an answer, numbered like their inline markers. */
export function SourceList({ sources, title = 'Sources' }: {
  sources: Source[];
  /** Heading above the list. */
  title?: string;
}) {
  const id = useId();
  return (
    <section className="fb-sources" aria-labelledby={id}>
      <Text id={id} size="xs" fw={600} c="dimmed" mb={6}>{title}</Text>
      <ol className="fb-sources-list">
        {sources.map((s) => (
          <li key={s.n} id={`source-${s.n}`}>
            <span className="fb-sources-n" aria-hidden>{s.n}</span>
            {I(KIND_ICON[s.kind ?? 'web'], 14, 'var(--fb-dimmed)')}
            <div style={{ minWidth: 0, flex: 1 }}>
              {s.href ? <Anchor href={s.href} size="sm" fw={500} className="fb-sources-title">{s.title}</Anchor> : <Text size="sm" fw={500} className="fb-sources-title">{s.title}</Text>}
              {(s.origin || s.snippet) && <Text size="xs" c="dimmed" lineClamp={2}>{[s.origin, s.snippet].filter(Boolean).join(' · ')}</Text>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ================================================================================ Message */
/** Text with paragraphs (blank line), `inline code` and [n] citation markers. Plain text in, safe React out (no HTML parsing). */
export function MessageText({ text, sources, onCitation }: {
  text: string;
  /** Sources the [n] markers refer to. Markers without a source stay as text. */
  sources?: Source[];
  onCitation?: (s: Source) => void;
}) {
  return (
    <div className="fb-msg-text">
      {text.split('\n\n').map((para, pi) => (
        <p key={pi}>
          {para.split(/(`[^`]+`|\[\d+\])/g).map((part, i) => {
            if (/^`[^`]+`$/.test(part)) return <code key={i} className="fb-inline-code">{part.slice(1, -1)}</code>;
            const m = part.match(/^\[(\d+)\]$/);
            const s = m && sources?.find((x) => x.n === Number(m[1]));
            return s ? <Citation key={i} source={s} onOpen={onCitation} /> : <React.Fragment key={i}>{part}</React.Fragment>;
          })}
        </p>
      ))}
    </div>
  );
}

export type MessageStatus = 'done' | 'streaming' | 'error' | 'stopped';
/** One turn in a conversation. User turns are right-aligned bubbles; assistant turns use the full reading width with an
 *  avatar; system turns are centred notes. Children hold the content (MessageText, ToolExecution, Artifact, …). */
export function Message({ role, children, status = 'done', author, time, actions, error, onRetry }: {
  role: 'user' | 'assistant' | 'system';
  children?: React.ReactNode;
  /** streaming shows a caret; error shows the error and Retry; stopped notes that the answer was cut short. */
  status?: MessageStatus;
  /** Name shown to assistive technology and above the turn (e.g. the agent's name). */
  author?: string;
  /** Short time label, e.g. "14:02". */
  time?: string;
  /** Buttons shown after a finished assistant turn (copy, feedback, …). */
  actions?: React.ReactNode;
  /** Error message when status is "error". */
  error?: string;
  onRetry?: () => void;
}) {
  const who = author ?? (role === 'user' ? 'You' : role === 'assistant' ? 'Assistant' : 'System');
  if (role === 'system') return <div className="fb-msg" data-role="system" role="note" aria-label={who}><Text size="xs" c="dimmed">{children}</Text></div>;
  return (
    <article className="fb-msg" data-role={role} data-status={status} aria-label={`${who}${time ? `, ${time}` : ''}`} aria-busy={status === 'streaming' || undefined}>
      {role === 'assistant' && <Avatar size={28} radius="xl" className="fb-chat-avatar" aria-hidden><IconSparkles size={15} /></Avatar>}
      <div className="fb-msg-body">
        {(author || time) && role === 'assistant' && <Text size="xs" c="dimmed" mb={4}>{[author, time].filter(Boolean).join(' · ')}</Text>}
        <div className={role === 'user' ? 'fb-chat-bubble' : 'fb-msg-content'}>
          {children}
        </div>
        {status === 'stopped' && <Text size="xs" c="dimmed" mt={4}>Stopped before the answer was complete.</Text>}
        {status === 'error' && (
          <Group gap="xs" mt={6} className="fb-msg-error" role="alert">
            {I(IconAlertTriangle, 14, 'var(--fb-err)')}<Text size="sm" style={{ flex: 1 }}>{error ?? 'The answer could not be completed.'}</Text>
            {onRetry && <Button size="compact-sm" leftSection={I(IconRefresh, 14)} onClick={onRetry}>Retry</Button>}
          </Group>
        )}
        {status === 'done' && actions && <Group gap={2} mt={4} className="fb-chat-actions">{actions}</Group>}
      </div>
    </article>
  );
}

/** Copy button for a message or output: icon only, labelled, confirms with "Copied". */
export function CopyAction({ value, label = 'Copy' }: { value: string; label?: string }) {
  return (
    <CopyButton value={value}>
      {({ copied, copy }) => <Tooltip label={copied ? 'Copied' : label}><ActionIcon variant="subtle" size="sm" aria-label={label} onClick={copy}>{copied ? I(IconCheck, 14) : I(IconCopy, 14)}</ActionIcon></Tooltip>}
    </CopyButton>
  );
}

/* ================================================================================ ReasoningSummary */
/** The model's summarised reasoning: collapsed by default, "Thinking…" while it runs, "Thought for 12 s" afterwards. */
export function ReasoningSummary({ summary, durationMs, thinking = false, defaultOpen = false }: {
  /** Short, user-facing summary. Not the raw chain of thought. */
  summary: string;
  durationMs?: number;
  /** True while the model is still reasoning. */
  thinking?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const label = thinking ? 'Thinking…' : durationMs !== undefined ? `Thought for ${duration(durationMs)}` : 'Reasoning';
  return (
    <div className="fb-reasoning">
      <UnstyledButton className="fb-chat-reasoning-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {I(IconBrain, 14)}<span className={thinking ? 'fb-shimmer' : undefined}>{label}</span>
        <IconChevronRight size={13} className="fb-chev" data-open={open || undefined} aria-hidden />
      </UnstyledButton>
      <Collapse expanded={open} id={id}><Text size="sm" c="dimmed" className="fb-chat-reasoning">{summary}</Text></Collapse>
    </div>
  );
}

/* ================================================================================ ToolExecution */
export type ToolState = RunState | 'approval' | 'denied';
/** One tool call by an agent. The header says what ran and how it went; input and output open on demand. */
export function ToolExecution({ name, title, state, durationMs, input, output, error, defaultOpen = false }: {
  /** Tool identifier, shown in mono (e.g. "deploy.run"). */
  name: string;
  /** Human description of this call (e.g. "Deploy billing-service to production"). */
  title?: string;
  state: ToolState;
  durationMs?: number;
  /** Arguments; objects are shown as formatted JSON. */
  input?: unknown;
  /** Result; objects are shown as formatted JSON. */
  output?: unknown;
  /** Error text when state is "error". */
  error?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const fmt = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  const label = state === 'approval' ? 'Waiting for approval' : state === 'denied' ? 'Not run' : STATE_LABEL[state];
  const hasDetails = input !== undefined || output !== undefined || !!error;
  const head = (
    <>
      <StateIcon state={state === 'denied' ? 'cancelled' : state} size={15} />
      {I(IconTool, 13, 'var(--fb-dimmed)')}
      <Text size="sm" truncate style={{ flex: 1, minWidth: 0 }}>{title ?? name}{title && <Text span size="xs" ff="monospace" c="dimmed" ml={8}>{name}</Text>}</Text>
      <Text size="xs" c={state === 'error' ? 'var(--fb-err)' : state === 'approval' ? 'var(--fb-hint-text)' : 'dimmed'} fw={state === 'approval' || state === 'error' ? 600 : 400}>{label}</Text>
      {durationMs !== undefined && state !== 'running' && <Text size="xs" c="dimmed" ff="monospace">{duration(durationMs)}</Text>}
    </>
  );
  return (
    <div className="fb-tool" data-state={state}>
      {hasDetails ? (
        <UnstyledButton className="fb-tool-head" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {head}<IconChevronRight size={14} className="fb-chev" data-open={open || undefined} aria-hidden />
        </UnstyledButton>
      ) : <div className="fb-tool-head">{head}</div>}
      {hasDetails && (
        <Collapse expanded={open} id={id}>
          <Stack gap={8} className="fb-tool-body">
            {input !== undefined && <div><Text size="xs" fw={600} c="dimmed" mb={4}>Input</Text><pre className="fb-tool-pre">{fmt(input)}</pre></div>}
            {output !== undefined && <div><Group justify="space-between" mb={4}><Text size="xs" fw={600} c="dimmed">Output</Text><CopyAction value={fmt(output)} label="Copy output" /></Group><pre className="fb-tool-pre">{fmt(output)}</pre></div>}
            {error && <Text size="sm" c="var(--fb-err)" role="alert">{error}</Text>}
          </Stack>
        </Collapse>
      )}
    </div>
  );
}

/* ================================================================================ ApprovalRequest */
export type Risk = 'low' | 'medium' | 'high';
/** A decision the agent cannot take alone: what it wants to do, what that changes, and Approve / Deny.
 *  Use it for every action with side effects outside the conversation (deploy, send, delete, pay, change access). */
export function ApprovalRequest({ title, description, impact, risk = 'medium', decision, onApprove, onDeny, approveLabel = 'Approve', denyLabel = 'Deny' }: {
  /** The action, as a sentence: "Deploy billing-service to production". */
  title: string;
  description?: React.ReactNode;
  /** What changes, as label/value pairs ("Environment" → "production"). */
  impact?: { label: string; value: React.ReactNode }[];
  /** high: red Approve button and a warning line. */
  risk?: Risk;
  /** Once decided, the request shows the outcome instead of the buttons. */
  decision?: 'approved' | 'denied';
  onApprove?: () => void;
  onDeny?: () => void;
  approveLabel?: string;
  denyLabel?: string;
}) {
  const id = useId();
  return (
    <section className="fb-approval" data-risk={risk} data-decision={decision} aria-labelledby={id}>
      <Group gap={8} wrap="nowrap" align="flex-start">
        {I(IconShieldCheck, 18, risk === 'high' ? 'var(--fb-err)' : 'var(--fb-hint-text)')}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text size="xs" fw={600} c={risk === 'high' ? 'var(--fb-err)' : 'var(--fb-hint-text)'} tt="uppercase">{risk === 'high' ? 'High-impact action: approval needed' : 'Approval needed'}</Text>
          <Text id={id} fw={600} size="sm" mt={2}>{title}</Text>
          {description && <Text size="sm" c="var(--fb-text-2)" mt={4}>{description}</Text>}
        </div>
      </Group>
      {impact && impact.length > 0 && (
        <dl className="fb-approval-impact">
          {impact.map((r) => <React.Fragment key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></React.Fragment>)}
        </dl>
      )}
      {decision ? (
        <Group gap={6} mt="sm" role="status">
          {decision === 'approved' ? I(IconCheck, 14, 'var(--fb-ok)') : I(IconX, 14, 'var(--fb-dimmed)')}
          <Text size="sm" c="dimmed">{decision === 'approved' ? 'Approved. The agent continues.' : 'Denied. Nothing was changed.'}</Text>
        </Group>
      ) : (
        <Group gap="xs" mt="sm" justify="flex-end">
          <Button onClick={onDeny}>{denyLabel}</Button>
          <Button variant={risk === 'high' ? 'danger' : 'filled'} onClick={onApprove}>{approveLabel}</Button>
        </Group>
      )}
    </section>
  );
}

/* ================================================================================ AgentPlan */
export type PlanStep = { id: string; label: string; detail?: string; state: RunState };
/** The steps an agent intends to take, in order, with the current step marked. Shows "3 of 6 done". */
export function AgentPlan({ title = 'Plan', steps, onApprove, onEdit }: {
  title?: string;
  steps: PlanStep[];
  /** Shown while nothing has started: lets the user approve the plan before the agent runs it. */
  onApprove?: () => void;
  onEdit?: () => void;
}) {
  const id = useId();
  const done = steps.filter((s) => s.state === 'done').length;
  const notStarted = steps.every((s) => s.state === 'pending');
  return (
    <section className="fb-plan" aria-labelledby={id}>
      <Group justify="space-between" mb={8}>
        <Text id={id} size="sm" fw={600}>{title}</Text>
        <Text size="xs" c="dimmed">{done} of {steps.length} done</Text>
      </Group>
      <ol className="fb-plan-list">
        {steps.map((s, i) => (
          <li key={s.id} data-state={s.state} aria-current={s.state === 'running' ? 'step' : undefined}>
            <StateIcon state={s.state} size={16} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <Text size="sm" fw={s.state === 'running' ? 600 : 400} td={s.state === 'skipped' ? 'line-through' : undefined}>
                <span className="fb-plan-n">{i + 1}.</span> {s.label}
                <span className="fb-sr-only">, {STATE_LABEL[s.state]}</span>
              </Text>
              {s.detail && <Text size="xs" c={s.state === 'error' ? 'var(--fb-err)' : 'dimmed'}>{s.detail}</Text>}
            </div>
          </li>
        ))}
      </ol>
      {notStarted && (onApprove || onEdit) && (
        <Group gap="xs" mt="sm" justify="flex-end">
          {onEdit && <Button onClick={onEdit}>Edit plan</Button>}
          {onApprove && <Button variant="filled" onClick={onApprove}>Run plan</Button>}
        </Group>
      )}
    </section>
  );
}

/* ================================================================================ TaskProgress */
/** A long-running agent task: what it is doing now, how far it is, how long it has run, and Cancel / Retry. */
export function TaskProgress({ title, state, progress, activity, startedAt, finishedIn, onCancel, onRetry, onOpen }: {
  title: string;
  state: RunState;
  /** 0–1. Leave out when the total is unknown (the bar then shows activity without a percentage). */
  progress?: number;
  /** What the agent is doing right now, e.g. "Running tests (128 of 412)". Announced politely. */
  activity?: string;
  /** Start time (ms) for the running timer. */
  startedAt?: number;
  /** Total run time once finished. */
  finishedIn?: number;
  onCancel?: () => void;
  onRetry?: () => void;
  /** Opens the task's details or log. */
  onOpen?: () => void;
}) {
  const id = useId();
  const pct = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <section className="fb-task" data-state={state} aria-labelledby={id}>
      <Group gap={8} wrap="nowrap">
        <StateIcon state={state} />
        <Text id={id} size="sm" fw={600} truncate style={{ flex: 1 }}>{title}</Text>
        <Badge variant={state === 'error' ? 'light' : 'default'} color={state === 'error' ? 'fbRed' : undefined}>{STATE_LABEL[state]}</Badge>
      </Group>
      {state === 'running' && (
        <Progress mt={10} size="sm" value={pct ?? 100} striped={pct === undefined} animated={pct === undefined}
          aria-label={pct === undefined ? `${title}: in progress` : `${title}: ${pct}%`} />
      )}
      <Group justify="space-between" mt={8} gap="xs" wrap="nowrap">
        <Text size="xs" c={state === 'error' ? 'var(--fb-err)' : 'dimmed'} truncate aria-live="polite">{activity}</Text>
        <Text size="xs" c="dimmed" ff="monospace" style={{ flex: 'none' }}>
          {state === 'running' && startedAt !== undefined ? <Timer startedAt={startedAt} /> : finishedIn !== undefined ? duration(finishedIn) : null}
          {pct !== undefined && state === 'running' ? ` · ${pct}%` : ''}
        </Text>
      </Group>
      {(onCancel || onRetry || onOpen) && (
        <Group gap="xs" mt={10} justify="flex-end">
          {onOpen && <Button variant="subtle" onClick={onOpen}>Details</Button>}
          {state === 'running' && onCancel && <Button leftSection={I(IconPlayerStop, 14)} onClick={onCancel}>Cancel</Button>}
          {(state === 'error' || state === 'cancelled') && onRetry && <Button leftSection={I(IconRefresh, 14)} onClick={onRetry}>Retry</Button>}
        </Group>
      )}
    </section>
  );
}

/* ================================================================================ TerminalOutput */
/** A command and its output, as an agent or a job ran it. Monospace, scrolls inside, exit code at the end. */
export function TerminalOutput({ command, output, exitCode, running = false, cwd, maxHeight = 260, title }: {
  command: string;
  /** Output text; lines are kept as they are (no ANSI colours). */
  output: string;
  /** Shown when the command has finished: 0 is success, anything else failure. */
  exitCode?: number;
  running?: boolean;
  /** Working directory shown before the prompt. */
  cwd?: string;
  maxHeight?: number;
  /** Accessible name of the output region. */
  title?: string;
}) {
  const vp = useRef<HTMLDivElement>(null);
  useEffect(() => { if (running && vp.current) vp.current.scrollTop = vp.current.scrollHeight; }, [output, running]);
  return (
    <figure className="fb-term" aria-label={title ?? `Terminal: ${command}`}>
      <Group className="fb-term-head" gap={8} wrap="nowrap">
        {I(IconTerminal2, 14)}
        <Text size="xs" ff="monospace" truncate style={{ flex: 1 }}>{cwd && <span className="fb-term-cwd">{cwd} </span>}$ {command}</Text>
        {running ? <Group gap={6}><Loader size={10} color="var(--fb-text-2)" aria-hidden /><Text size="xs" c="dimmed">Running</Text></Group>
          : exitCode !== undefined && <Badge size="sm" variant="default" color={exitCode === 0 ? undefined : 'fbRed'} leftSection={exitCode === 0 ? I(IconCheck, 12, 'var(--fb-ok)') : I(IconX, 12, 'var(--fb-err)')}>exit {exitCode}</Badge>}
        <CopyAction value={`$ ${command}\n${output}`} label="Copy command and output" />
      </Group>
      <ScrollArea.Autosize mah={maxHeight} viewportRef={vp} type="auto" viewportProps={{ tabIndex: 0, 'aria-label': 'Output' } as any}>
        <pre className="fb-term-out" role={running ? 'log' : undefined}>{output}{running && <span className="fb-chat-caret" aria-hidden />}</pre>
      </ScrollArea.Autosize>
    </figure>
  );
}

/* ================================================================================ Artifact */
export type ArtifactKind = 'code' | 'document' | 'data' | 'image' | 'file';
const ART_ICON: Record<ArtifactKind, any> = { code: IconCode, document: IconFileText, data: IconTable, image: IconPhoto, file: IconFile };
/** A generated output the user keeps: a file, a patch, a report, a table. Title, kind, version, a preview and actions. */
export function Artifact({ title, kind, version, meta, children, status = 'ready', onOpen, onDownload, copyValue }: {
  title: string;
  kind: ArtifactKind;
  /** e.g. 3 for "v3"; shown when there is more than one version. */
  version?: number;
  /** Short facts: "+42 −7 lines", "3 pages", "1.2 MB". */
  meta?: string;
  /** Preview of the content (a few lines of code, a thumbnail, a summary). */
  children?: React.ReactNode;
  /** generating: shows a skeleton line and disables actions. */
  status?: 'generating' | 'ready' | 'error';
  onOpen?: () => void;
  onDownload?: () => void;
  /** When set, a copy action copies this text. */
  copyValue?: string;
}) {
  const id = useId();
  const ready = status === 'ready';
  return (
    <section className="fb-artifact" data-status={status} aria-labelledby={id} aria-busy={status === 'generating' || undefined}>
      <Group gap={10} wrap="nowrap" className="fb-artifact-head">
        <span className="fb-artifact-icon">{I(ART_ICON[kind], 16)}</span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <Text id={id} size="sm" fw={600} truncate>{title}</Text>
          <Text size="xs" c={status === 'error' ? 'var(--fb-err)' : 'dimmed'}>
            {status === 'generating' ? 'Generating…' : status === 'error' ? 'Could not be generated' : [kind[0].toUpperCase() + kind.slice(1), version && version > 1 ? `v${version}` : '', meta].filter(Boolean).join(' · ')}
          </Text>
        </div>
        <Group gap={2}>
          {copyValue !== undefined && ready && <CopyAction value={copyValue} label={`Copy ${title}`} />}
          {onDownload && <Tooltip label="Download"><ActionIcon variant="subtle" size="sm" aria-label={`Download ${title}`} disabled={!ready} onClick={onDownload}>{I(IconDownload, 14)}</ActionIcon></Tooltip>}
          {onOpen && <Button size="compact-sm" leftSection={I(IconEye, 14)} disabled={!ready} onClick={onOpen}>Open</Button>}
        </Group>
      </Group>
      {children && ready && <div className="fb-artifact-preview">{children}</div>}
      {status === 'generating' && <div className="fb-artifact-preview"><div className="fb-skel-line" /><div className="fb-skel-line" data-short /></div>}
    </section>
  );
}

/* ================================================================================ Attachment */
export type AttachmentItem = { id: string; name: string; kind?: 'file' | 'image' | 'link' | 'code'; size?: number; progress?: number; error?: string };
const ATT_ICON = { file: IconFile, image: IconPhoto, link: IconLink, code: IconCode } as const;
/** A file, image or link attached to a prompt or message. Shows upload progress and errors; removable while composing. */
export function Attachment({ item, onRemove, onOpen }: {
  item: AttachmentItem;
  /** When set, a remove button is shown (labelled with the file name). */
  onRemove?: (id: string) => void;
  onOpen?: (id: string) => void;
}) {
  const uploading = item.progress !== undefined && item.progress < 1;
  const sub = item.error ?? (uploading ? `Uploading ${Math.round((item.progress ?? 0) * 100)}%` : bytes(item.size));
  const body = (
    <>
      <span className="fb-att-icon">{uploading ? <Loader size={12} color="var(--fb-text-2)" aria-hidden /> : I(ATT_ICON[item.kind ?? 'file'], 14)}</span>
      <span className="fb-att-text"><span className="fb-att-name">{item.name}</span>{sub && <span className="fb-att-sub">{sub}</span>}</span>
    </>
  );
  return (
    <div className="fb-att" data-error={item.error ? true : undefined} role="group" aria-label={`${item.name}${sub ? `, ${sub}` : ''}`}>
      {onOpen ? <UnstyledButton className="fb-att-main" onClick={() => onOpen(item.id)}>{body}</UnstyledButton> : <span className="fb-att-main">{body}</span>}
      {onRemove && <Tooltip label="Remove"><ActionIcon variant="subtle" size="sm" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}>{I(IconX, 13)}</ActionIcon></Tooltip>}
    </div>
  );
}

/* ================================================================================ PromptInput */
/** The composer. Enter sends, Shift+Enter adds a line, IME composition never sends. Send turns into Stop while busy. */
export function PromptInput({ value, onChange, onSubmit, onStop, busy = false, attachments, onRemoveAttachment, onAttach, toolbar, placeholder = 'Ask anything…', label = 'Message', disabled = false, hint = true }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  /** Shown instead of Send while busy. */
  onStop?: () => void;
  /** An answer is running. */
  busy?: boolean;
  attachments?: AttachmentItem[];
  onRemoveAttachment?: (id: string) => void;
  /** When set, an attach button is shown. */
  onAttach?: () => void;
  /** Extra controls next to attach, e.g. a ModelSelector. */
  toolbar?: React.ReactNode;
  placeholder?: string;
  /** Accessible name of the text field. */
  label?: string;
  disabled?: boolean;
  /** Show the keyboard hint (hidden on narrow screens). */
  hint?: boolean;
}) {
  const uploading = attachments?.some((a) => a.progress !== undefined && a.progress < 1);
  const canSend = !!value.trim() && !busy && !disabled && !uploading;
  const send = () => { if (canSend) onSubmit(value.trim()); };
  return (
    <div className="fb-chat-composer fb-prompt" data-disabled={disabled || undefined}>
      {attachments && attachments.length > 0 && (
        <div className="fb-prompt-atts" role="list" aria-label="Attachments">
          {attachments.map((a) => <div role="listitem" key={a.id}><Attachment item={a} onRemove={onRemoveAttachment} /></div>)}
        </div>
      )}
      <Textarea aria-label={label} placeholder={placeholder} autosize minRows={1} maxRows={8} value={value} disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.value)} variant="unstyled"
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          {onAttach && <Tooltip label="Attach files"><ActionIcon variant="subtle" aria-label="Attach files" onClick={onAttach} disabled={disabled}>{I(IconPaperclip)}</ActionIcon></Tooltip>}
          {toolbar}
        </Group>
        <Group gap={8} wrap="nowrap">
          {hint && <Text size="xs" c="dimmed" visibleFrom="sm">Enter to send · Shift+Enter for a new line</Text>}
          {busy
            ? <Button leftSection={I(IconPlayerStop, 14)} onClick={onStop} disabled={!onStop}>Stop</Button>
            : <Tooltip label={uploading ? 'Wait for the upload to finish' : 'Send'}><ActionIcon variant="filled" size="lg" aria-label="Send message" disabled={!canSend} onClick={send}>{I(IconArrowUp, 17)}</ActionIcon></Tooltip>}
        </Group>
      </Group>
    </div>
  );
}

/* ================================================================================ Checkpoint */
/** A restorable point in a conversation or run (files, settings or state saved). Restoring asks the caller to confirm. */
export function Checkpoint({ label, time, detail, onRestore, current = false }: {
  /** e.g. "Checkpoint 3" or "Before migration". */
  label: string;
  time?: string;
  /** What it contains: "4 files changed". */
  detail?: string;
  onRestore?: () => void;
  /** The state the run is at now: Restore is hidden. */
  current?: boolean;
}) {
  return (
    <div className="fb-checkpoint">
      <span className="fb-checkpoint-rule" aria-hidden />
      <Group gap={8} wrap="nowrap" className="fb-checkpoint-label">
        {I(IconFlag, 13, 'var(--fb-dimmed)')}
        <Text size="xs" c="dimmed">{[label, time, detail].filter(Boolean).join(' · ')}{current ? ' · current' : ''}</Text>
        {onRestore && !current && <Button size="compact-sm" variant="subtle" leftSection={I(IconArrowBackUp, 13)} onClick={onRestore} aria-label={`Restore ${label}`}>Restore</Button>}
      </Group>
      <span className="fb-checkpoint-rule" aria-hidden />
    </div>
  );
}

/* ================================================================================ ModelSelector */
export type ModelOption = { id: string; name: string; provider: string; description?: string; capabilities?: ('fast' | 'reasoning' | 'vision' | 'tools' | 'long-context')[]; disabled?: boolean };
const CAP_LABEL = { fast: 'Fast', reasoning: 'Reasoning', vision: 'Images', tools: 'Tools', 'long-context': 'Long context' } as const;
/** Choose a model: grouped by provider, each with a one-line description and its capabilities. */
export function ModelSelector({ models, value, onChange, label = 'Model', compact = true, w = 190 }: {
  models: ModelOption[];
  value: string | null;
  onChange: (id: string) => void;
  /** Accessible name (shown as a visible label when compact is false). */
  label?: string;
  /** Toolbar size without a visible label, for composers. */
  compact?: boolean;
  w?: number;
}) {
  const providers = [...new Set(models.map((m) => m.provider))];
  const data = providers.map((p) => ({ group: p, items: models.filter((m) => m.provider === p).map((m) => ({ value: m.id, label: m.name, disabled: m.disabled })) }));
  const byId = Object.fromEntries(models.map((m) => [m.id, m]));
  return (
    <Select aria-label={compact ? label : undefined} label={compact ? undefined : label} size={compact ? 'xs' : 'sm'} w={w} data={data} value={value}
      onChange={(v) => v && onChange(v)} allowDeselect={false} comboboxProps={{ width: 300, position: 'top-start' }} leftSection={I(IconBolt, 14)}
      renderOption={({ option, checked }) => {
        const m = byId[option.value];
        return (
          <Group gap={8} wrap="nowrap" align="flex-start" w="100%">
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text size="sm" fw={500}>{m.name}</Text>
              {m.description && <Text size="xs" c="dimmed">{m.description}</Text>}
              {m.capabilities && <Group gap={4} mt={4}>{m.capabilities.map((c) => <Badge key={c} size="xs" variant="default">{CAP_LABEL[c]}</Badge>)}</Group>}
            </div>
            {checked && I(IconCheck, 14)}
          </Group>
        );
      }} />
  );
}

/* ================================================================================ demos */
const SOURCES: Source[] = [
  { n: 1, title: 'CI run #4812 · step “migrate”', href: '#', kind: 'data', origin: 'ci.flybyte.io' },
  { n: 2, title: 'Deploy log · billing-service', href: '#', kind: 'doc', origin: 'logs', snippet: 'Rollback completed in 41 s; production stays on v2.18.3.' },
  { n: 3, title: 'migrations/0042_add_invoice_currency.sql', href: '#', kind: 'code', origin: 'git · main' },
];
const MODELS: ModelOption[] = [
  { id: 'fast', name: 'Fast', provider: 'Hosted', description: 'Quick answers and small edits.', capabilities: ['fast', 'tools'] },
  { id: 'thorough', name: 'Thorough', provider: 'Hosted', description: 'Plans and multi-step work.', capabilities: ['reasoning', 'tools', 'long-context'] },
  { id: 'vision', name: 'Vision', provider: 'Hosted', description: 'Reads screenshots and diagrams.', capabilities: ['vision', 'tools'] },
  { id: 'local', name: 'Local 8B', provider: 'On this machine', description: 'Private, offline; no tools.', capabilities: ['fast'] },
];
const ANSWER = 'The deploy stopped at the database migration step. Migration `0042_add_invoice_currency` adds a non-null column without a default, and the `invoices` table already has rows [1]. The run was rolled back automatically, so production is still on the previous version [2].\n\nGive the column a default (for example `CHF`) or backfill it first [3].';
const DIFF = `ALTER TABLE invoices
  ADD COLUMN currency char(3) NOT NULL DEFAULT 'CHF';`;
const TERM = `> billing-service@2.19.0 migrate
> flyway migrate

Successfully validated 42 migrations (execution time 00:00.031s)
Current version of schema "public": 41
Migrating schema "public" to version "42 - add invoice currency"
Successfully applied 1 migration to schema "public", now at version v42 (execution time 00:01.204s)`;

function MessageDemo() {
  return (
    <Stack gap="lg" maw={760}>
      <Message role="user" time="14:02">Why did last night’s deploy of the billing service fail?</Message>
      <Message role="assistant" author="Ops agent" time="14:02" actions={<CopyAction value={ANSWER} label="Copy answer" />}>
        <MessageText text={ANSWER} sources={SOURCES} />
      </Message>
      <Message role="system">Ops agent was given read access to <b>billing-service</b>.</Message>
      <Message role="assistant" author="Ops agent" status="streaming"><MessageText text="Checking the last three runs of the deploy pipeline and" /></Message>
      <Message role="assistant" author="Ops agent" status="error" error="The model did not respond within 60 seconds." onRetry={() => {}} />
    </Stack>
  );
}
function PromptInputDemo() {
  const [v, setV] = useState('Summarise the failed runs of the last 24 hours');
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState<string | null>('thorough');
  const [atts, setAtts] = useState<AttachmentItem[]>([
    { id: 'a', name: 'deploy-4812.log', kind: 'file', size: 48_200 },
    { id: 'b', name: 'architecture.png', kind: 'image', progress: 0.64 },
  ]);
  return (
    <Stack gap="md" maw={760}>
      <PromptInput value={v} onChange={setV} onSubmit={() => { setBusy(true); setV(''); }} onStop={() => setBusy(false)} busy={busy}
        attachments={atts} onRemoveAttachment={(id) => setAtts((a) => a.filter((x) => x.id !== id))} onAttach={() => {}}
        toolbar={<ModelSelector models={MODELS} value={model} onChange={setModel} />} />
      <Text size="xs" c="dimmed">Send is disabled while an attachment uploads. Remove it to send now.</Text>
    </Stack>
  );
}
function ReasoningDemo() {
  return (
    <Stack gap="md" maw={640}>
      <ReasoningSummary thinking summary="Checking which step of the pipeline failed." />
      <ReasoningSummary durationMs={12_400} defaultOpen summary="The failure is in the migrate step. The migration adds a non-null column to a table with rows, so it needs a default or a backfill. Production was rolled back, so the fix is not urgent but blocks the next release." />
    </Stack>
  );
}
function ToolExecutionDemo() {
  return (
    <Stack gap={8} maw={680}>
      <ToolExecution name="ci.get_run" title="Read CI run #4812" state="done" durationMs={820} input={{ run: 4812 }} output={{ status: 'failed', step: 'migrate', exitCode: 1 }} defaultOpen />
      <ToolExecution name="logs.search" title="Search deploy logs for “migration”" state="running" input={{ query: 'migration', since: '24h' }} />
      <ToolExecution name="git.create_pr" title="Open a pull request" state="error" durationMs={2_300} error="Branch protection: the token cannot push to fix/currency-default." input={{ branch: 'fix/currency-default' }} />
      <ToolExecution name="deploy.run" title="Deploy billing-service to production" state="approval" />
      <ToolExecution name="slack.post" title="Post a summary to #billing" state="denied" />
    </Stack>
  );
}
function ApprovalDemo() {
  const [d, setD] = useState<'approved' | 'denied' | undefined>();
  return (
    <Stack gap="md" maw={560}>
      <ApprovalRequest title="Deploy billing-service 2.19.0 to production" risk="high" decision={d} onApprove={() => setD('approved')} onDeny={() => setD('denied')} approveLabel="Approve and deploy"
        description="Runs migration 0042 and replaces the running version. Customers may see errors for up to a minute if it fails."
        impact={[{ label: 'Environment', value: 'production' }, { label: 'Version', value: '2.18.3 → 2.19.0' }, { label: 'Rollback', value: 'Automatic on failed health checks' }]} />
      <ApprovalRequest title="Post a summary to #billing" risk="low" decision="approved" />
    </Stack>
  );
}
function PlanDemo() {
  return (
    <Stack gap="lg" maw={520}>
      <AgentPlan steps={[
        { id: '1', label: 'Read the failed CI run', state: 'done', detail: 'Failed at step “migrate”' },
        { id: '2', label: 'Find the migration that failed', state: 'done', detail: '0042_add_invoice_currency' },
        { id: '3', label: 'Add a default and open a pull request', state: 'running' },
        { id: '4', label: 'Re-run the deploy (needs approval)', state: 'pending' },
        { id: '5', label: 'Notify #billing', state: 'skipped', detail: 'Not needed: no customer impact' },
      ]} />
      <AgentPlan title="Proposed plan" onApprove={() => {}} onEdit={() => {}} steps={[
        { id: 'a', label: 'Export last month’s invoices', state: 'pending' },
        { id: 'b', label: 'Compare totals with the ledger', state: 'pending' },
        { id: 'c', label: 'Write a report of differences', state: 'pending' },
      ]} />
    </Stack>
  );
}
function TaskProgressDemo() {
  const t0 = Date.now() - 754_000;
  return (
    <Stack gap="sm" maw={560}>
      <TaskProgress title="Upgrade dependencies in 14 repositories" state="running" progress={0.43} activity="Running tests in billing-service (6 of 14)" startedAt={t0} onCancel={() => {}} onOpen={() => {}} />
      <TaskProgress title="Index the wiki for search" state="running" activity="Reading pages…" startedAt={t0 + 600_000} onCancel={() => {}} />
      <TaskProgress title="Nightly cost report" state="error" activity="The billing API returned 503 three times." finishedIn={94_000} onRetry={() => {}} onOpen={() => {}} />
      <TaskProgress title="Rotate staging secrets" state="done" activity="12 secrets rotated, 0 failed" finishedIn={38_000} />
    </Stack>
  );
}
function TerminalDemo() {
  return (
    <Stack gap="md" maw={720}>
      <TerminalOutput cwd="~/billing-service" command="npm run migrate" output={TERM} exitCode={0} />
      <TerminalOutput command="npm test -- --filter invoices" output={'PASS  invoices/currency.test.ts\nFAIL  invoices/totals.test.ts\n  ● totals › rounds to 5 Rappen\n    Expected: 10.05\n    Received: 10.04'} exitCode={1} maxHeight={140} />
    </Stack>
  );
}
function SourcesDemo() {
  return (
    <Stack gap="md" maw={640}>
      <MessageText text="Production is still on the previous version [2] because the migration failed [1]." sources={SOURCES} />
      <SourceList sources={SOURCES} />
    </Stack>
  );
}
function ArtifactDemo() {
  return (
    <Stack gap="sm" maw={620}>
      <Artifact title="0042_add_invoice_currency.sql" kind="code" version={2} meta="+1 −1 lines" copyValue={DIFF} onOpen={() => {}} onDownload={() => {}}>
        <pre className="fb-tool-pre">{DIFF}</pre>
      </Artifact>
      <Artifact title="Incident summary: billing deploy" kind="document" meta="2 pages" onOpen={() => {}} onDownload={() => {}}>
        <Text size="sm" c="dimmed" lineClamp={2}>On 30 November the deploy of billing-service 2.19.0 stopped at the migration step and rolled back automatically…</Text>
      </Artifact>
      <Artifact title="Invoices without currency" kind="data" status="generating" onOpen={() => {}} />
    </Stack>
  );
}
function AttachmentDemo() {
  const [items, setItems] = useState<AttachmentItem[]>([
    { id: '1', name: 'deploy-4812.log', kind: 'file', size: 48_200 },
    { id: '2', name: 'grafana-latency.png', kind: 'image', size: 812_000 },
    { id: '3', name: 'https://status.flybyte.io/incidents/231', kind: 'link' },
    { id: '4', name: 'heap-dump.hprof', kind: 'file', progress: 0.38 },
    { id: '5', name: 'customers.xlsx', kind: 'file', error: 'Too large: 25 MB maximum' },
  ]);
  return <Group gap="xs" maw={720}>{items.map((a) => <Attachment key={a.id} item={a} onRemove={(id) => setItems((x) => x.filter((i) => i.id !== id))} />)}</Group>;
}
function CheckpointDemo() {
  return (
    <Stack gap="md" maw={680}>
      <Message role="assistant" author="Ops agent"><MessageText text="I changed the migration and the two tests that cover it." /></Message>
      <Checkpoint label="Checkpoint 3" time="14:06" detail="3 files changed" onRestore={() => {}} />
      <Message role="assistant" author="Ops agent"><MessageText text="I also updated the changelog." /></Message>
      <Checkpoint label="Checkpoint 4" time="14:09" detail="1 file changed" current />
    </Stack>
  );
}
function ModelSelectorDemo() {
  const [m, setM] = useState<string | null>('thorough');
  return (
    <Stack gap="md" maw={420}>
      <ModelSelector models={MODELS} value={m} onChange={setM} compact={false} w={300} label="Model for this agent" />
      <Text size="xs" c="dimmed">In a composer, use the compact form (no visible label) in the toolbar of PromptInput.</Text>
    </Stack>
  );
}

/* ================================================================================ AgentRunScreen (template) */
/** Mission-control view of one agent run: plan on the left, the run's timeline in the middle, the composer at the bottom. */
function AgentRunScreen() {
  const [decision, setDecision] = useState<'approved' | 'denied' | undefined>();
  const [draft, setDraft] = useState('');
  const [model, setModel] = useState<string | null>('thorough');
  const t0 = Date.now() - 312_000;
  const steps: PlanStep[] = [
    { id: '1', label: 'Read the failed CI run', state: 'done' },
    { id: '2', label: 'Find the failing migration', state: 'done' },
    { id: '3', label: 'Fix it and run the migration locally', state: 'done' },
    { id: '4', label: 'Deploy to production', state: decision === 'approved' ? 'running' : decision === 'denied' ? 'cancelled' : 'pending', detail: decision ? undefined : 'Waiting for your approval' },
    { id: '5', label: 'Watch health checks for 10 minutes', state: decision === 'denied' ? 'cancelled' : 'pending' },
  ];
  return (
    <div className="fb-run">
      <header className="fb-run-head">
        <Avatar size={30} radius="xl" className="fb-chat-avatar" aria-hidden><IconSparkles size={16} /></Avatar>
        <div style={{ minWidth: 0, flex: 1 }}>
          <Title order={1} size="h4" lineClamp={1}>Fix the billing deploy</Title>
          <Text size="xs" c="dimmed">Ops agent · started by Frieder · <Timer startedAt={t0} /></Text>
        </div>
        <Badge variant="default" leftSection={decision === 'approved' ? <Loader size={9} color="var(--fb-text-2)" aria-hidden /> : I(IconAlertTriangle, 12, 'var(--fb-hint-text)')}>{decision === 'approved' ? 'Running' : decision === 'denied' ? 'Stopped' : 'Needs approval'}</Badge>
        <Button leftSection={I(IconPlayerStop, 14)}>Stop run</Button>
      </header>
      <div className="fb-run-body">
        <aside className="fb-run-side" aria-label="Run overview">
          <AgentPlan steps={steps} />
          <Box mt="lg"><Text size="xs" fw={600} c="dimmed" mb={6}>Outputs</Text>
            <Artifact title="0042_add_invoice_currency.sql" kind="code" version={2} meta="+1 −1" copyValue={DIFF} onOpen={() => {}} />
          </Box>
        </aside>
        <main className="fb-run-main" aria-label="Run timeline">
          <ScrollArea className="fb-run-log" type="auto">
            <Stack gap="md" p="md" maw={780} mx="auto">
              <Message role="user" time="14:01">The billing deploy failed last night. Fix it and deploy again.</Message>
              <Message role="assistant" author="Ops agent" time="14:01">
                <Stack gap={8}>
                  <ReasoningSummary durationMs={8_200} summary="Read the CI run first, then the migration it names; a fix needs a deploy, which needs approval." />
                  <ToolExecution name="ci.get_run" title="Read CI run #4812" state="done" durationMs={820} input={{ run: 4812 }} output={{ status: 'failed', step: 'migrate' }} />
                  <MessageText text="The migration adds a non-null column without a default [1]. I will add a default and test it." sources={SOURCES} />
                </Stack>
              </Message>
              <Checkpoint label="Checkpoint 1" time="14:03" detail="1 file changed" onRestore={() => {}} />
              <Message role="assistant" author="Ops agent" time="14:04">
                <Stack gap={8}>
                  <TerminalOutput cwd="~/billing-service" command="npm run migrate" output={TERM} exitCode={0} maxHeight={120} />
                  <ApprovalRequest title="Deploy billing-service 2.19.0 to production" risk="high" approveLabel="Approve and deploy" decision={decision}
                    onApprove={() => setDecision('approved')} onDeny={() => setDecision('denied')}
                    impact={[{ label: 'Environment', value: 'production' }, { label: 'Version', value: '2.18.3 → 2.19.0' }]} />
                </Stack>
              </Message>
              {decision === 'approved' && <TaskProgress title="Deploy to production" state="running" progress={0.3} activity="Rolling out to 2 of 6 instances" startedAt={Date.now()} onCancel={() => setDecision(undefined)} />}
            </Stack>
          </ScrollArea>
          <Box px="md" pb="md" maw={812} mx="auto" w="100%">
            <PromptInput value={draft} onChange={setDraft} onSubmit={() => setDraft('')} label="Message to the agent" placeholder="Tell the agent what to do next…" onAttach={() => {}}
              toolbar={<ModelSelector models={MODELS} value={model} onChange={setModel} w={150} />} />
          </Box>
        </main>
      </div>
    </div>
  );
}

export const DEMOS_AI: Record<string, React.ComponentType> = {
  Message: MessageDemo, PromptInput: PromptInputDemo, ReasoningSummary: ReasoningDemo, ToolExecution: ToolExecutionDemo, ApprovalRequest: ApprovalDemo,
  AgentPlan: PlanDemo, TaskProgress: TaskProgressDemo, TerminalOutput: TerminalDemo, Citation: SourcesDemo, Artifact: ArtifactDemo,
  Attachment: AttachmentDemo, Checkpoint: CheckpointDemo, ModelSelector: ModelSelectorDemo, AgentRunScreen,
};
