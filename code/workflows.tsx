// Flybyte UI — workflow patterns: the behaviour of recurring tasks in business and operations apps.
// Each export is a small, reusable piece; the demos at the end show the whole workflow.
//
//   BulkActionBar               selection count, select all across pages, actions, clear
//   SavedViews                  named filter sets: switch, save changes, save as new, rename, delete, default
//   ImportWizard, ExportButton  upload → map columns → review errors → import; export with format and scope
//   MultiStepForm (Wizard)      steps with per-step validation, Back / Next, review, draft saved
//   useAutosave, SaveStatus     save after a pause; "Saving…", "Saved", "Couldn't save · Retry"
//   InlineEdit                  edit one value in place: Enter saves, Escape cancels, errors inline
//   PartialFailure              "8 of 10 done, 2 failed": the failures, why, Retry failed
//   ReadOnlyBanner              why something is read-only and how to get edit access
//   StaleIndicator, ReconnectBanner   age of data, refresh; connection lost, retrying, restored
//   confirmDelete               permanent delete: says what is lost; type the name for big deletes
//   SetupChecklist              first-run checklist: progress, next step, dismiss
// Resource CRUD (create, edit, duplicate, archive, delete) and job runs are compositions: see the demos.
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon, Alert, Anchor, Badge, Box, Button, Checkbox, Collapse, Divider, Drawer, FileButton, Group, Menu, Progress, Radio,
  Select, Stack, Stepper, Table, Text, TextInput, Textarea, Title, Tooltip, UnstyledButton,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  IconAlertTriangle, IconArchive, IconCheck, IconChevronDown, IconChevronRight, IconCircleCheck, IconCircleDashed, IconCloudOff,
  IconCopy, IconDots, IconDownload, IconEdit, IconFileSpreadsheet, IconLock, IconPlus, IconRefresh, IconStar, IconTrash, IconUpload, IconX,
} from '@tabler/icons-react';
import { TaskProgress } from './ai';
import { undoable } from './patterns';
import { useMobileLayout } from './platform';

const I = (C: any, s = 16, color?: string) => <C size={s} stroke={1.75} color={color} aria-hidden />;

/* ================================================================================ BulkActionBar */
/** Appears while rows are selected: how many, select all across pages, the actions, Clear. Put it above the table. */
export function BulkActionBar({ count, total, allSelected = false, onSelectAll, onClear, children, label = 'items' }: {
  /** Selected rows. The bar is hidden at 0. */
  count: number;
  /** Rows matching the current filter (all pages). */
  total?: number;
  /** True after "Select all N"; actions then apply to every matching row. */
  allSelected?: boolean;
  onSelectAll?: () => void;
  onClear: () => void;
  /** The actions (Buttons). Destructive actions go last. */
  children: React.ReactNode;
  /** Plural noun for the rows ("tickets"). */
  label?: string;
}) {
  if (count === 0) return null;
  const n = allSelected && total ? total : count;
  return (
    <div className="fb-bulkbar" role="region" aria-label="Bulk actions">
      <Text size="sm" fw={600} aria-live="polite">{n} {label} selected</Text>
      {total !== undefined && !allSelected && count < total && onSelectAll && <Anchor component="button" size="sm" onClick={onSelectAll}>Select all {total}</Anchor>}
      <Group gap="xs" ml="auto">{children}</Group>
      <Tooltip label="Clear selection"><ActionIcon variant="subtle" aria-label="Clear selection" onClick={onClear}>{I(IconX)}</ActionIcon></Tooltip>
    </div>
  );
}

/* ================================================================================ SavedViews */
export type SavedView<F> = { id: string; name: string; filters: F; isDefault?: boolean; shared?: boolean };
/** Named filter sets. The active view is marked; when its filters were changed, "Save" and "Save as new view" appear. */
export function SavedViews<F>({ views, activeId, modified = false, onSelect, onSave, onSaveAs, onRename, onDelete, onSetDefault }: {
  views: SavedView<F>[];
  activeId: string;
  /** The current filters differ from the active view's. */
  modified?: boolean;
  onSelect: (id: string) => void;
  onSave?: () => void;
  onSaveAs?: (name: string) => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  onSetDefault?: (id: string) => void;
}) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const phone = useMobileLayout();
  const active = views.find((v) => v.id === activeId);
  if (phone) {
    // phones: the views are a select; saving lives in the options menu (a bottom sheet on phones)
    return (
      <Group gap={6} className="fb-views" wrap="nowrap">
        <Select aria-label="Saved view" style={{ flex: 1 }} allowDeselect={false} value={activeId} onChange={(v) => v && onSelect(v)}
          data={views.map((v) => ({ value: v.id, label: `${v.name}${v.id === activeId && modified ? ' (modified)' : ''}` }))} />
        <Menu position="bottom-end" withinPortal={false}>
          <Menu.Target><ActionIcon variant="default" size="lg" aria-label="View options">{I(IconDots)}</ActionIcon></Menu.Target>
          <Menu.Dropdown>
            {modified && onSave && active && !active.shared && <Menu.Item leftSection={I(IconCheck, 14)} onClick={onSave}>Save changes to “{active.name}”</Menu.Item>}
            {modified && onSaveAs && <Menu.Item leftSection={I(IconPlus, 14)} onClick={() => { const n = window.prompt('Name of the new view'); if (n?.trim()) onSaveAs(n.trim()); }}>Save as new view…</Menu.Item>}
            {onRename && active && <Menu.Item leftSection={I(IconEdit, 14)} onClick={() => { const n = window.prompt('Rename view', active.name); if (n) onRename(active.id, n); }}>Rename…</Menu.Item>}
            {onSetDefault && active && !active.isDefault && <Menu.Item leftSection={I(IconStar, 14)} onClick={() => onSetDefault(active.id)}>Make default</Menu.Item>}
            {onDelete && active && <Menu.Item leftSection={I(IconTrash, 14)} color="fbErr" onClick={() => onDelete(active.id)}>Delete view</Menu.Item>}
          </Menu.Dropdown>
        </Menu>
      </Group>
    );
  }
  return (
    <Group gap={6} className="fb-views" wrap="wrap">
      <nav aria-label="Saved views"><Group gap={4} wrap="wrap">
        {views.map((v) => (
          <UnstyledButton key={v.id} className="fb-view" aria-current={v.id === activeId ? 'true' : undefined} onClick={() => onSelect(v.id)}>
            {v.isDefault && I(IconStar, 12)}{v.name}{v.id === activeId && modified && <span className="fb-unsaved-dot" aria-label="modified" role="img" />}
          </UnstyledButton>
        ))}
      </Group></nav>
      {active && (onRename || onDelete || onSetDefault) && (
        <Menu position="bottom-start" withinPortal={false}>
          <Menu.Target><ActionIcon variant="subtle" aria-label={`Options for view ${active.name}`}>{I(IconDots)}</ActionIcon></Menu.Target>
          <Menu.Dropdown>
            {onRename && <Menu.Item leftSection={I(IconEdit, 14)} onClick={() => { const n = window.prompt('Rename view', active.name); if (n) onRename(active.id, n); }}>Rename…</Menu.Item>}
            {onSetDefault && !active.isDefault && <Menu.Item leftSection={I(IconStar, 14)} onClick={() => onSetDefault(active.id)}>Make default</Menu.Item>}
            {onDelete && <Menu.Item leftSection={I(IconTrash, 14)} color="fbErr" onClick={() => onDelete(active.id)}>Delete view</Menu.Item>}
          </Menu.Dropdown>
        </Menu>
      )}
      {modified && (
        naming ? (
          <Group gap={6} component="form" onSubmit={(e: React.FormEvent) => { e.preventDefault(); if (name.trim()) { onSaveAs?.(name.trim()); setNaming(false); setName(''); } }}>
            <TextInput size="xs" aria-label="Name of the new view" placeholder="View name" value={name} onChange={(e) => setName(e.currentTarget.value)} autoFocus w={160} />
            <Button size="compact-sm" type="submit" variant="filled" disabled={!name.trim()}>Save view</Button>
            <Button size="compact-sm" variant="subtle" onClick={() => setNaming(false)}>Cancel</Button>
          </Group>
        ) : (
          <Group gap={4}>
            {onSave && active && !active.shared && <Button size="compact-sm" onClick={onSave}>Save</Button>}
            {onSaveAs && <Button size="compact-sm" variant="subtle" leftSection={I(IconPlus, 14)} onClick={() => setNaming(true)}>Save as new view</Button>}
          </Group>
        )
      )}
    </Group>
  );
}

/* ================================================================================ Import, export */
export type ImportField = { key: string; label: string; required?: boolean };
export type ImportRowError = { row: number; field: string; message: string };
/** Upload → map columns → review → import. The caller validates rows and runs the import; the wizard shows each step. */
export function ImportWizard({ fields, columns, fileName, rowCount, errors, onFile, onImport, importing, result, onDone }: {
  /** The fields of the record type ("Name", "Email"). */
  fields: ImportField[];
  /** Column headers found in the uploaded file. Empty until a file is chosen. */
  columns: string[];
  fileName?: string;
  rowCount?: number;
  /** Validation errors for the current mapping (row numbers are 1-based, as in a spreadsheet). */
  errors: ImportRowError[];
  onFile: (file: File | null) => void;
  /** Called with the mapping field → column, after the user confirms the review. */
  onImport: (mapping: Record<string, string>, skipInvalid: boolean) => void;
  /** 0–1 while the import runs. */
  importing?: number;
  result?: { imported: number; skipped: number };
  onDone?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [skipInvalid, setSkipInvalid] = useState(true);
  useEffect(() => {
    // pre-map columns whose header matches a field
    if (!columns.length) return;
    setMapping(Object.fromEntries(fields.map((f) => [f.key, columns.find((c) => c.toLowerCase().replace(/[^a-z]/g, '') === f.label.toLowerCase().replace(/[^a-z]/g, '')) ?? ''])));
  }, [columns, fields]);
  const missing = fields.filter((f) => f.required && !mapping[f.key]);
  const badRows = new Set(errors.map((e) => e.row)).size;
  const active = result ? 3 : importing !== undefined ? 3 : step;
  return (
    <div className="fb-import">
      <Stepper active={active} size="sm" allowNextStepsSelect={false}>
        <Stepper.Step label="Upload">
          <Stack gap="sm" mt="md">
            <Text size="sm" c="dimmed">A CSV or Excel file with one row per record and a header row.</Text>
            <Group gap="sm">
              <FileButton onChange={onFile} accept=".csv,.xlsx">{(props) => <Button leftSection={I(IconUpload, 14)} {...props}>Choose file</Button>}</FileButton>
              {fileName && <Text size="sm">{I(IconFileSpreadsheet, 14)} {fileName}{rowCount !== undefined ? ` · ${rowCount} rows` : ''}</Text>}
            </Group>
            <Group justify="flex-end"><Button variant="filled" disabled={!columns.length} onClick={() => setStep(1)}>Next: map columns</Button></Group>
          </Stack>
        </Stepper.Step>
        <Stepper.Step label="Map columns">
          <Stack gap="xs" mt="md">
            <Text size="sm" c="dimmed">Choose which column holds each field. Matching names are mapped already.</Text>
            {fields.map((f) => (
              <Group key={f.key} gap="sm" wrap="nowrap">
                <Text size="sm" w={140}>{f.label}{f.required && <Text span c="var(--fb-err)" aria-hidden> *</Text>}</Text>
                <Select size="sm" w={220} aria-label={`Column for ${f.label}${f.required ? ' (required)' : ''}`} placeholder="Not imported" clearable={!f.required}
                  data={columns} allowDeselect={false} value={mapping[f.key] || null} onChange={(v) => setMapping((m) => ({ ...m, [f.key]: v ?? '' }))}
                  error={f.required && !mapping[f.key] ? 'Required' : undefined} />
              </Group>
            ))}
            <Group justify="space-between" mt="xs"><Button variant="subtle" onClick={() => setStep(0)}>Back</Button><Button variant="filled" disabled={missing.length > 0} onClick={() => setStep(2)}>Next: review</Button></Group>
          </Stack>
        </Stepper.Step>
        <Stepper.Step label="Review">
          <Stack gap="sm" mt="md">
            {errors.length === 0 ? <Alert color="fbOk" icon={I(IconCircleCheck)} title={`All ${rowCount} rows are valid`}>Ready to import.</Alert> : (
              <>
                <Alert color="fbHint" icon={I(IconAlertTriangle)} title={`${badRows} of ${rowCount} rows have problems`}>Fix them in the file and upload it again, or import the valid rows only.</Alert>
                <Table withTableBorder fz="sm" aria-label="Rows with problems">
                  <Table.Thead><Table.Tr><Table.Th w={70}>Row</Table.Th><Table.Th w={120}>Field</Table.Th><Table.Th>Problem</Table.Th></Table.Tr></Table.Thead>
                  <Table.Tbody>{errors.slice(0, 5).map((e, i) => <Table.Tr key={i}><Table.Td ff="monospace">{e.row}</Table.Td><Table.Td>{e.field}</Table.Td><Table.Td>{e.message}</Table.Td></Table.Tr>)}</Table.Tbody>
                </Table>
                {errors.length > 5 && <Text size="xs" c="dimmed">and {errors.length - 5} more</Text>}
                <Checkbox label={`Skip the ${badRows} rows with problems`} checked={skipInvalid} onChange={(e) => setSkipInvalid(e.currentTarget.checked)} />
              </>
            )}
            <Group justify="space-between"><Button variant="subtle" onClick={() => setStep(1)}>Back</Button>
              <Button variant="filled" disabled={errors.length > 0 && !skipInvalid} onClick={() => onImport(mapping, skipInvalid)}>Import {errors.length && skipInvalid ? (rowCount ?? 0) - badRows : rowCount} rows</Button></Group>
          </Stack>
        </Stepper.Step>
        <Stepper.Completed>
          <Stack gap="sm" mt="md">
            {result ? (
              <>
                <Group gap={8}>{I(IconCircleCheck, 18, 'var(--fb-ok)')}<Text fw={600}>{result.imported} rows imported</Text></Group>
                {result.skipped > 0 && <Text size="sm" c="dimmed">{result.skipped} rows were skipped because of problems.</Text>}
                <Group justify="flex-end"><Button variant="filled" onClick={onDone}>Done</Button></Group>
              </>
            ) : <Progress value={(importing ?? 0) * 100} aria-label={`Importing: ${Math.round((importing ?? 0) * 100)}%`} />}
          </Stack>
        </Stepper.Completed>
      </Stepper>
    </div>
  );
}

/** Export: format and scope in a menu. Large exports should run as a job and notify when ready. */
export function ExportButton({ onExport, selectedCount = 0, filteredCount, totalCount }: {
  onExport: (format: 'csv' | 'xlsx' | 'json', scope: 'selected' | 'filtered' | 'all') => void;
  selectedCount?: number;
  filteredCount?: number;
  totalCount?: number;
}) {
  const [format, setFormat] = useState<'csv' | 'xlsx' | 'json'>('csv');
  const scopes = [
    selectedCount > 0 && { v: 'selected' as const, l: `Selected rows (${selectedCount})` },
    filteredCount !== undefined && { v: 'filtered' as const, l: `Rows matching the filters (${filteredCount})` },
    totalCount !== undefined && { v: 'all' as const, l: `All rows (${totalCount})` },
  ].filter(Boolean) as { v: 'selected' | 'filtered' | 'all'; l: string }[];
  const [scope, setScope] = useState(scopes[0]?.v ?? 'all');
  return (
    <Menu position="bottom-end" width={280} withinPortal={false} closeOnItemClick={false}>
      <Menu.Target><Button leftSection={I(IconDownload, 14)} rightSection={I(IconChevronDown, 14)}>Export</Button></Menu.Target>
      <Menu.Dropdown p="sm">
        <Radio.Group label="Rows" value={scope} onChange={(v) => setScope(v as typeof scope)} size="sm">
          <Stack gap={6} mt={6}>{scopes.map((s) => <Radio key={s.v} value={s.v} label={s.l} />)}</Stack>
        </Radio.Group>
        <Divider my="sm" />
        <Radio.Group label="Format" value={format} onChange={(v) => setFormat(v as typeof format)} size="sm">
          <Group gap="md" mt={6}><Radio value="csv" label="CSV" /><Radio value="xlsx" label="Excel" /><Radio value="json" label="JSON" /></Group>
        </Radio.Group>
        <Button fullWidth mt="md" variant="filled" onClick={() => onExport(format, scope)}>Export</Button>
      </Menu.Dropdown>
    </Menu>
  );
}

/* ================================================================================ Multi-step form */
export type WizardStep = { label: string; description?: string; content: React.ReactNode; validate?: () => string | null };
/** Steps with validation on Next (errors stay on the step), Back keeps entries, the last step reviews and submits. */
export function MultiStepForm({ steps, onSubmit, submitLabel = 'Submit', draftSavedAt, submitting = false }: {
  steps: WizardStep[];
  onSubmit: () => void;
  submitLabel?: string;
  /** When set, "Draft saved 14:02" is shown: long forms should keep a draft. */
  draftSavedAt?: string;
  submitting?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [visited, setVisited] = useState(0);
  const phone = useMobileLayout();
  const last = active === steps.length - 1;
  const next = () => {
    const err = steps[active].validate?.() ?? null;
    setError(err);
    if (err) return;
    if (last) onSubmit(); else { setActive(active + 1); setVisited((v) => Math.max(v, active + 1)); }
  };
  return (
    <div className="fb-wizard">
      {phone ? (
        <div className="fb-wizard-phone">
          <Text size="xs" c="dimmed">Step {active + 1} of {steps.length}</Text>
          <Text fw={700} size="lg">{steps[active].label}</Text>
          <Progress value={((active + 1) / steps.length) * 100} size="sm" mt={6} aria-label={`Step ${active + 1} of ${steps.length}`} />
        </div>
      ) : (
        <Stepper active={active} onStepClick={(i) => { if (i <= visited) { setActive(i); setError(null); } }} size="sm" allowNextStepsSelect={false}>
          {steps.map((s) => <Stepper.Step key={s.label} label={s.label} description={s.description} />)}
        </Stepper>
      )}
      <Box mt="lg" component="section" aria-label={steps[active].label}>{steps[active].content}</Box>
      {error && <Text size="sm" c="var(--fb-err)" mt="sm" role="alert">{error}</Text>}
      <Group justify="space-between" mt="lg" className={phone ? 'fb-wizard-actions' : undefined}>
        <Text size="xs" c="dimmed">{draftSavedAt ? `Draft saved ${draftSavedAt}` : phone ? '' : `Step ${active + 1} of ${steps.length}`}</Text>
        <Group gap="xs" grow={phone} style={phone ? { flex: 1 } : undefined}>
          {active > 0 && <Button variant="subtle" onClick={() => { setActive(active - 1); setError(null); }}>Back</Button>}
          <Button variant="filled" onClick={next} loading={submitting}>{last ? submitLabel : 'Next'}</Button>
        </Group>
      </Group>
    </div>
  );
}

/* ================================================================================ Autosave, InlineEdit */
export type SaveState = 'idle' | 'saving' | 'saved' | 'error';
/** Saves `value` after `delay` ms without changes. Returns the state for SaveStatus and `retry`. */
export function useAutosave<T>(value: T, save: (v: T) => Promise<void>, delay = 800) {
  const [state, setState] = useState<SaveState>('idle');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const first = useRef(true);
  const latest = useRef(value);
  latest.current = value;
  const run = useCallback(async () => {
    setState('saving');
    try { await save(latest.current); setState('saved'); setSavedAt(new Date()); } catch { setState('error'); }
  }, [save]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = window.setTimeout(run, delay);
    return () => window.clearTimeout(t);
  }, [value, delay, run]);
  return { state, savedAt, retry: run };
}
/** "Saving…", "All changes saved", "Couldn't save · Retry". Announced politely; errors stay until resolved. */
export function SaveStatus({ state, savedAt, onRetry }: { state: SaveState; savedAt?: Date | null; onRetry?: () => void }) {
  return (
    <Group gap={6} className="fb-savestatus" data-state={state} role="status" aria-live="polite">
      {state === 'saving' && <><span className="fb-saving-dot" aria-hidden /><Text size="xs" c="dimmed">Saving…</Text></>}
      {state === 'saved' && <>{I(IconCheck, 13, 'var(--fb-ok)')}<Text size="xs" c="dimmed">All changes saved{savedAt ? ` · ${savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : ''}</Text></>}
      {state === 'error' && <>{I(IconCloudOff, 13, 'var(--fb-err)')}<Text size="xs" c="var(--fb-err)">Couldn’t save</Text>{onRetry && <Anchor component="button" size="xs" onClick={onRetry}>Retry</Anchor>}</>}
    </Group>
  );
}
/** One value edited in place. Shows the value with an edit button; Enter or Save saves, Escape or Cancel cancels. */
export function InlineEdit({ label, value, onSave, validate, placeholder = 'Empty', multiline = false }: {
  /** Field name; used for the accessible names ("Edit Description"). */
  label: string;
  value: string;
  /** May reject (throw) to keep the editor open with the error. */
  onSave: (v: string) => Promise<void> | void;
  validate?: (v: string) => string | null;
  placeholder?: string;
  multiline?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const editBtn = useRef<HTMLButtonElement>(null);
  const close = () => { setEditing(false); setError(null); requestAnimationFrame(() => editBtn.current?.focus()); };
  const save = async () => {
    const err = validate?.(draft) ?? null;
    if (err) { setError(err); return; }
    if (draft === value) { close(); return; }
    setBusy(true);
    try { await onSave(draft); close(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); } finally { setBusy(false); }
  };
  if (!editing) {
    return (
      <div className="fb-inline-edit">
        <Text size="sm" c={value ? undefined : 'dimmed'} style={{ flex: 1, whiteSpace: multiline ? 'pre-wrap' : undefined }}>{value || placeholder}</Text>
        <Tooltip label={`Edit ${label.toLowerCase()}`}><ActionIcon ref={editBtn} variant="subtle" size="sm" aria-label={`Edit ${label}`} onClick={() => { setDraft(value); setEditing(true); }}>{I(IconEdit, 14)}</ActionIcon></Tooltip>
      </div>
    );
  }
  const Field = multiline ? Textarea : TextInput;
  return (
    <Stack gap={6}>
      <Field aria-label={label} value={draft} autoFocus error={error} disabled={busy} autosize={multiline || undefined} minRows={multiline ? 2 : undefined}
        onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => { setDraft(e.currentTarget.value); setError(null); }}
        onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); } }} />
      <Group gap={6} justify="flex-end">
        <Button size="compact-sm" variant="subtle" onClick={close}>Cancel</Button>
        <Button size="compact-sm" variant="filled" onClick={save} loading={busy}>Save</Button>
      </Group>
    </Stack>
  );
}

/* ================================================================================ PartialFailure */
export type FailedItem = { id: string; label: string; error: string };
/** Result of a batch where some items failed: says how many worked, lists the failures and why, offers Retry failed. */
export function PartialFailure({ total, failed, action = 'saved', onRetryFailed, onDismiss, retrying = false }: {
  total: number;
  failed: FailedItem[];
  /** Past tense of the action: "saved", "archived", "deployed". */
  action?: string;
  onRetryFailed?: () => void;
  onDismiss?: () => void;
  retrying?: boolean;
}) {
  const [open, setOpen] = useState(failed.length <= 3);
  const id = useId();
  if (failed.length === 0) return null;
  return (
    <Alert color="fbHint" icon={I(IconAlertTriangle)} withCloseButton={!!onDismiss} onClose={onDismiss} role="alert"
      title={`${total - failed.length} of ${total} ${action}, ${failed.length} failed`}>
      <UnstyledButton className="fb-pf-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <IconChevronRight size={13} className="fb-chev" data-open={open || undefined} aria-hidden />{open ? 'Hide' : 'Show'} the {failed.length} failures
      </UnstyledButton>
      <Collapse expanded={open} id={id}>
        <ul className="fb-pf-list">{failed.map((f) => <li key={f.id}><Text size="sm" fw={500} span>{f.label}</Text><Text size="sm" span c="var(--fb-text-2)"> · {f.error}</Text></li>)}</ul>
      </Collapse>
      {onRetryFailed && <Button mt="sm" size="compact-sm" leftSection={I(IconRefresh, 14)} onClick={onRetryFailed} loading={retrying}>Retry {failed.length} failed</Button>}
    </Alert>
  );
}

/* ================================================================================ ReadOnlyBanner */
/** Says why a record can't be edited and what to do. Use read-only fields (readable, selectable), not disabled ones. */
export function ReadOnlyBanner({ reason, onRequestEdit, requested = false, actionLabel = 'Request edit access' }: {
  /** e.g. "This service is managed by Platform team." or "Archived services can't be changed." */
  reason: string;
  onRequestEdit?: () => void;
  requested?: boolean;
  actionLabel?: string;
}) {
  return (
    <div className="fb-readonly" role="note" aria-label="Read only">
      {I(IconLock, 15, 'var(--fb-dimmed)')}
      <Text size="sm" style={{ flex: 1 }}><b>Read only.</b> {reason}</Text>
      {onRequestEdit && (requested ? <Text size="sm" c="dimmed" role="status">Request sent</Text> : <Button size="compact-sm" onClick={onRequestEdit}>{actionLabel}</Button>)}
    </div>
  );
}

/* ================================================================================ StaleIndicator, ReconnectBanner */
const ago = (ms: number) => (ms < 60_000 ? 'just now' : ms < 3_600_000 ? `${Math.floor(ms / 60_000)} min ago` : `${Math.floor(ms / 3_600_000)} h ago`);
/** How old the data on screen is, and Refresh. Turns into a warning once it is older than `staleAfter`. */
export function StaleIndicator({ updatedAt, now = Date.now(), staleAfter = 5 * 60_000, refreshing = false, onRefresh }: {
  updatedAt: number;
  now?: number;
  /** ms after which the data counts as stale. */
  staleAfter?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const age = now - updatedAt;
  const stale = age > staleAfter;
  return (
    <Group gap={6} className="fb-stale" data-stale={stale || undefined}>
      {stale && I(IconAlertTriangle, 13, 'var(--fb-hint-text)')}
      <Text size="xs" c={stale ? 'var(--fb-hint-text)' : 'dimmed'}>{refreshing ? 'Refreshing…' : `${stale ? 'Data may be out of date · ' : ''}Updated ${ago(age)}`}</Text>
      {onRefresh && <Tooltip label="Refresh"><ActionIcon variant="subtle" size="sm" aria-label="Refresh data" onClick={onRefresh} loading={refreshing}>{I(IconRefresh, 14)}</ActionIcon></Tooltip>}
    </Group>
  );
}
/** Live connection state for real-time screens: reconnecting with the next attempt, offline, restored. */
export function ReconnectBanner({ state, retryIn, onRetryNow }: {
  state: 'connected' | 'reconnecting' | 'offline' | 'restored';
  /** Seconds until the next attempt. */
  retryIn?: number;
  onRetryNow?: () => void;
}) {
  if (state === 'connected') return null;
  const text = state === 'reconnecting' ? `Connection lost. Reconnecting${retryIn !== undefined ? ` in ${retryIn} s` : '…'} Live updates are paused.`
    : state === 'offline' ? 'You are offline. Showing the data from before the connection was lost.' : 'Connected again. Live updates are back.';
  return (
    <div className="fb-reconnect" data-state={state} role="status" aria-live="polite">
      {state === 'restored' ? I(IconCheck, 15, 'var(--fb-ok)') : I(IconCloudOff, 15)}
      <Text size="sm" style={{ flex: 1 }}>{text}</Text>
      {state !== 'restored' && onRetryNow && <Button size="compact-sm" onClick={onRetryNow}>Retry now</Button>}
    </div>
  );
}

/* ================================================================================ confirmDelete */
/** Permanent delete. Says what is lost and that it can't be undone. With `typeToConfirm`, the user types the name first
 *  (use it for deletes that remove many things: a project, an environment, a workspace). Prefer archive + undo otherwise. */
export function confirmDelete({ name, kind, consequences, typeToConfirm = false, onConfirm }: {
  name: string;
  /** e.g. "service", "project". */
  kind: string;
  /** What else is lost: "12 deployments and their logs". */
  consequences?: string;
  typeToConfirm?: boolean;
  onConfirm: () => void;
}) {
  const id = modals.openConfirmModal({
    title: `Delete ${kind} “${name}”?`,
    children: <DeleteBody name={name} consequences={consequences} typeToConfirm={typeToConfirm} onConfirm={() => { modals.close(id); onConfirm(); }} onCancel={() => modals.close(id)} />,
    withCloseButton: true,
    // the body renders its own buttons (so Delete can stay disabled until the name is typed)
    confirmProps: { style: { display: 'none' } }, cancelProps: { style: { display: 'none' } }, groupProps: { style: { display: 'none' } },
  });
}
function DeleteBody({ name, consequences, typeToConfirm, onConfirm, onCancel }: { name: string; consequences?: string; typeToConfirm: boolean; onConfirm: () => void; onCancel: () => void }) {
  const [typed, setTyped] = useState('');
  return (
    <Stack gap="sm">
      <Text size="sm">This deletes <b>{name}</b>{consequences ? ` and ${consequences}` : ''}. It can’t be undone.</Text>
      {typeToConfirm && <TextInput label={<>Type <b>{name}</b> to confirm</>} value={typed} onChange={(e) => setTyped(e.currentTarget.value)} autoComplete="off" data-autofocus />}
      <Group justify="flex-end" gap="xs" mt="xs">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="danger" disabled={typeToConfirm && typed !== name} onClick={onConfirm}>Delete</Button>
      </Group>
    </Stack>
  );
}

/* ================================================================================ SetupChecklist */
export type SetupItem = { id: string; label: string; description?: string; done: boolean; actionLabel?: string; onAction?: () => void };
/** First-run checklist: what to set up, progress, the next step highlighted. Dismissible once the user doesn't need it. */
export function SetupChecklist({ title = 'Get started', items, onDismiss }: { title?: string; items: SetupItem[]; onDismiss?: () => void }) {
  const id = useId();
  const done = items.filter((i) => i.done).length;
  const nextId = items.find((i) => !i.done)?.id;
  return (
    <section className="fb-setup" aria-labelledby={id}>
      <Group justify="space-between" wrap="nowrap">
        <div>
          <Title id={id} order={2} size="h5">{title}</Title>
          <Text size="xs" c="dimmed">{done === items.length ? 'All done. You can close this list.' : `${done} of ${items.length} done`}</Text>
        </div>
        {onDismiss && <Tooltip label="Hide this list"><ActionIcon variant="subtle" aria-label="Hide the setup list" onClick={onDismiss}>{I(IconX)}</ActionIcon></Tooltip>}
      </Group>
      <Progress value={(done / items.length) * 100} size="sm" my="sm" aria-label={`Setup: ${done} of ${items.length} done`} />
      <ol className="fb-setup-list">
        {items.map((it) => (
          <li key={it.id} data-done={it.done || undefined} data-next={it.id === nextId || undefined}>
            {it.done ? I(IconCircleCheck, 18, 'var(--fb-ok)') : I(IconCircleDashed, 18, 'var(--fb-dimmed)')}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text size="sm" fw={it.id === nextId ? 600 : 500} td={it.done ? 'line-through' : undefined} c={it.done ? 'dimmed' : undefined}>
                {it.label}<span className="fb-sr-only">{it.done ? ', done' : ', to do'}</span>
              </Text>
              {it.description && !it.done && <Text size="xs" c="dimmed">{it.description}</Text>}
            </div>
            {!it.done && it.onAction && <Button size="compact-sm" variant={it.id === nextId ? 'filled' : 'default'} onClick={it.onAction}>{it.actionLabel ?? 'Start'}</Button>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ================================================================================ demos */
type Svc = { id: string; name: string; owner: string; env: string; archived?: boolean };
const SVCS: Svc[] = [
  { id: 's1', name: 'billing-service', owner: 'Payments', env: 'production' },
  { id: 's2', name: 'invoice-renderer', owner: 'Payments', env: 'production' },
  { id: 's3', name: 'auth-gateway', owner: 'Platform', env: 'production' },
  { id: 's4', name: 'search-indexer', owner: 'Platform', env: 'staging' },
  { id: 's5', name: 'wiki-api', owner: 'Knowledge', env: 'staging' },
];

function BulkActionsDemo() {
  const [rows, setRows] = useState(SVCS);
  const [sel, setSel] = useState<string[]>(['s1', 's3']);
  const [all, setAll] = useState(false);
  const total = 128;
  const allOnPage = sel.length === rows.length;
  const archive = () => {
    const removed = rows.filter((r) => sel.includes(r.id));
    setRows((r) => r.filter((x) => !sel.includes(x.id))); setSel([]); setAll(false);
    undoable({ title: 'Archived', message: `${removed.length} services archived.`, undo: () => setRows((r) => [...r, ...removed]) });
  };
  return (
    <Stack gap="xs" maw={720}>
      <BulkActionBar count={sel.length} total={total} allSelected={all} onSelectAll={() => setAll(true)} onClear={() => { setSel([]); setAll(false); }} label="services">
        <Button size="compact-sm" leftSection={I(IconDownload, 14)}>Export</Button>
        <Button size="compact-sm" leftSection={I(IconArchive, 14)} onClick={archive}>Archive</Button>
        <Button size="compact-sm" variant="danger-outline" leftSection={I(IconTrash, 14)}
          onClick={() => confirmDelete({ name: all ? `${total} services` : `${sel.length} services`, kind: 'selection', consequences: 'their deployment history', onConfirm: () => { setRows((r) => r.filter((x) => !sel.includes(x.id))); setSel([]); } })}>Delete</Button>
      </BulkActionBar>
      <Table withTableBorder highlightOnHover aria-label="Services">
        <Table.Thead><Table.Tr>
          <Table.Th w={40}><Checkbox aria-label="Select all on this page" checked={allOnPage} indeterminate={sel.length > 0 && !allOnPage} onChange={() => { setSel(allOnPage ? [] : rows.map((r) => r.id)); setAll(false); }} /></Table.Th>
          <Table.Th>Service</Table.Th><Table.Th>Owner</Table.Th><Table.Th>Environment</Table.Th>
        </Table.Tr></Table.Thead>
        <Table.Tbody>{rows.map((r) => (
          <Table.Tr key={r.id} data-selected={sel.includes(r.id) || undefined}>
            <Table.Td><Checkbox aria-label={`Select ${r.name}`} checked={sel.includes(r.id)} onChange={() => { setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id])); setAll(false); }} /></Table.Td>
            <Table.Td ff="monospace">{r.name}</Table.Td><Table.Td>{r.owner}</Table.Td><Table.Td>{r.env}</Table.Td>
          </Table.Tr>
        ))}</Table.Tbody>
      </Table>
      <Text size="xs" c="dimmed">Page 1 of 26 · {total} services</Text>
    </Stack>
  );
}

type F = { owner: string | null; env: string | null };
function SavedViewsDemo() {
  const [views, setViews] = useState<SavedView<F>[]>([
    { id: 'all', name: 'All services', filters: { owner: null, env: null }, isDefault: true, shared: true },
    { id: 'mine', name: 'Payments', filters: { owner: 'Payments', env: null } },
    { id: 'prod', name: 'Production', filters: { owner: null, env: 'production' } },
  ]);
  const [active, setActive] = useState('mine');
  const [f, setF] = useState<F>({ owner: 'Payments', env: 'production' });
  const view = views.find((v) => v.id === active)!;
  const modified = JSON.stringify(view.filters) !== JSON.stringify(f);
  return (
    <Stack gap="sm" maw={720}>
      <SavedViews views={views} activeId={active} modified={modified}
        onSelect={(id) => { setActive(id); setF(views.find((v) => v.id === id)!.filters); }}
        onSave={() => setViews((vs) => vs.map((v) => (v.id === active ? { ...v, filters: f } : v)))}
        onSaveAs={(name) => { const id = `v${Date.now()}`; setViews((vs) => [...vs, { id, name, filters: f }]); setActive(id); }}
        onRename={(id, name) => setViews((vs) => vs.map((v) => (v.id === id ? { ...v, name } : v)))}
        onDelete={(id) => { setViews((vs) => vs.filter((v) => v.id !== id)); setActive('all'); setF(views[0].filters); }}
        onSetDefault={(id) => setViews((vs) => vs.map((v) => ({ ...v, isDefault: v.id === id })))} />
      <Group gap="sm">
        <Select size="sm" w={180} aria-label="Owner" placeholder="Any owner" clearable data={['Payments', 'Platform', 'Knowledge']} value={f.owner} onChange={(owner) => setF((x) => ({ ...x, owner }))} />
        <Select size="sm" w={180} aria-label="Environment" placeholder="Any environment" clearable data={['production', 'staging']} value={f.env} onChange={(env) => setF((x) => ({ ...x, env }))} />
      </Group>
      <Text size="sm" c="dimmed">{SVCS.filter((s) => (!f.owner || s.owner === f.owner) && (!f.env || s.env === f.env)).length} services match.</Text>
    </Stack>
  );
}

const FIELDS: ImportField[] = [{ key: 'name', label: 'Name', required: true }, { key: 'email', label: 'Email', required: true }, { key: 'team', label: 'Team' }];
function ImportExportDemo() {
  const [file, setFile] = useState<string | undefined>('people.csv');
  const [importing, setImporting] = useState<number | undefined>();
  const [result, setResult] = useState<{ imported: number; skipped: number } | undefined>();
  const cols = file ? ['Full name', 'E-mail', 'Team', 'Start date'] : [];
  const errors: ImportRowError[] = [{ row: 14, field: 'Email', message: '“anna.meier@” is not an email address' }, { row: 31, field: 'Name', message: 'Empty' }];
  return (
    <Stack gap="md" maw={720}>
      <Group justify="space-between"><Title order={3} size="h5">Import people</Title><ExportButton onExport={() => notifications.show({ message: 'Export started. You will get a notification when the file is ready.' })} selectedCount={0} filteredCount={42} totalCount={318} /></Group>
      <ImportWizard fields={FIELDS} columns={cols} fileName={file} rowCount={120} errors={errors} onFile={(f) => setFile(f?.name)} importing={importing} result={result}
        onImport={() => { setImporting(0.4); window.setTimeout(() => { setImporting(undefined); setResult({ imported: 118, skipped: 2 }); }, 600); }}
        onDone={() => { setResult(undefined); setFile(undefined); }} />
    </Stack>
  );
}

function MultiStepDemo() {
  const [name, setName] = useState('');
  const [env, setEnv] = useState<string | null>(null);
  const [owner, setOwner] = useState('Payments');
  const [done, setDone] = useState(false);
  if (done) return <Alert color="fbOk" icon={I(IconCircleCheck)} title="Service created" maw={640}>{name} is being set up in {env}.</Alert>;
  return (
    <Box maw={640}>
      <MultiStepForm draftSavedAt="14:02" submitLabel="Create service" onSubmit={() => setDone(true)} steps={[
        { label: 'Basics', description: 'Name and owner', validate: () => (!/^[a-z][a-z0-9-]{2,}$/.test(name) ? 'Enter a name of at least 3 characters: lower-case letters, digits and dashes.' : null),
          content: <Stack gap="sm"><TextInput label="Service name" description="Lower-case letters, digits and dashes" value={name} onChange={(e) => setName(e.currentTarget.value)} withAsterisk /><TextInput label="Owner team" value={owner} onChange={(e) => setOwner(e.currentTarget.value)} /></Stack> },
        { label: 'Environment', description: 'Where it runs', validate: () => (!env ? 'Choose an environment.' : null),
          content: <Radio.Group label="Environment" withAsterisk value={env ?? ''} onChange={setEnv}><Stack gap={8} mt={6}><Radio value="staging" label="Staging" /><Radio value="production" label="Production (needs approval)" /></Stack></Radio.Group> },
        { label: 'Review', description: 'Check and create',
          content: <dl className="fb-review"><dt>Name</dt><dd>{name}</dd><dt>Owner</dt><dd>{owner}</dd><dt>Environment</dt><dd>{env}</dd></dl> },
      ]} />
    </Box>
  );
}

function AutosaveDemo() {
  const [text, setText] = useState('Handles invoices and payment reminders for all customers.');
  const [fail, setFail] = useState(false);
  const { state, savedAt, retry } = useAutosave(text, async () => { await new Promise((r) => window.setTimeout(r, 300)); if (fail) throw new Error('offline'); }, 600);
  return (
    <Stack gap="sm" maw={560}>
      <Group justify="space-between"><Text size="sm" fw={600}>Service description</Text><SaveStatus state={state} savedAt={savedAt} onRetry={retry} /></Group>
      <Textarea aria-label="Service description" autosize minRows={3} value={text} onChange={(e) => setText(e.currentTarget.value)} />
      <Checkbox size="sm" label="Simulate a failing connection" checked={fail} onChange={(e) => setFail(e.currentTarget.checked)} />
    </Stack>
  );
}

function InlineEditDemo() {
  const [name, setName] = useState('billing-service');
  const [desc, setDesc] = useState('Handles invoices and payment reminders.');
  const [owner, setOwner] = useState('Payments');
  return (
    <dl className="fb-review" style={{ maxWidth: 560 }}>
      <dt>Name</dt><dd><InlineEdit label="Name" value={name} onSave={setName} validate={(v) => (/^[a-z][a-z0-9-]{2,}$/.test(v) ? null : 'Lower-case letters, digits and dashes; at least 3 characters.')} /></dd>
      <dt>Description</dt><dd><InlineEdit label="Description" value={desc} onSave={setDesc} multiline /></dd>
      <dt>Owner</dt><dd><InlineEdit label="Owner" value={owner} onSave={async (v) => { if (v === 'Nobody') throw new Error('Team “Nobody” does not exist.'); setOwner(v); }} /></dd>
    </dl>
  );
}

function JobRunDemo() {
  const [state, setState] = useState<'idle' | 'running' | 'partial' | 'done'>('partial');
  const failed: FailedItem[] = [{ id: '1', label: 'auth-gateway', error: 'Health check timed out after 60 s' }, { id: '2', label: 'search-indexer', error: 'Image not found: search-indexer:4.2.0' }];
  return (
    <Stack gap="sm" maw={600}>
      <Group justify="space-between"><Text size="sm" fw={600}>Restart services in staging</Text>
        <Button variant="filled" size="compact-sm" disabled={state === 'running'} onClick={() => { setState('running'); window.setTimeout(() => setState('partial'), 900); }}>Run again</Button></Group>
      {state === 'running' && <TaskProgress title="Restarting 10 services" state="running" progress={0.4} activity="Restarting wiki-api (4 of 10)" startedAt={Date.now()} onCancel={() => modals.openConfirmModal({ title: 'Cancel the restart?', children: <Text size="sm">Services already restarted stay restarted. The rest keep their current version.</Text>, labels: { confirm: 'Cancel restart', cancel: 'Keep running' }, onConfirm: () => setState('idle') })} />}
      {state === 'partial' && <PartialFailure total={10} failed={failed} action="restarted" onRetryFailed={() => { setState('running'); window.setTimeout(() => setState('done'), 900); }} />}
      {state === 'done' && <Alert color="fbOk" icon={I(IconCircleCheck)} title="10 of 10 restarted" />}
    </Stack>
  );
}

function ReadOnlyDemo() {
  const [req, setReq] = useState(false);
  return (
    <Stack gap="sm" maw={560}>
      <ReadOnlyBanner reason="Platform team manages this service. You can view everything and copy values." requested={req} onRequestEdit={() => setReq(true)} />
      <TextInput label="Service name" value="auth-gateway" readOnly />
      <TextInput label="Health check URL" value="https://auth.flybyte.io/healthz" readOnly />
      <Textarea label="Description" value="Single sign-on and token exchange for all internal apps." readOnly autosize />
    </Stack>
  );
}

function StaleDataDemo() {
  const now = Date.now();
  const [conn, setConn] = useState<'reconnecting' | 'offline' | 'restored' | 'connected'>('reconnecting');
  return (
    <Stack gap="md" maw={640}>
      <ReconnectBanner state={conn} retryIn={conn === 'reconnecting' ? 8 : undefined} onRetryNow={() => setConn('restored')} />
      <Group justify="space-between"><Text size="sm" fw={600}>Deployments</Text><StaleIndicator updatedAt={now - 14 * 60_000} now={now} onRefresh={() => {}} /></Group>
      <Group justify="space-between"><Text size="sm" fw={600}>Alerts</Text><StaleIndicator updatedAt={now - 20_000} now={now} onRefresh={() => {}} /></Group>
      <Group gap="xs"><Text size="xs" c="dimmed">Try:</Text>
        {(['reconnecting', 'offline', 'restored'] as const).map((s) => <Button key={s} size="compact-sm" variant="subtle" onClick={() => setConn(s)}>{s}</Button>)}</Group>
    </Stack>
  );
}

function ResourceCrudDemo() {
  const [rows, setRows] = useState(SVCS.slice(0, 4));
  const [editing, setEditing] = useState<Svc | 'new' | null>(null);
  const [form, setForm] = useState({ name: '', owner: '' });
  const [err, setErr] = useState<string | null>(null);
  const open = (r: Svc | 'new') => { setEditing(r); setErr(null); setForm(r === 'new' ? { name: '', owner: '' } : { name: r.name, owner: r.owner }); };
  const save = () => {
    if (!/^[a-z][a-z0-9-]{2,}$/.test(form.name)) { setErr('Lower-case letters, digits and dashes; at least 3 characters.'); return; }
    if (rows.some((r) => r.name === form.name && (editing === 'new' || r.id !== editing?.id))) { setErr(`A service named ${form.name} already exists.`); return; }
    if (editing === 'new') setRows((r) => [...r, { id: `n${Date.now()}`, name: form.name, owner: form.owner || 'Unassigned', env: 'staging' }]);
    else if (editing) setRows((r) => r.map((x) => (x.id === editing.id ? { ...x, ...form } : x)));
    notifications.show({ message: editing === 'new' ? `${form.name} created.` : `${form.name} saved.`, color: 'fbOk' });
    setEditing(null);
  };
  return (
    <Stack gap="xs" maw={720}>
      <Group justify="space-between"><Title order={3} size="h5">Services</Title><Button variant="filled" leftSection={I(IconPlus, 14)} onClick={() => open('new')}>New service</Button></Group>
      <Table withTableBorder aria-label="Services">
        <Table.Thead><Table.Tr><Table.Th>Service</Table.Th><Table.Th>Owner</Table.Th><Table.Th w={50}><span className="fb-sr-only">Actions</span></Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{rows.map((r) => (
          <Table.Tr key={r.id}>
            <Table.Td><Anchor component="button" ff="monospace" size="sm" onClick={() => open(r)}>{r.name}</Anchor></Table.Td><Table.Td>{r.owner}</Table.Td>
            <Table.Td>
              <Menu position="bottom-end" withinPortal={false}>
                <Menu.Target><ActionIcon variant="subtle" aria-label={`Actions for ${r.name}`}>{I(IconDots)}</ActionIcon></Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item leftSection={I(IconEdit, 14)} onClick={() => open(r)}>Edit</Menu.Item>
                  <Menu.Item leftSection={I(IconCopy, 14)} onClick={() => { setForm({ name: `${r.name}-copy`, owner: r.owner }); setEditing('new'); setErr(null); }}>Duplicate</Menu.Item>
                  <Menu.Item leftSection={I(IconArchive, 14)} onClick={() => { setRows((x) => x.filter((y) => y.id !== r.id)); undoable({ title: 'Archived', message: `${r.name} archived.`, undo: () => setRows((x) => [...x, r]) }); }}>Archive</Menu.Item>
                  <Menu.Divider />
                  <Menu.Item color="fbErr" leftSection={I(IconTrash, 14)} onClick={() => confirmDelete({ name: r.name, kind: 'service', consequences: 'its deployment history and logs', typeToConfirm: true, onConfirm: () => setRows((x) => x.filter((y) => y.id !== r.id)) })}>Delete…</Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Table.Td>
          </Table.Tr>
        ))}</Table.Tbody>
      </Table>
      <Drawer opened={editing !== null} onClose={() => setEditing(null)} position="right" title={editing === 'new' ? 'New service' : `Edit ${editing ? editing.name : ''}`}>
        <Stack gap="sm" component="form" onSubmit={(e: React.FormEvent) => { e.preventDefault(); save(); }}>
          <TextInput label="Service name" withAsterisk value={form.name} error={err} onChange={(e) => { const name = e.currentTarget.value; setForm((f) => ({ ...f, name })); setErr(null); }} data-autofocus />
          <TextInput label="Owner team" value={form.owner} onChange={(e) => { const owner = e.currentTarget.value; setForm((f) => ({ ...f, owner })); }} />
          <Group justify="flex-end" gap="xs" mt="sm"><Button onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" variant="filled">{editing === 'new' ? 'Create' : 'Save'}</Button></Group>
        </Stack>
      </Drawer>
    </Stack>
  );
}

function OnboardingDemo() {
  const [items, setItems] = useState<SetupItem[]>([
    { id: 'ws', label: 'Create a workspace', done: true },
    { id: 'repo', label: 'Connect a repository', description: 'GitHub or GitLab, read access is enough.', done: true },
    { id: 'agent', label: 'Set up your first agent', description: 'Choose what it may read and what needs approval.', done: false, actionLabel: 'Set up' },
    { id: 'team', label: 'Invite your team', description: 'They get access to this workspace.', done: false, actionLabel: 'Invite' },
    { id: 'notify', label: 'Choose notifications', done: false, actionLabel: 'Choose' },
  ]);
  const [hidden, setHidden] = useState(false);
  const finish = (id: string) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, done: true } : x)));
  if (hidden) return <Button variant="subtle" onClick={() => setHidden(false)}>Show the setup list</Button>;
  return <Box maw={560}><SetupChecklist items={items.map((i) => ({ ...i, onAction: () => finish(i.id) }))} onDismiss={() => setHidden(true)} /></Box>;
}

export const DEMOS_WF: Record<string, React.ComponentType> = {
  BulkActions: BulkActionsDemo, SavedViews: SavedViewsDemo, ImportExport: ImportExportDemo, MultiStepForm: MultiStepDemo, Autosave: AutosaveDemo,
  InlineEdit: InlineEditDemo, JobRun: JobRunDemo, ReadOnly: ReadOnlyDemo, StaleData: StaleDataDemo, ResourceCrud: ResourceCrudDemo, Onboarding: OnboardingDemo,
};
