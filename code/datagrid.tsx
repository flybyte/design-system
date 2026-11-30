// Flybyte UI — DataGrid: a table "on steroids" built from Mantine components and TanStack Table v8 (headless).
// Features: row numbers, selection, pagination or infinite loading, rich cells, sorting, column pinning,
// a filter row with per-column value filters (filter type + value), column visibility and reordering,
// expandable rows (aligned tree rows or a free detail panel), row actions, inline editing
// (always-on inputs or double-click to edit), column resizing (drag the header edge, Arrow keys, double-click resets).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon, Badge, Button, Checkbox, CloseButton, Group, Menu, NumberInput, Pagination, Popover,
  Select, Skeleton, Stack, Table, Text, TextInput, Tooltip, UnstyledButton,
} from '@mantine/core';
import {
  IconArrowBarToLeft, IconArrowBarToRight, IconArrowsSort, IconChevronRight, IconColumns3, IconDots, IconFilter,
  IconFilterFilled, IconGripVertical, IconSearch, IconSortAscending, IconSortDescending,
} from '@tabler/icons-react';
import {
  type Column, type ColumnDef, type ColumnFiltersState, type ColumnPinningState, type ExpandedState, type FilterFn,
  type Row, type RowSelectionState, type SortingState, type VisibilityState,
  flexRender, getCoreRowModel, getExpandedRowModel, getFilteredRowModel, getPaginationRowModel,
  getSortedRowModel, useReactTable,
} from '@tanstack/react-table';

/* ------------------------------------------------------------------ column meta */
/** Value filter per column: free text, numbers, or a list of options. */
export type GridFilter = { type: 'text' } | { type: 'number'; prefix?: string } | { type: 'select'; options: string[] };
export type GridEdit =
  | { mode: 'always' | 'dblclick'; type: 'text' }
  | { mode: 'always' | 'dblclick'; type: 'number'; min?: number; max?: number; prefix?: string; decimalScale?: number }
  | { mode: 'always' | 'dblclick'; type: 'select'; options: string[] };

declare module '@tanstack/react-table' {
  // (kept for API symmetry)
  interface ColumnMeta<TData, TValue> {
    label?: string;
    align?: 'left' | 'right' | 'center';
    filter?: GridFilter;
    edit?: GridEdit;
    /** Column can't be hidden, moved or pinned (e.g. the primary name column). */
    locked?: boolean;
  }
}

/* ------------------------------------------------------------------ filter model */
export type TextOp = 'contains' | 'notContains' | 'equals' | 'startsWith' | 'endsWith';
export type NumberOp = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'between';
export type FilterValue =
  | { kind: 'text'; op: TextOp; value: string }
  | { kind: 'number'; op: NumberOp; value: number | ''; to?: number | '' }
  | { kind: 'select'; values: string[] };

const TEXT_OPS: { value: TextOp; label: string }[] = [
  { value: 'contains', label: 'Contains' }, { value: 'notContains', label: 'Not contains' }, { value: 'equals', label: 'Equals' },
  { value: 'startsWith', label: 'Starts with' }, { value: 'endsWith', label: 'Ends with' },
];
const NUMBER_OPS: { value: NumberOp; label: string }[] = [
  { value: 'eq', label: 'Equals' }, { value: 'neq', label: 'Not equals' }, { value: 'gt', label: 'Greater than' }, { value: 'gte', label: 'Greater or equal' },
  { value: 'lt', label: 'Less than' }, { value: 'lte', label: 'Less or equal' }, { value: 'between', label: 'Between' },
];
const OP_SHORT: Record<string, string> = { contains: 'contains', notContains: 'not contains', equals: '=', startsWith: 'starts with', endsWith: 'ends with', eq: '=', neq: '≠', gt: '>', gte: '≥', lt: '<', lte: '≤', between: 'between' };

const gridFilter: FilterFn<any> = (row, id, f: FilterValue) => {
  if (!f) return true;
  const raw = row.getValue(id);
  if (f.kind === 'select') return !f.values.length || f.values.includes(String(raw));
  if (f.kind === 'text') {
    const v = String(raw ?? '').toLowerCase(), q = f.value.toLowerCase();
    if (!q) return true;
    return f.op === 'contains' ? v.includes(q) : f.op === 'notContains' ? !v.includes(q) : f.op === 'equals' ? v === q : f.op === 'startsWith' ? v.startsWith(q) : v.endsWith(q);
  }
  const v = Number(raw), a = f.value;
  if (a === '') return true;
  switch (f.op) {
    case 'eq': return v === a; case 'neq': return v !== a; case 'gt': return v > a; case 'gte': return v >= a;
    case 'lt': return v < a; case 'lte': return v <= a; case 'between': return v >= a && (f.to === '' || f.to == null || v <= f.to);
  }
};
const isActive = (f?: FilterValue) => !!f && (f.kind === 'select' ? f.values.length > 0 : f.kind === 'text' ? f.value !== '' : f.value !== '');
const describe = (f: FilterValue, prefix = '') => f.kind === 'select' ? f.values.join(', ')
  : f.kind === 'text' ? `${OP_SHORT[f.op]} “${f.value}”`
  : f.op === 'between' ? `${prefix}${f.value} – ${prefix}${f.to === '' || f.to == null ? '…' : f.to}` : `${OP_SHORT[f.op]} ${prefix}${f.value}`;

/* ------------------------------------------------------------------ props */
export interface DataGridProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  getRowId?: (row: T, index: number) => string;
  /** First column with 1, 2, 3 … (continues across pages). */
  rowNumbers?: boolean;
  /** Checkbox column with select-all (indeterminate when some rows are selected). */
  selectable?: boolean;
  /** 'pagination' (page size + pager), 'infinite' (load more on scroll) or 'none'. */
  mode?: 'pagination' | 'infinite' | 'none';
  pageSize?: number;
  /** Infinite mode: total rows on the server, whether more can load, and the loader. */
  total?: number;
  hasMore?: boolean;
  loading?: boolean;
  onLoadMore?: () => void;
  /** Aligned tree: child rows rendered in the same columns. */
  getSubRows?: (row: T) => T[] | undefined;
  /** Free detail view under an expanded row (form, chart, anything); spans all columns. */
  renderDetail?: (row: Row<T>) => React.ReactNode;
  rowActions?: (row: Row<T>) => React.ReactNode;
  actionsWidth?: number;
  onCellEdit?: (rowId: string, columnId: string, value: unknown) => void;
  /** Extra toolbar content (bulk actions etc.). Receives the selected rows. */
  toolbar?: (selected: Row<T>[]) => React.ReactNode;
  /** Show the filter row under the header (default true). */
  filterRow?: boolean;
  initialPinning?: ColumnPinningState;
  searchable?: boolean;
  maxHeight?: number;
  emptyText?: string;
}

/* ------------------------------------------------------------------ header pieces */
function HeaderCell<T>({ column, children }: { column: Column<T, unknown>; children: React.ReactNode }) {
  const s = column.getIsSorted(); const pin = column.getIsPinned(); const meta = column.columnDef.meta;
  const label = meta?.label ?? column.id;
  const sortIcon = s === 'asc' ? IconSortAscending : s === 'desc' ? IconSortDescending : IconArrowsSort;
  return (
    <Group gap={4} wrap="nowrap" className="fb-grid-head" data-align={meta?.align} justify={meta?.align === 'right' ? 'flex-end' : 'space-between'}>
      {column.getCanSort()
        ? <UnstyledButton className="fb-grid-sort" data-sorted={s || undefined} onClick={column.getToggleSortingHandler()} aria-label={`Sort by ${label}`}>
            <span className="fb-grid-head-label">{children}</span>{React.createElement(sortIcon, { size: 13, stroke: 2 })}
          </UnstyledButton>
        : <span className="fb-grid-head-label">{children}</span>}
      {column.getCanPin() && !meta?.locked && (
        <Group gap={2} wrap="nowrap" className="fb-grid-pins" data-pinned={pin || undefined}>
          <Tooltip label={pin === 'left' ? 'Unpin' : 'Pin to the left'}><ActionIcon variant="subtle" size={18} data-active={pin === 'left' || undefined} aria-pressed={pin === 'left'} aria-label={`Pin ${label} left`} onClick={() => column.pin(pin === 'left' ? false : 'left')}><IconArrowBarToLeft size={12} /></ActionIcon></Tooltip>
          <Tooltip label={pin === 'right' ? 'Unpin' : 'Pin to the right'}><ActionIcon variant="subtle" size={18} data-active={pin === 'right' || undefined} aria-pressed={pin === 'right'} aria-label={`Pin ${label} right`} onClick={() => column.pin(pin === 'right' ? false : 'right')}><IconArrowBarToRight size={12} /></ActionIcon></Tooltip>
        </Group>
      )}
    </Group>
  );
}

/** Filter row cell: quick input (applies the default type while typing) + filter icon that opens the advanced panel. */
function FilterCell<T>({ column }: { column: Column<T, unknown> }) {
  const f = column.columnDef.meta?.filter!; const label = column.columnDef.meta?.label ?? column.id;
  const value = column.getFilterValue() as FilterValue | undefined; const active = isActive(value);
  const [open, setOpen] = useState(false);
  const blank = (): FilterValue => f.type === 'text' ? { kind: 'text', op: 'contains', value: '' } : f.type === 'number' ? { kind: 'number', op: 'eq', value: '' } : { kind: 'select', values: [] };
  const [draft, setDraft] = useState<FilterValue>(value ?? blank());
  useEffect(() => { if (open) setDraft(value ?? blank()); }, [open]); // only when the popover opens
  const apply = () => { column.setFilterValue(isActive(draft) ? draft : undefined); setOpen(false); };
  const clear = () => { column.setFilterValue(undefined); setDraft(blank()); setOpen(false); };
  const prefix = f.type === 'number' && f.prefix ? `${f.prefix} ` : '';
  // quick input: text → current op (default contains); number → current op (default equals); select → opens the panel
  const quick = value?.kind === 'text' ? value.value : value?.kind === 'number' ? (value.op === 'eq' ? String(value.value) : describe(value, prefix)) : value?.kind === 'select' ? value.values.join(', ') : '';
  const quickEditable = f.type === 'text' || (f.type === 'number' && (!value || (value.kind === 'number' && value.op === 'eq')));
  const onQuick = (s: string) => {
    if (f.type === 'text') column.setFilterValue(s ? { kind: 'text', op: value?.kind === 'text' ? value.op : 'contains', value: s } : undefined);
    if (f.type === 'number') { const n = s.replace(/[^\d.-]/g, ''); column.setFilterValue(n === '' ? undefined : { kind: 'number', op: 'eq', value: Number(n) }); }
  };
  return (
    <Popover opened={open} onChange={setOpen} position="bottom-end" width={260} shadow="lg" trapFocus>
      {/* The popover belongs to the options button (a text field may not carry aria-expanded). */}
      <TextInput size="xs" className="fb-grid-filterinput" data-active={active || undefined} placeholder="Filter…" aria-label={`Filter ${label}`}
        value={quick} readOnly={!quickEditable} onChange={(e) => onQuick(e.currentTarget.value)} onClick={() => { if (!quickEditable) setOpen(true); }}
        rightSectionPointerEvents="all"
        rightSection={<Popover.Target><ActionIcon variant="subtle" size={24} aria-label={`Filter options for ${label}`} data-active={active || undefined} onClick={() => setOpen((o) => !o)}>{active ? <IconFilterFilled size={12} /> : <IconFilter size={12} />}</ActionIcon></Popover.Target>} />
      <Popover.Dropdown>
        <Stack gap="sm">
          {draft.kind !== 'select' && (
            <Select label="Filter type" size="sm" allowDeselect={false} comboboxProps={{ withinPortal: false }}
              data={draft.kind === 'text' ? TEXT_OPS : NUMBER_OPS} value={draft.op}
              onChange={(op) => setDraft((d) => ({ ...d, op } as FilterValue))} />
          )}
          {draft.kind === 'text' && <TextInput label="Value" placeholder="Enter text…" value={draft.value} data-autofocus onChange={(e) => { const v = e.currentTarget.value; setDraft((d) => ({ ...d, value: v } as FilterValue)); }} onKeyDown={(e) => e.key === 'Enter' && apply()} />}
          {draft.kind === 'number' && (draft.op === 'between'
            ? <Group gap={6} grow><NumberInput label="From" prefix={prefix} value={draft.value} data-autofocus onChange={(v) => setDraft((d) => ({ ...d, value: v === '' ? '' : Number(v) } as FilterValue))} />
                <NumberInput label="To" prefix={prefix} value={draft.to ?? ''} onChange={(v) => setDraft((d) => ({ ...d, to: v === '' ? '' : Number(v) } as FilterValue))} /></Group>
            : <NumberInput label="Value" placeholder="Enter a number…" prefix={prefix} value={draft.value} data-autofocus onChange={(v) => setDraft((d) => ({ ...d, value: v === '' ? '' : Number(v) } as FilterValue))} onKeyDown={(e) => e.key === 'Enter' && apply()} />)}
          {draft.kind === 'select' && f.type === 'select' && (() => {
            const vals = draft.values; const all = vals.length === f.options.length; const some = vals.length > 0 && !all;
            return (
              <Stack gap={6} role="group" aria-label="Show only">
                <Text size="sm" fw={500}>Show only</Text>
                <Checkbox size="xs" label="All values" checked={all} indeterminate={some} data-autofocus onChange={() => setDraft({ kind: 'select', values: all ? [] : [...f.options] })} />
                {/* 22px = checkbox (16) + label gap (6): options line up with the label above */}
                {/* eslint-disable-next-line flybyte/spacing-scale */}
                <Stack gap={6} pl={22} mah={200} style={{ overflowY: 'auto' }}>
                  {f.options.map((o) => <Checkbox key={o} size="xs" label={o} checked={vals.includes(o)} onChange={(e) => { const on = e.currentTarget.checked; setDraft({ kind: 'select', values: on ? [...vals, o] : vals.filter((x) => x !== o) }); }} />)}
                </Stack>
              </Stack>
            );
          })()}
          <Group justify="flex-end" gap="xs"><Button onClick={clear}>Clear</Button><Button variant="filled" onClick={apply}>Apply</Button></Group>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

/** Column chooser: show/hide with checkboxes, reorder by dragging the grip (or Alt+↑/↓ on a focused row). */
function ColumnsMenu<T>({ table }: { table: ReturnType<typeof useReactTable<T>> }) {
  const [drag, setDrag] = useState<string | null>(null);
  const cols = table.getAllLeafColumns().filter((c) => c.columnDef.meta?.label);
  const order = table.getState().columnOrder.length ? table.getState().columnOrder : table.getAllLeafColumns().map((c) => c.id);
  const move = (id: string, to: number) => { const o = order.filter((x) => x !== id); o.splice(to, 0, id); table.setColumnOrder(o); };
  const sorted = [...cols].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return (
    <Popover position="bottom-end" width={250} shadow="lg">
      <Popover.Target><Button leftSection={<IconColumns3 size={14} />}>Columns</Button></Popover.Target>
      <Popover.Dropdown p={6}>
        <Text size="xs" fw={600} c="dimmed" tt="uppercase" px={6} py={4}>Show and order columns</Text>
        {sorted.map((c) => {
          const locked = !!c.columnDef.meta?.locked;
          return (
            <Group key={c.id} gap={4} wrap="nowrap" className="fb-grid-colrow" data-dragging={drag === c.id || undefined}
              draggable={!locked} onDragStart={() => setDrag(c.id)} onDragEnd={() => setDrag(null)}
              onDragOver={(e) => { e.preventDefault(); if (drag && drag !== c.id && !locked) move(drag, order.indexOf(c.id)); }}>
              <IconGripVertical size={14} className="fb-grid-grip" data-disabled={locked || undefined} aria-hidden />
              <Checkbox size="xs" label={c.columnDef.meta?.label} checked={c.getIsVisible()} disabled={locked} onChange={c.getToggleVisibilityHandler()} style={{ flex: 1 }} />
              {/* Every drag has a click alternative (WCAG 2.5.7): order and width from the column's menu. */}
              {!locked && (
                <Menu position="right-start" withinPortal={false} width={170}>
                  <Menu.Target><ActionIcon variant="subtle" size={24} aria-label={`${c.columnDef.meta?.label} column options`}><IconDots size={14} /></ActionIcon></Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item disabled={order.indexOf(c.id) <= 0} onClick={() => move(c.id, Math.max(0, order.indexOf(c.id) - 1))}>Move up</Menu.Item>
                    <Menu.Item disabled={order.indexOf(c.id) >= order.length - 1} onClick={() => move(c.id, order.indexOf(c.id) + 1)}>Move down</Menu.Item>
                    {c.getCanResize() && (<>
                      <Menu.Divider />
                      <Menu.Item onClick={() => table.setColumnSizing((x) => ({ ...x, [c.id]: c.getSize() + 40 }))}>Wider</Menu.Item>
                      <Menu.Item onClick={() => table.setColumnSizing((x) => ({ ...x, [c.id]: Math.max(c.columnDef.minSize ?? 60, c.getSize() - 40) }))}>Narrower</Menu.Item>
                      <Menu.Item onClick={() => c.resetSize()}>Reset width</Menu.Item>
                    </>)}
                  </Menu.Dropdown>
                </Menu>
              )}
            </Group>
          );
        })}
        <Group justify="flex-end" px={6} pt={6}><Button size="compact-xs" variant="subtle" onClick={() => { table.resetColumnOrder(); table.resetColumnVisibility(); table.resetColumnPinning(); }}>Reset</Button></Group>
      </Popover.Dropdown>
    </Popover>
  );
}

/* ------------------------------------------------------------------ editable cells */
function Editor<T>({ row, column, value, edit, onDone }: { row: Row<T>; column: Column<T, unknown>; value: any; edit: GridEdit; onDone: (v?: unknown) => void }) {
  const [draft, setDraft] = useState<any>(value);
  useEffect(() => setDraft(value), [value]);
  const temp = edit.mode === 'dblclick';
  const keys = (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); onDone(draft); } if (e.key === 'Escape') { e.preventDefault(); setDraft(value); onDone(undefined); } };
  const common = { size: 'xs' as const, 'aria-label': `${column.columnDef.meta?.label ?? column.id}, row ${row.index + 1}`, className: 'fb-grid-input', autoFocus: temp };
  if (edit.type === 'select') return <Select {...common} data={edit.options} value={draft} allowDeselect={false} defaultDropdownOpened={temp}
    onChange={(v) => onDone(v)} onKeyDown={keys} onDropdownClose={() => temp && onDone(undefined)} />;
  if (edit.type === 'number') return <NumberInput {...common} value={draft} min={edit.min} max={edit.max} prefix={edit.prefix ? `${edit.prefix} ` : undefined}
    decimalScale={edit.decimalScale} thousandSeparator="’" onChange={(v) => setDraft(v === '' ? 0 : Number(v))} onKeyDown={keys} onBlur={() => onDone(draft)} />;
  return <TextInput {...common} value={draft ?? ''} onChange={(e) => setDraft(e.currentTarget.value)} onKeyDown={keys} onBlur={() => onDone(draft)} />;
}

/** Edit-in-place cell. mode 'always' renders the input permanently; 'dblclick' shows the normal renderer until
 *  double-click / Enter / F2, then an input; Enter or blur saves, Escape cancels. */
function EditCell<T>({ row, column, value, edit, render, onCommit }: { row: Row<T>; column: Column<T, unknown>; value: any; edit: GridEdit; render: React.ReactNode; onCommit: (v: unknown) => void }) {
  const [editing, setEditing] = useState(false);
  const done = (v?: unknown) => { if (v !== undefined && v !== value) onCommit(v); setEditing(false); };
  if (edit.mode === 'always' || editing) return <Editor row={row} column={column} value={value} edit={edit} onDone={done} />;
  return (
    <div className="fb-grid-editable" tabIndex={0} title="Double-click to edit"
      aria-label={`${column.columnDef.meta?.label ?? column.id}: ${value}. Press Enter to edit`}
      onDoubleClick={() => setEditing(true)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setEditing(true); } }}>{render}</div>
  );
}

/* ------------------------------------------------------------------ the grid */
export function DataGrid<T>(props: DataGridProps<T>) {
  const {
    data, columns, getRowId, rowNumbers = false, selectable = false, mode = 'pagination', pageSize = 20, total, hasMore, loading, onLoadMore,
    getSubRows, renderDetail, rowActions, actionsWidth = 200, onCellEdit, toolbar, filterRow = true, initialPinning, searchable = true,
    maxHeight = 520, emptyText = 'No rows match the filters.',
  } = props;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [order, setOrder] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize });
  const util = ['_num', '_select', '_expand'];
  const [pinning, setPinning] = useState<ColumnPinningState>({ left: [...util, ...(initialPinning?.left ?? [])], right: [...(initialPinning?.right ?? []), '_actions'] });
  const detail = !!renderDetail && !getSubRows;

  const allColumns = useMemo<ColumnDef<T, any>[]>(() => {
    const u: ColumnDef<T, any>[] = [];
    if (rowNumbers) u.push({ id: '_num', size: 48, enableSorting: false, enableResizing: false, enableHiding: false, enablePinning: false, header: () => <span>#</span>, cell: () => null });
    if (selectable) u.push({
      id: '_select', size: 36, enableSorting: false, enableResizing: false, enableHiding: false, enablePinning: false,
      header: ({ table }) => <Checkbox size="xs" aria-label="Select all rows" checked={table.getIsAllRowsSelected()} indeterminate={table.getIsSomeRowsSelected()} onChange={table.getToggleAllRowsSelectedHandler()} />,
      cell: ({ row }) => <Checkbox size="xs" aria-label={`Select row ${row.index + 1}`} checked={row.getIsSelected()} indeterminate={row.getIsSomeSelected()} onChange={row.getToggleSelectedHandler()} />,
    });
    if (detail) u.push({
      id: '_expand', size: 36, enableSorting: false, enableResizing: false, enableHiding: false, enablePinning: false, header: () => null,
      cell: ({ row }) => <ActionIcon variant="subtle" size="sm" className="fb-grid-expander" data-open={row.getIsExpanded() || undefined} aria-label={row.getIsExpanded() ? 'Collapse details' : 'Expand details'} aria-expanded={row.getIsExpanded()} onClick={row.getToggleExpandedHandler()}><IconChevronRight size={14} /></ActionIcon>,
    });
    const main = columns.map((c) => ({ filterFn: c.meta?.filter ? gridFilter : undefined, enablePinning: !c.meta?.locked, minSize: 70, ...c }) as ColumnDef<T, any>);
    const actions: ColumnDef<T, any>[] = rowActions ? [{ id: '_actions', size: actionsWidth, enableSorting: false, enableResizing: false, enableHiding: false, enablePinning: false, header: () => <span>Actions</span>, cell: ({ row }) => <Group gap={4} justify="flex-end" wrap="nowrap">{rowActions(row)}</Group> }] : [];
    return [...u, ...main, ...actions];
  }, [columns, rowNumbers, selectable, detail, rowActions, actionsWidth]);

  const table = useReactTable<T>({
    data, columns: allColumns, getRowId,
    state: { sorting, columnFilters: filters, columnVisibility: visibility, columnOrder: order, columnPinning: pinning, expanded, rowSelection: selection, globalFilter: search, ...(mode === 'pagination' ? { pagination } : {}) },
    onSortingChange: setSorting, onColumnFiltersChange: (u) => { setFilters(u); setPagination((p) => ({ ...p, pageIndex: 0 })); },
    onColumnVisibilityChange: setVisibility, onColumnOrderChange: setOrder, onColumnPinningChange: setPinning, onExpandedChange: setExpanded,
    onRowSelectionChange: setSelection, onGlobalFilterChange: setSearch, onPaginationChange: setPagination,
    getSubRows, getRowCanExpand: getSubRows ? undefined : () => detail,
    enableColumnResizing: true, columnResizeMode: 'onChange',
    filterFromLeafRows: !!getSubRows, autoResetPageIndex: false, globalFilterFn: 'includesString',
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(), ...(mode === 'pagination' ? { getPaginationRowModel: getPaginationRowModel() } : {}),
  });

  // infinite loading: load the next batch when the sentinel row scrolls into view
  const scrollRef = useRef<HTMLDivElement>(null); const sentinel = useRef<HTMLTableRowElement>(null);
  useEffect(() => {
    if (mode !== 'infinite' || !sentinel.current || !scrollRef.current) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && hasMore && !loading) onLoadMore?.(); }, { root: scrollRef.current, rootMargin: '120px' });
    io.observe(sentinel.current); return () => io.disconnect();
  }, [mode, hasMore, loading, onLoadMore]);

  const rows = table.getRowModel().rows;
  const cols = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()];
  const filtered = table.getFilteredRowModel().rows.length;
  const selected = table.getSelectedRowModel().flatRows;
  const firstNumber = mode === 'pagination' ? pagination.pageIndex * pagination.pageSize : 0;
  const activeFilters = filters.filter((f) => isActive(f.value as FilterValue));
  const firstDataCol = cols.find((c) => !c.id.startsWith('_'))?.id;

  const pinStyle = (c: Column<T, unknown>): React.CSSProperties => {
    const p = c.getIsPinned();
    const base: React.CSSProperties = { width: c.getSize(), minWidth: c.getSize(), maxWidth: c.getSize(), textAlign: c.columnDef.meta?.align };
    if (p === 'left') return { ...base, position: 'sticky', left: c.getStart('left'), zIndex: 2 };
    if (p === 'right') return { ...base, position: 'sticky', right: c.getAfter('right'), zIndex: 2 };
    return base;
  };
  const pinAttrs = (c: Column<T, unknown>) => {
    const p = c.getIsPinned();
    return { 'data-pin': p || undefined, 'data-pin-edge': (p === 'left' && c.getIsLastColumn('left')) ? 'left' : (p === 'right' && c.getIsFirstColumn('right')) ? 'right' : undefined, 'data-util': c.id.startsWith('_') ? c.id.slice(1) : undefined };
  };
  let top = -1;

  return (
    <div className="fb-grid">
      <Group className="fb-grid-toolbar" gap="xs" wrap="nowrap">
        {searchable && <TextInput aria-label="Search all columns" placeholder="Search…" leftSection={<IconSearch size={14} />} w={220} value={search} onChange={(e) => setSearch(e.currentTarget.value)}
          rightSection={search ? <CloseButton size="sm" aria-label="Clear search" onClick={() => setSearch('')} /> : null} />}
        <Group gap={6} style={{ flex: 1, minWidth: 0 }}>
          {activeFilters.map((f) => {
            const col = table.getColumn(f.id); const meta = col?.columnDef.meta; const pre = meta?.filter?.type === 'number' && meta.filter.prefix ? `${meta.filter.prefix} ` : '';
            return <Badge key={f.id} variant="default" size="lg" tt="none" fw={500} className="fb-grid-chip" rightSection={<CloseButton size={14} aria-label={`Remove ${meta?.label} filter`} onClick={() => col?.setFilterValue(undefined)} />}>{meta?.label}: {describe(f.value as FilterValue, pre)}</Badge>;
          })}
          {activeFilters.length > 1 && <Button size="compact-xs" variant="subtle" onClick={() => setFilters([])}>Clear all</Button>}
        </Group>
        {toolbar?.(selected)}
        <ColumnsMenu table={table} />
      </Group>

      <div className="fb-grid-scroll" ref={scrollRef} style={{ maxHeight }}>
        {/* 7px cell padding gives the 36px grid row (Flybyte row token) */}
        {/* eslint-disable-next-line flybyte/spacing-scale */}
        <Table highlightOnHover verticalSpacing={7} className="fb-grid-table" style={{ width: table.getTotalSize(), minWidth: '100%' }}>
          <Table.Thead className="fb-grid-thead">
            <Table.Tr>
              {cols.map((c) => {
                const h = table.getFlatHeaders().find((x) => x.column.id === c.id)!;
                return (
                  <Table.Th key={c.id} style={pinStyle(c)} {...pinAttrs(c)} aria-sort={c.getIsSorted() === 'asc' ? 'ascending' : c.getIsSorted() === 'desc' ? 'descending' : undefined}>
                    {c.id.startsWith('_') ? flexRender(c.columnDef.header, h.getContext()) : <HeaderCell column={c}>{flexRender(c.columnDef.header, h.getContext())}</HeaderCell>}
                    {c.getCanResize() && !c.id.startsWith('_') && (
                      <div className="fb-grid-resizer" data-resizing={c.getIsResizing() || undefined} role="separator" aria-orientation="vertical" tabIndex={0}
                        aria-label={`Resize ${c.columnDef.meta?.label ?? c.id}`} aria-valuenow={c.getSize()} title="Drag to resize · double-click to reset"
                        onMouseDown={h.getResizeHandler()} onTouchStart={h.getResizeHandler()} onDoubleClick={() => c.resetSize()}
                        onKeyDown={(e) => { const d = e.key === 'ArrowLeft' ? -10 : e.key === 'ArrowRight' ? 10 : 0; if (d) { e.preventDefault(); table.setColumnSizing((x) => ({ ...x, [c.id]: Math.max(c.columnDef.minSize ?? 60, c.getSize() + d) })); } }} />
                    )}
                  </Table.Th>
                );
              })}
            </Table.Tr>
            {filterRow && (
              <Table.Tr className="fb-grid-filterrow">
                {cols.map((c) => <Table.Th key={c.id} style={pinStyle(c)} {...pinAttrs(c)}>{c.columnDef.meta?.filter ? <FilterCell column={c} /> : null}</Table.Th>)}
              </Table.Tr>
            )}
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => {
              if (row.depth === 0) top++;
              return (
                <React.Fragment key={row.id}>
                  <Table.Tr data-selected={row.getIsSelected() || undefined} data-depth={row.depth || undefined} data-expanded={(detail && row.getIsExpanded()) || undefined}>
                    {cols.map((c) => {
                      const cell = row.getAllCells().find((x) => x.column.id === c.id)!;
                      const edit = c.columnDef.meta?.edit; const tree = !!getSubRows && c.id === firstDataCol;
                      const content = flexRender(c.columnDef.cell, cell.getContext());
                      return (
                        <Table.Td key={c.id} style={pinStyle(c)} {...pinAttrs(c)} data-edit={edit?.mode}>
                          {c.id === '_num' ? (row.depth === 0 ? firstNumber + top + 1 : '') : (
                            <Group gap={6} wrap="nowrap" justify={c.columnDef.meta?.align === 'right' ? 'flex-end' : undefined} style={tree ? { paddingLeft: row.depth * 22 } : undefined}>
                              {tree && (row.getCanExpand()
                                ? <ActionIcon variant="subtle" size="sm" className="fb-grid-expander" data-open={row.getIsExpanded() || undefined} aria-label={row.getIsExpanded() ? 'Collapse' : 'Expand'} aria-expanded={row.getIsExpanded()} onClick={row.getToggleExpandedHandler()}><IconChevronRight size={14} /></ActionIcon>
                                : <span className="fb-grid-tree-spacer" />)}
                              {edit && onCellEdit ? <EditCell row={row} column={c} value={cell.getValue()} edit={edit} render={content} onCommit={(v) => onCellEdit(row.id, c.id, v)} /> : content}
                            </Group>
                          )}
                        </Table.Td>
                      );
                    })}
                  </Table.Tr>
                  {detail && row.getIsExpanded() && (
                    <Table.Tr className="fb-grid-detail-row"><Table.Td colSpan={cols.length}><div className="fb-grid-detail">{renderDetail!(row)}</div></Table.Td></Table.Tr>
                  )}
                </React.Fragment>
              );
            })}
            {rows.length === 0 && !loading && <Table.Tr><Table.Td colSpan={cols.length}><Text size="sm" c="dimmed" py="lg" className="fb-grid-empty">{emptyText}</Text></Table.Td></Table.Tr>}
            {mode === 'infinite' && loading && Array.from({ length: 3 }).map((_, i) => (
              <Table.Tr key={`sk${i}`} aria-hidden>{cols.map((c) => <Table.Td key={c.id} style={pinStyle(c)} {...pinAttrs(c)}><Skeleton h={10} w={c.id.startsWith('_') ? 14 : '70%'} className="fb-sk-shimmer" /></Table.Td>)}</Table.Tr>
            ))}
            {mode === 'infinite' && <tr ref={sentinel} aria-hidden><td colSpan={cols.length} style={{ padding: 0, border: 0, height: 1 }} /></tr>}
          </Table.Tbody>
        </Table>
      </div>

      <Group className="fb-grid-footer" justify="space-between" gap="sm">
        <Text size="sm" c="dimmed">
          {selected.length > 0 && <><Text span fw={600} c="var(--fb-text)">{selected.length} selected</Text> · </>}
          {mode === 'pagination' && (filtered > 0 ? `Showing ${firstNumber + 1}–${Math.min(firstNumber + pagination.pageSize, filtered)} of ${filtered}` : 'No rows')}
          {mode === 'infinite' && `Loaded ${data.length}${total ? ` of ${total}` : ''}${hasMore ? ' · scroll for more' : ' · all loaded'}`}
          {mode === 'none' && `${filtered} rows`}
        </Text>
        {mode === 'pagination' && (
          <Group gap="md">
            <Group gap={6}><Text size="sm" c="dimmed">Rows per page</Text>
              <Select aria-label="Rows per page" w={76} data={['10', '20', '50']} value={String(pagination.pageSize)} allowDeselect={false} onChange={(v) => setPagination({ pageIndex: 0, pageSize: Number(v) })} /></Group>
            <Pagination size="sm" total={table.getPageCount()} value={pagination.pageIndex + 1} onChange={(p) => setPagination((x) => ({ ...x, pageIndex: p - 1 }))} />
          </Group>
        )}
        {mode === 'infinite' && hasMore && !loading && <Button size="compact-sm" onClick={onLoadMore}>Load more</Button>}
      </Group>
    </div>
  );
}
