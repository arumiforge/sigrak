import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { usePage } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type RowData,
} from '@tanstack/react-table'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '~/components/ui/context_menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { Skeleton } from '~/components/ui/skeleton'
import { Hint } from '~/components/ui/tooltip'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { bulkUndoMs, usePreferences } from '~/lib/preferences'
import { transition } from '~/lib/motion'
import { isTypingTarget, matchEvent } from '~/lib/shortcuts'
import { cn } from '~/lib/utils'
import { BulkBar } from './bulk_bar'
import { refusalMessage, runOptimistic } from './bulk'
import { FilterChips } from './filters'
import {
  activeFilters,
  compareValues,
  filterRows,
  isEmptyValue,
  LIMITS,
  nextSort,
  normaliseState,
  rangeBetween,
  selectedShown,
  selectionState,
  visibleIds,
  type Density,
  type SortEntry,
} from './table_state'
import { TABLE_SHORTCUT_ROWS, useTableShortcutsMounted } from './table_shortcuts'
import { Toolbar } from './toolbar'
import { useTableState } from './use_table_state'
import type { BuiltInView, BulkAction, DataColumn, RowMenuItem } from './types'

export type { BuiltInView, BulkAction, DataColumn, RowMenuItem } from './types'
export { BulkRefusedError } from './bulk'
export { postAsPromise } from './visit'
export { TABLE_SHORTCUT_ROWS }

type Props<Row extends RowData> = {
  rows: Row[]
  columns: DataColumn<Row>[]
  getRowId: (row: Row) => string
  /** Accessible name of the table (visually hidden). */
  caption: string
  /** Shown instead of the table when there are no rows at all (an EmptyState). */
  empty?: ReactNode
  /** Buttons at the row end (and at the bottom of a card). */
  rowActions?: (row: Row) => ReactNode
  /** A "more" menu at the row end, also on right click. */
  rowMenu?: (row: Row) => RowMenuItem[]
  /**
   * The table key (`console_staff`). It turns on the toolbar, URL state
   * and saved views; tables without one are plain lists with sorting.
   */
  id?: string
  /** Two tables on one page: a prefix for the URL keys (`aktif_cari`). */
  urlPrefix?: string
  /** Views that ship with the page, after "Semua". */
  builtInViews?: BuiltInView[]
  /** Search field (default: on when the table has an `id`). */
  search?: boolean
  bulkActions?: BulkAction<Row>[]
  /**
   * Selection held by the page instead of the table (Persetujuan keeps
   * the rows that failed selected, D-592). The checkboxes show and
   * change `ids`; the page draws its own bar, so no `bulkActions`.
   */
  selection?: { ids: string[]; onChange: (ids: string[]) => void }
  /** `Enter` on a row (default: follows the row's first link). */
  onOpenRow?: (row: Row) => void
  /** Detail shown under a row that is opened with its chevron. */
  renderExpanded?: (row: Row) => ReactNode
  /** Extra controls at the end of the toolbar. */
  toolbar?: ReactNode
  /** Skeleton rows in the final shape while the rows load (deferred props). */
  loading?: boolean
  /** Loading failed: the message and a retry. */
  error?: { message: string; onRetry: () => void }
  virtualizeAbove?: number
  estimateCardHeight?: number
  className?: string
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})

const SELECT_WIDTH = 48
const DEFAULT_WIDTH = 200

const densityRow: Record<Density, string> = {
  comfortable: 'h-14',
  standard: 'h-11',
  compact: 'h-9 pointer-coarse:h-11',
}
const densityCell: Record<Density, string> = {
  comfortable: 'px-4 py-3',
  standard: 'px-3 py-2',
  compact: 'px-3 py-1',
}

/** The words a row is announced by: the primary column's text value. */
function rowName<Row>(row: Row, primary: DataColumn<Row> | undefined, fallback: string) {
  const value = primary?.value?.(row)
  return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback
}

/**
 * The shared data table (UX-05, interaction-patterns.md "Data tables"),
 * on TanStack Table (sorted row model) and TanStack Virtual, started
 * from the studio `datatable-*` blocks. A real `<table>` from 640 px
 * and a card list below it (design system, Mobile rules).
 *
 * With an `id` it has the full toolbar: search (`/`), filters with
 * chips, multi-sort (Shift+click), columns (show, hide, reorder by drag
 * or buttons, resize, pin), density, saved views on the server and the
 * state in the URL. Selection and the glass bulk bar come with
 * `bulkActions`. Rows render only in view above `virtualizeAbove`
 * (with `aria-rowcount` and `aria-rowindex`).
 */
export function DataTable<Row extends RowData>({
  rows,
  columns,
  getRowId,
  caption,
  empty,
  rowActions,
  rowMenu,
  id: tableId,
  urlPrefix,
  builtInViews = [],
  search,
  bulkActions = [],
  selection,
  onOpenRow,
  renderExpanded,
  toolbar,
  loading = false,
  error,
  virtualizeAbove = 60,
  estimateCardHeight = 140,
  className,
}: Props<Row>) {
  // TanStack Table keeps its own memoised models; the compiler must not cache its getters.
  'use no memo'
  const t = useT()
  const desktop = useIsDesktop()
  const { display } = usePage().props as { display?: { keyboardShortcuts?: boolean } }
  const singleKeys = display?.keyboardShortcuts !== false
  const preferences = usePreferences()

  // --- Columns and state ------------------------------------------------
  const columnIds = useMemo(() => columns.map((column) => column.id), [columns])
  const primary = columns.find((column) => column.primary) ?? columns[0]
  const lockedIds = useMemo(
    () =>
      columns
        .filter((column) => column === primary || column.hideable === false)
        .map((column) => column.id),
    [columns, primary]
  )
  const hiddenKey = columns
    .filter((column) => column.hidden && column !== primary)
    .map((column) => column.id)
    .join(',')
  const defaults = useMemo(
    () => normaliseState({ hidden: hiddenKey ? hiddenKey.split(',') : undefined }),
    [hiddenKey]
  )
  const api = useTableState({
    tableId,
    urlPrefix,
    columnIds,
    lockedIds,
    defaults,
    builtInViews,
  })
  const state = api.state
  const density: Density = state.density ?? preferences.tableDensity
  const byId = useMemo(() => new Map(columns.map((column) => [column.id, column])), [columns])
  const shownColumnIds = visibleIds(columnIds, state, lockedIds)
  const shownColumns = shownColumnIds.map((id) => byId.get(id)!)
  const pinnedIds = (state.pinned ?? []).filter((id) => shownColumnIds.includes(id))
  const searchable = (search ?? Boolean(tableId)) && columns.some((column) => column.value)
  const showToolbar = Boolean(tableId) || searchable
  const selectable = bulkActions.length > 0 || selection !== undefined

  // --- Rows: optimistic hides, search and filters, then TanStack sorting ---
  const [hiddenRows, setHiddenRows] = useState<ReadonlySet<string>>(new Set())
  const present = useMemo(
    () => (hiddenRows.size === 0 ? rows : rows.filter((row) => !hiddenRows.has(getRowId(row)))),
    [rows, hiddenRows, getRowId]
  )
  const filtered = useMemo(() => filterRows(present, columns, state), [present, columns, state])
  const filters = activeFilters(columns, state)

  const helper = useMemo(() => createColumnHelper<typeof features, Row>(), [])
  const tableColumns = useMemo(
    () =>
      helper.columns(
        columns.map((column) =>
          helper.accessor(
            (row: Row) => {
              const value = column.value?.(row)
              return isEmptyValue(value) ? undefined : value
            },
            {
              id: column.id,
              enableSorting: Boolean(column.value) && column.sortable !== false,
              sortUndefined: 'last',
              sortFn: (a, b, id) => compareValues(a.getValue(id), b.getValue(id)),
            }
          )
        )
      ),
    [helper, columns]
  )
  const sorting = (state.sort ?? []).filter((entry) => byId.get(entry.id)?.value)
  const table = useTable({
    features,
    columns: tableColumns,
    data: filtered,
    getRowId: (row) => getRowId(row),
    state: { sorting },
    enableMultiSort: true,
    maxMultiSortColCount: LIMITS.sort,
  })
  const modelRows = table.getRowModel().rows
  const shownIds = modelRows.map((row) => row.id)

  const setSort = (next: SortEntry[]) => api.setState((current) => ({ ...current, sort: next }))

  // --- Selection --------------------------------------------------------
  const [ownSelected, setOwnSelected] = useState<ReadonlySet<string>>(new Set())
  const selected: ReadonlySet<string> = selection ? new Set(selection.ids) : ownSelected
  const setSelected = (
    update: ReadonlySet<string> | ((current: ReadonlySet<string>) => ReadonlySet<string>)
  ) => {
    const next = typeof update === 'function' ? update(selected) : update
    if (selection) selection.onChange([...next])
    else setOwnSelected(next)
  }
  const [anchor, setAnchor] = useState<string | null>(null)
  const [ownSelectMode, setSelectMode] = useState(false)
  // Rows the page keeps selected (failed ones) keep their checkboxes on phones.
  const selectMode = ownSelectMode || (selection?.ids.length ?? 0) > 0
  const selectedIds = selectedShown(selected, shownIds)
  const headerState = selectionState(selected, shownIds)

  const toggleRow = (id: string, range: boolean) => {
    setSelected((current) => {
      const next = new Set(current)
      if (range && anchor) {
        const ids = rangeBetween(shownIds, anchor, id)
        const on = !current.has(id)
        for (const item of ids) {
          if (on) next.add(item)
          else next.delete(item)
        }
      } else if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setAnchor(id)
  }
  const selectAll = (on: boolean) => {
    setSelected(on ? new Set(shownIds) : new Set())
    setAnchor(null)
  }
  const clearSelection = () => {
    setSelected(new Set())
    setAnchor(null)
    setSelectMode(false)
  }

  // --- Bulk actions -----------------------------------------------------
  const [busy, setBusy] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<BulkAction<Row> | null>(null)
  const rowsById = useMemo(() => new Map(rows.map((row) => [getRowId(row), row])), [rows, getRowId])

  const runAction = async (action: BulkAction<Row>, ids: string[]) => {
    const chosen = ids.flatMap((id) => rowsById.get(id) ?? [])
    if (chosen.length === 0) return
    setBusy(action.id)
    const hide = (list: string[]) => setHiddenRows((current) => new Set([...current, ...list]))
    const unhide = (list: string[]) =>
      setHiddenRows((current) => new Set([...current].filter((id) => !list.includes(id))))
    const outcome = await runOptimistic({
      ids,
      apply: action.optimistic === 'hide' ? hide : () => {},
      revert: action.optimistic === 'hide' ? unhide : () => {},
      request: () => action.run(chosen),
      fallbackMessage: t('errors.save_failed'),
    })
    setBusy(null)
    if (!outcome.ok) {
      toast.error(outcome.message)
      return
    }
    // The server's new rows have arrived; stop hiding, so an undo shows them again.
    unhide(ids)
    clearSelection()
    const undo = action.undo
    if (!action.done) return
    toast.success(action.done(chosen.length), {
      duration: undo ? bulkUndoMs() : undefined,
      action: undo
        ? {
            label: t('table.bulk.undo'),
            onClick: () => {
              undo(chosen).catch((caught: unknown) =>
                toast.error(refusalMessage(caught, t('errors.save_failed')))
              )
            },
          }
        : undefined,
    })
  }

  const startAction = (action: BulkAction<Row>) => {
    if (action.confirm) setConfirming(action)
    else void runAction(action, selectedIds)
  }

  // --- Expansion --------------------------------------------------------
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const toggleExpanded = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  // --- Virtualisation ---------------------------------------------------
  const listRef = useRef<HTMLDivElement>(null)
  const [scrollMargin, setScrollMargin] = useState(0)
  const virtual = modelRows.length > virtualizeAbove
  useLayoutEffect(() => {
    if (!virtual || !listRef.current) return
    setScrollMargin(listRef.current.getBoundingClientRect().top + window.scrollY)
  }, [virtual, desktop, showToolbar])
  const rowHeight = { comfortable: 56, standard: 44, compact: 36 }[density]
  const virtualizer = useWindowVirtualizer({
    count: virtual ? modelRows.length : 0,
    estimateSize: () => (desktop ? rowHeight : estimateCardHeight),
    overscan: 8,
    scrollMargin,
    getItemKey: (index) => modelRows[index]?.id ?? index,
  })
  const virtualItems = virtual ? virtualizer.getVirtualItems() : []
  const items = virtual
    ? virtualItems.map((item) => item.index)
    : modelRows.map((_, index) => index)
  const first = virtualItems[0]
  const last = virtualItems.at(-1)
  const paddingTop = first ? first.start - scrollMargin : 0
  const paddingBottom = last ? virtualizer.getTotalSize() - (last.end - scrollMargin) : 0

  // --- Keyboard (rows) --------------------------------------------------
  const [focusIndex, setFocusIndex] = useState(0)
  const keyboard = desktop && modelRows.length > 0
  useTableShortcutsMounted(keyboard)
  const focusRow = (index: number) => {
    const target = Math.max(0, Math.min(modelRows.length - 1, index))
    setFocusIndex(target)
    const find = () => listRef.current?.querySelector<HTMLElement>(`tr[data-row-index="${target}"]`)
    // A rendered row takes focus at once (keys typed quickly land on it);
    // a virtualised row out of view is scrolled in first.
    const now = find()
    if (now) {
      now.focus()
      return
    }
    if (virtual) virtualizer.scrollToIndex(target, { align: 'auto' })
    requestAnimationFrame(() => find()?.focus({ preventScroll: true }))
  }
  const onRowKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('tr[data-row-index]')
    if (!row || event.target !== row) return
    if (isTypingTarget(event.target as HTMLElement)) return
    const index = Number(row.dataset.rowIndex)
    const model = modelRows[index]
    if (!model) return
    const native = event.nativeEvent
    const letters = singleKeys && !event.altKey && !event.ctrlKey && !event.metaKey
    const key = event.key.toLowerCase()
    let handled = true
    if (event.key === 'ArrowDown' || (letters && key === 'j' && !event.shiftKey))
      focusRow(index + 1)
    else if (event.key === 'ArrowUp' || (letters && key === 'k' && !event.shiftKey))
      focusRow(index - 1)
    else if (event.key === 'Home') focusRow(0)
    else if (event.key === 'End') focusRow(modelRows.length - 1)
    else if (selectable && letters && key === 'x') toggleRow(model.id, event.shiftKey)
    else if (selectable && matchEvent('Mod+A', native)) selectAll(true)
    else if (event.key === 'Enter' && !event.shiftKey) {
      if (onOpenRow) onOpenRow(model.original)
      else row.querySelector<HTMLElement>('a[href],button:not([disabled])')?.click()
    } else if (event.key === 'Delete' && selectedIds.length > 0) {
      const action = bulkActions.find((item) => item.deleteKey)
      if (action) startAction(action)
      else handled = false
    } else if (event.key === 'Escape' && selectedIds.length > 0) clearSelection()
    else handled = false
    if (handled) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  // --- Column widths and pins ------------------------------------------
  const widthOf = (id: string) => state.sizes?.[id] ?? byId.get(id)?.size
  const pinnedLeft = new Map<string, number>()
  {
    let left = selectable ? SELECT_WIDTH : 0
    for (const id of pinnedIds) {
      pinnedLeft.set(id, left)
      left += widthOf(id) ?? DEFAULT_WIDTH
    }
  }
  const cellStyle = (id: string) => {
    const width = widthOf(id) ?? (pinnedLeft.has(id) ? DEFAULT_WIDTH : undefined)
    return {
      ...(width !== undefined && { width, minWidth: width, maxWidth: width }),
      ...(pinnedLeft.has(id) && { left: pinnedLeft.get(id) }),
    }
  }
  const setWidth = (id: string, width: number) =>
    api.setState((current) => ({
      ...current,
      sizes: {
        ...current.sizes,
        [id]: Math.round(Math.min(LIMITS.maxSize, Math.max(LIMITS.minSize + 32, width))),
      },
    }))

  // --- States -------------------------------------------------------------
  const selectionAnnouncement =
    selectable && selectedIds.length > 0
      ? t('table.selection.announce', { count: formatNumber(selectedIds.length) })
      : ''
  const countText =
    filtered.length === present.length
      ? t('table.states.count_all', { total: formatNumber(present.length) })
      : t('table.states.count', {
          shown: formatNumber(filtered.length),
          total: formatNumber(present.length),
        })
  const clearFilters = () =>
    api.setState((current) => ({ ...current, filters: undefined, search: undefined }))

  if (!loading && !error && rows.length === 0 && empty) return <>{empty}</>

  const header = showToolbar && (
    <div className="mb-3 space-y-3">
      <Toolbar
        api={api}
        columns={columns}
        lockedIds={lockedIds}
        defaults={defaults}
        builtInViews={builtInViews}
        searchable={searchable}
        filterCount={filters.length}
        desktop={desktop}
        extra={toolbar}
        selectToggle={
          selectable &&
          !desktop && (
            <Button
              type="button"
              variant={selectMode ? 'secondary' : 'outline'}
              className="shrink-0"
              aria-pressed={selectMode}
              onClick={() => (selectMode ? clearSelection() : setSelectMode(true))}
            >
              {selectMode ? t('table.selection.stop') : t('table.selection.start')}
            </Button>
          )
        }
      />
      <FilterChips
        columns={columns}
        filters={filters}
        search={state.search}
        onRemove={(id) =>
          api.setState((current) => {
            const next = { ...current.filters }
            delete next[id]
            return { ...current, filters: next }
          })
        }
        onClearSearch={() => api.setState((current) => ({ ...current, search: undefined }))}
        onClearAll={clearFilters}
      />
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {countText}
      </p>
    </div>
  )

  const live = (
    <p className="sr-only" aria-live="polite" role="status">
      {selectionAnnouncement}
    </p>
  )

  const bulk = selectable && !selection && (
    <>
      <BulkBar
        count={selectedIds.length}
        actions={bulkActions}
        busy={busy}
        onAction={startAction}
        onClear={clearSelection}
      />
      {confirming?.confirm && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setConfirming(null)}
          title={confirming.confirm.title(selectedIds.length)}
          description={confirming.confirm.description?.(selectedIds.length)}
          confirmLabel={confirming.confirm.confirmLabel(selectedIds.length)}
          destructive={confirming.destructive}
          processing={busy !== null}
          onConfirm={() => {
            const action = confirming
            setConfirming(null)
            void runAction(action, selectedIds)
          }}
        />
      )}
    </>
  )

  let body: ReactNode
  if (loading) {
    body = (
      <div className="space-y-2 rounded-xl border bg-card p-4 shadow-xs" aria-busy="true">
        <span className="sr-only" role="status">
          {t('table.states.loading')}
        </span>
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className={cn('w-full', densityRow[density])} />
        ))}
      </div>
    )
  } else if (error) {
    body = (
      <EmptyState
        icon="error"
        description={error.message}
        action={
          <Button type="button" variant="outline" onClick={error.onRetry}>
            {t('table.saved_views.retry')}
          </Button>
        }
      />
    )
  } else if (filtered.length === 0) {
    body = (
      <EmptyState
        icon="filter"
        illustration="pencarian"
        title={t('table.states.no_match')}
        description={t('table.states.no_match_hint')}
        action={
          <Button type="button" variant="outline" onClick={clearFilters}>
            {t('table.states.clear_filters')}
          </Button>
        }
      />
    )
  } else if (!desktop) {
    body = (
      <div ref={listRef}>
        <ul
          aria-label={caption}
          className="flex flex-col gap-3"
          style={virtual ? { paddingTop, paddingBottom } : undefined}
        >
          {items.map((index) => {
            const model = modelRows[index]
            const row = model.original
            const name = rowName(
              row,
              primary,
              t('table.selection.row_number', { index: index + 1 })
            )
            const isSelected = selected.has(model.id)
            const menu = rowMenu?.(row) ?? []
            return (
              <li
                key={model.id}
                data-index={index}
                ref={virtual ? virtualizer.measureElement : undefined}
                className={cn(
                  'rounded-xl border bg-card p-4 shadow-xs transition-colors',
                  isSelected && 'border-primary/60 bg-primary/5'
                )}
                data-testid="data-card"
              >
                <div className="flex items-start gap-3">
                  {selectable && selectMode && (
                    <Checkbox
                      checked={isSelected}
                      aria-label={t('table.selection.select_row', { name })}
                      onCheckedChange={() => toggleRow(model.id, false)}
                      className="mt-0.5"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold break-words">{primary.cell(row)}</div>
                    <dl className="mt-2 space-y-1 text-sm">
                      {shownColumns
                        .filter((column) => column !== primary && !column.hideOnCard)
                        .map((column) => (
                          <div key={column.id} className="flex flex-wrap gap-x-2">
                            <dt className="text-muted-foreground">{column.header}</dt>
                            <dd className="min-w-0 font-medium break-words">{column.cell(row)}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                  {menu.length > 0 && <RowMenuButton items={menu} name={name} />}
                </div>
                {renderExpanded && (
                  <ExpandToggle
                    open={expanded.has(model.id)}
                    name={name}
                    onToggle={() => toggleExpanded(model.id)}
                    className="mt-2"
                  />
                )}
                <AnimatePresence initial={false}>
                  {renderExpanded && expanded.has(model.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={transition.move}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 border-t pt-3 text-sm">{renderExpanded(row)}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {rowActions && <div className="mt-3 flex flex-wrap gap-2">{rowActions(row)}</div>}
              </li>
            )
          })}
        </ul>
      </div>
    )
  } else {
    const columnCount = shownColumns.length + (selectable ? 1 : 0) + (rowActions || rowMenu ? 1 : 0)
    body = (
      <div
        ref={listRef}
        className="overflow-x-auto rounded-xl border bg-card shadow-xs"
        data-density={density}
      >
        <table
          className="w-full border-collapse text-left text-sm tabular-nums"
          aria-rowcount={modelRows.length + 1}
          data-testid="data-table"
        >
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b bg-muted">
            <tr aria-rowindex={1}>
              {selectable && (
                <th
                  scope="col"
                  className="sticky left-0 z-[2] bg-muted px-3"
                  style={{ width: SELECT_WIDTH, minWidth: SELECT_WIDTH }}
                >
                  <Checkbox
                    checked={
                      headerState === 'all'
                        ? true
                        : headerState === 'some'
                          ? 'indeterminate'
                          : false
                    }
                    aria-label={t('table.selection.select_all', {
                      count: formatNumber(shownIds.length),
                    })}
                    onCheckedChange={() => selectAll(headerState !== 'all')}
                    data-testid="select-all"
                  />
                </th>
              )}
              {shownColumns.map((column) => (
                <HeaderCell
                  key={column.id}
                  column={column}
                  sort={state.sort ?? []}
                  pinned={pinnedLeft.has(column.id)}
                  style={cellStyle(column.id)}
                  density={density}
                  onSort={(additive) => setSort(nextSort(state.sort, column.id, additive))}
                  onResize={(width) => setWidth(column.id, width)}
                />
              ))}
              {(rowActions || rowMenu) && (
                <th scope="col" className="w-0 px-3">
                  <span className="sr-only">{t('common.labels.actions')}</span>
                </th>
              )}
            </tr>
          </thead>
          {paddingTop > 0 && (
            <tbody aria-hidden>
              <tr>
                <td style={{ height: paddingTop }} colSpan={columnCount} />
              </tr>
            </tbody>
          )}
          {items.map((index) => {
            const model = modelRows[index]
            const row = model.original
            const isSelected = selected.has(model.id)
            const isOpen = renderExpanded ? expanded.has(model.id) : false
            const name = rowName(
              row,
              primary,
              t('table.selection.row_number', { index: index + 1 })
            )
            const menu = rowMenu?.(row) ?? []
            const stickyBg = isSelected ? 'bg-accent' : 'bg-card group-hover/row:bg-muted'
            const tr = (
              <tr
                data-row-index={index}
                aria-rowindex={index + 2}
                tabIndex={index === Math.min(focusIndex, modelRows.length - 1) ? 0 : -1}
                onFocus={() => setFocusIndex(index)}
                onKeyDown={onRowKeyDown}
                data-state={isSelected ? 'selected' : undefined}
                className={cn(
                  'group/row border-t first:border-t-0 outline-none transition-colors hover:bg-muted',
                  // Outlines on <tr> are unreliable; the focused row draws a ring on its cells.
                  '[&:focus-visible>td]:shadow-[inset_0_2px_0_var(--ring),inset_0_-2px_0_var(--ring)]',
                  '[&:focus-visible>td:first-child]:shadow-[inset_2px_2px_0_var(--ring),inset_0_-2px_0_var(--ring)]',
                  '[&:focus-visible>td:last-child]:shadow-[inset_-2px_2px_0_var(--ring),inset_0_-2px_0_var(--ring)]',
                  densityRow[density],
                  isSelected && 'bg-accent hover:bg-accent'
                )}
              >
                {selectable && (
                  <td
                    className={cn('sticky left-0 z-[1] px-3', stickyBg)}
                    style={{ width: SELECT_WIDTH, minWidth: SELECT_WIDTH }}
                    onClick={(event) => {
                      if (event.target === event.currentTarget) toggleRow(model.id, event.shiftKey)
                    }}
                  >
                    <Checkbox
                      checked={isSelected}
                      aria-label={t('table.selection.select_row', { name })}
                      onClick={(event) => {
                        if (event.shiftKey) {
                          event.preventDefault()
                          toggleRow(model.id, true)
                        }
                      }}
                      onCheckedChange={() => toggleRow(model.id, false)}
                    />
                  </td>
                )}
                {shownColumns.map((column) => (
                  <td
                    key={column.id}
                    style={cellStyle(column.id)}
                    className={cn(
                      'align-middle',
                      densityCell[density],
                      column.align === 'right' && 'text-right',
                      pinnedLeft.has(column.id) && cn('sticky z-[1]', stickyBg),
                      pinnedLeft.has(column.id) &&
                        pinnedIds.at(-1) === column.id &&
                        'shadow-[1px_0_0_var(--border)]',
                      column.className
                    )}
                  >
                    {column === primary && renderExpanded ? (
                      <span className="flex items-center gap-2">
                        <ExpandToggle
                          open={isOpen}
                          name={name}
                          onToggle={() => toggleExpanded(model.id)}
                        />
                        <span className="min-w-0">{column.cell(row)}</span>
                      </span>
                    ) : (
                      column.cell(row)
                    )}
                  </td>
                ))}
                {(rowActions || rowMenu) && (
                  <td className="px-3 py-1 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {rowActions?.(row)}
                      {menu.length > 0 && <RowMenuButton items={menu} name={name} />}
                    </div>
                  </td>
                )}
              </tr>
            )
            return (
              <tbody
                key={model.id}
                data-index={index}
                ref={virtual ? virtualizer.measureElement : undefined}
                className="border-t first-of-type:border-t-0"
              >
                {menu.length > 0 ? (
                  <ContextMenu>
                    <ContextMenuTrigger asChild>{tr}</ContextMenuTrigger>
                    <ContextMenuContent>
                      {menu.map((item) => (
                        <ContextMenuItem
                          key={item.id}
                          variant={item.destructive ? 'destructive' : 'default'}
                          onSelect={item.onSelect}
                        >
                          {item.icon && <Icon name={item.icon} size={16} />}
                          {item.label}
                        </ContextMenuItem>
                      ))}
                    </ContextMenuContent>
                  </ContextMenu>
                ) : (
                  tr
                )}
                {isOpen && (
                  <tr className="bg-muted/30">
                    <td colSpan={columnCount} className="px-4 py-0">
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        transition={transition.move}
                        className="overflow-hidden"
                      >
                        <div className="py-3">{renderExpanded!(row)}</div>
                      </motion.div>
                    </td>
                  </tr>
                )}
              </tbody>
            )
          })}
          {paddingBottom > 0 && (
            <tbody aria-hidden>
              <tr>
                <td style={{ height: paddingBottom }} colSpan={columnCount} />
              </tr>
            </tbody>
          )}
        </table>
      </div>
    )
  }

  return (
    <section className={cn('min-w-0', className)} data-data-table={tableId ?? ''}>
      {header}
      {body}
      {live}
      {bulk}
    </section>
  )
}

function HeaderCell<Row>({
  column,
  sort,
  pinned,
  style,
  density,
  onSort,
  onResize,
}: {
  column: DataColumn<Row>
  sort: SortEntry[]
  pinned: boolean
  style: CSSProperties
  density: Density
  onSort: (additive: boolean) => void
  onResize: (width: number) => void
}) {
  const t = useT()
  const ref = useRef<HTMLTableCellElement>(null)
  const sortable = Boolean(column.value) && column.sortable !== false
  const position = sort.findIndex((entry) => entry.id === column.id)
  const entry = position >= 0 ? sort[position] : undefined
  const ariaSort =
    position === 0 && entry
      ? entry.desc
        ? 'descending'
        : 'ascending'
      : sortable
        ? 'none'
        : undefined

  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startWidth = ref.current?.getBoundingClientRect().width ?? 200
    const move = (moveEvent: PointerEvent) => onResize(startWidth + moveEvent.clientX - startX)
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const width = typeof style.width === 'number' ? Math.round(style.width) : undefined

  return (
    <th
      ref={ref}
      scope="col"
      aria-sort={ariaSort}
      style={style}
      className={cn(
        'group/th relative text-xs font-semibold whitespace-nowrap text-muted-foreground',
        density === 'comfortable' ? 'px-4 py-3' : 'px-3 py-2',
        column.align === 'right' && 'text-right',
        pinned && 'sticky z-[2] bg-muted'
      )}
    >
      {sortable ? (
        <Hint label={t('table.sort.hint')}>
          <button
            type="button"
            onClick={(event) => onSort(event.shiftKey)}
            className={cn(
              '-mx-1.5 inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 hover:bg-accent hover:text-accent-foreground',
              entry && 'text-foreground'
            )}
            aria-label={t('table.sort.by', { column: column.header })}
            data-testid={`sort-${column.id}`}
          >
            {column.header}
            <Icon
              name={entry ? (entry.desc ? 'arrow-down' : 'arrow-up') : 'sort'}
              size={14}
              className={cn(!entry && 'opacity-50')}
            />
            {entry && sort.length > 1 && (
              <span
                className="text-[0.7rem] tabular-nums"
                aria-label={t('table.sort.position', { position: position + 1 })}
              >
                {position + 1}
              </span>
            )}
          </button>
        </Hint>
      ) : (
        column.header
      )}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t('table.columns.resize', { column: column.header })}
        aria-valuenow={width}
        aria-valuemin={LIMITS.minSize}
        aria-valuemax={LIMITS.maxSize}
        tabIndex={0}
        onPointerDown={startResize}
        onDoubleClick={() => onResize(column.size ?? DEFAULT_WIDTH)}
        onKeyDown={(event) => {
          const current = ref.current?.getBoundingClientRect().width ?? 200
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            onResize(current + (event.key === 'ArrowRight' ? 16 : -16))
          }
        }}
        className="absolute inset-y-1 -right-1 z-[3] w-2 cursor-col-resize group-last/th:right-0 touch-none rounded-full opacity-0 transition-opacity group-hover/th:opacity-100 hover:bg-primary/40 focus-visible:opacity-100 focus-visible:bg-primary/60"
      />
    </th>
  )
}

function ExpandToggle({
  open,
  name,
  onToggle,
  className,
}: {
  open: boolean
  name: string
  onToggle: () => void
  className?: string
}) {
  const t = useT()
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-expanded={open}
      aria-label={open ? t('table.row.collapse', { name }) : t('table.row.expand', { name })}
      onClick={onToggle}
      className={className}
    >
      <Icon
        name="chevron-right"
        size={16}
        className={cn(
          'transition-transform duration-(--duration-fast) motion-reduce:transition-none',
          open && 'rotate-90'
        )}
      />
    </Button>
  )
}

function RowMenuButton({ items, name }: { items: RowMenuItem[]; name: string }) {
  const t = useT()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('table.row.actions', { name })}
        >
          <Icon name="more" size={18} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.id}
            variant={item.destructive ? 'destructive' : 'default'}
            onSelect={item.onSelect}
          >
            {item.icon && <Icon name={item.icon} size={16} />}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
