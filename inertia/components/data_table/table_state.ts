/**
 * The shared data table's state and the pure logic around it (UX-05,
 * interaction-patterns.md "Data tables"): search, filters, sort, column
 * visibility, order, widths, pinning and density, read from and written
 * to the URL, compared with saved views, and applied to rows.
 *
 * No React and no `~/` imports, so the unit tests load it directly
 * (tests/unit/data_table.spec.ts). The server keeps the same shape for
 * saved views (app/table_views/view_state.ts).
 */

export const DENSITIES = ['comfortable', 'standard', 'compact'] as const
export type Density = (typeof DENSITIES)[number]

/** Row height per density (design: Lapang 56, Sedang 44, Rapat 36 px). */
export const ROW_HEIGHT: Record<Density, number> = { comfortable: 56, standard: 44, compact: 36 }

export type RangeValue = { from?: string; to?: string }
export type FilterValue = string | boolean | string[] | RangeValue

export type SortEntry = { id: string; desc: boolean }

export interface ViewState {
  search?: string
  sort?: SortEntry[]
  filters?: Record<string, FilterValue>
  hidden?: string[]
  order?: string[]
  sizes?: Record<string, number>
  pinned?: string[]
  density?: Density
}

export type FilterKind = 'text' | 'select' | 'multi' | 'date' | 'number' | 'boolean'

/** One value a cell sorts, searches and filters by. */
export type CellValue = string | number | boolean | null | undefined

/** What the logic needs of a column (the component's column type extends it). */
export interface LogicColumn<Row> {
  id: string
  value?: (row: Row) => CellValue
  /** Values for select and multi filters (several for a list, e.g. roles). */
  filterValue?: (row: Row) => string | string[] | null | undefined
  filter?: { kind: FilterKind }
  searchable?: boolean
}

export const LIMITS = {
  search: 100,
  sort: 3,
  filters: 20,
  filterValues: 50,
  text: 100,
  rangeEnd: 40,
  columns: 50,
  pinned: 3,
  minSize: 48,
  maxSize: 1200,
} as const

const COLUMN_ID = /^[A-Za-z0-9_.-]{1,60}$/
const isColumnId = (value: unknown): value is string =>
  typeof value === 'string' && COLUMN_ID.test(value)
const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  // eslint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  return text.length === 0 ? undefined : text.slice(0, max)
}

function uniqueIds(value: unknown, max: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const ids = [...new Set(value.filter(isColumnId))].slice(0, max)
  return ids.length > 0 ? ids : undefined
}

function cleanFilter(value: unknown): FilterValue | undefined {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return cleanText(value, LIMITS.text)
  if (Array.isArray(value)) {
    const items = [
      ...new Set(
        value
          .map((item) => cleanText(item, LIMITS.text))
          .filter((item): item is string => item !== undefined)
      ),
    ].slice(0, LIMITS.filterValues)
    return items.length > 0 ? items : undefined
  }
  if (isPlainObject(value)) {
    const from = cleanText(value.from, LIMITS.rangeEnd)
    const to = cleanText(value.to, LIMITS.rangeEnd)
    if (from === undefined && to === undefined) return undefined
    return { ...(from !== undefined && { from }), ...(to !== undefined && { to }) }
  }
  return undefined
}

/** The known parts of `input`, cleaned (same rules as the server). */
export function normaliseState(input: unknown): ViewState {
  if (!isPlainObject(input)) return {}
  const state: ViewState = {}
  const search = cleanText(input.search, LIMITS.search)
  if (search !== undefined) state.search = search
  if (Array.isArray(input.sort)) {
    const seen = new Set<string>()
    const sort = input.sort
      .filter(isPlainObject)
      .filter((entry) => isColumnId(entry.id) && !seen.has(entry.id) && Boolean(seen.add(entry.id)))
      .slice(0, LIMITS.sort)
      .map((entry) => ({ id: entry.id as string, desc: entry.desc === true }))
    if (sort.length > 0) state.sort = sort
  }
  if (isPlainObject(input.filters)) {
    const filters: Record<string, FilterValue> = {}
    for (const [id, raw] of Object.entries(input.filters).slice(0, LIMITS.filters)) {
      if (!isColumnId(id)) continue
      const value = cleanFilter(raw)
      if (value !== undefined) filters[id] = value
    }
    if (Object.keys(filters).length > 0) state.filters = filters
  }
  const hidden = uniqueIds(input.hidden, LIMITS.columns)
  if (hidden) state.hidden = hidden
  const order = uniqueIds(input.order, LIMITS.columns)
  if (order) state.order = order
  const pinned = uniqueIds(input.pinned, LIMITS.pinned)
  if (pinned) state.pinned = pinned
  if (isPlainObject(input.sizes)) {
    const sizes: Record<string, number> = {}
    for (const [id, raw] of Object.entries(input.sizes).slice(0, LIMITS.columns)) {
      if (!isColumnId(id) || typeof raw !== 'number' || !Number.isFinite(raw)) continue
      sizes[id] = Math.round(Math.min(LIMITS.maxSize, Math.max(LIMITS.minSize, raw)))
    }
    if (Object.keys(sizes).length > 0) state.sizes = sizes
  }
  if (DENSITIES.includes(input.density as Density)) state.density = input.density as Density
  return state
}

/** Keys of a state in a fixed order, so equal states serialise equally. */
const KEY_ORDER: (keyof ViewState)[] = [
  'search',
  'sort',
  'filters',
  'hidden',
  'order',
  'sizes',
  'pinned',
  'density',
]

function sortedObject<T>(value: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
}

/** A canonical JSON form of a state (filters and sizes by key, hidden sorted). */
export function canonical(state: ViewState): string {
  const clean = normaliseState(state)
  const out: Record<string, unknown> = {}
  for (const key of KEY_ORDER) {
    const value = clean[key]
    if (value === undefined) continue
    if (key === 'filters' || key === 'sizes')
      out[key] = sortedObject(value as Record<string, unknown>)
    else if (key === 'hidden') out[key] = [...(value as string[])].sort()
    else out[key] = value
  }
  return JSON.stringify(out)
}

export function sameState(a: ViewState, b: ViewState) {
  return canonical(a) === canonical(b)
}

// --- URL ---------------------------------------------------------------

/**
 * URL keys (Indonesian, as people see them): `cari`, `urut` ("nama,-status"
 * with `-` for descending), `filter` (JSON of the filters), `kolom`
 * (visible columns in order, when they differ from the default),
 * `kerapatan`, `tampilan` (a saved or built-in view id). With a prefix
 * (two tables on one page) every key becomes `<prefix>_<key>`.
 */
export const URL_KEYS = {
  search: 'cari',
  sort: 'urut',
  filters: 'filter',
  columns: 'kolom',
  density: 'kerapatan',
  view: 'tampilan',
} as const

const DENSITY_URL: Record<Density, string> = {
  comfortable: 'lapang',
  standard: 'sedang',
  compact: 'rapat',
}

const keyOf = (prefix: string | undefined, key: string) => (prefix ? `${prefix}_${key}` : key)

/** Every URL key the table owns (to clear them all at once). */
export function urlKeys(prefix?: string) {
  return Object.values(URL_KEYS).map((key) => keyOf(prefix, key))
}

export type UrlState = { state: ViewState; view?: string; columns?: string[] }

/** Reads the table's part of a query string. Unknown or broken parts are dropped. */
export function parseUrlState(search: string, prefix?: string): UrlState {
  const params = new URLSearchParams(search)
  const get = (key: string) => params.get(keyOf(prefix, key))
  const raw: Record<string, unknown> = {}

  const text = get(URL_KEYS.search)
  if (text) raw.search = text

  const sort = get(URL_KEYS.sort)
  if (sort) {
    raw.sort = sort
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) =>
        part.startsWith('-') ? { id: part.slice(1), desc: true } : { id: part, desc: false }
      )
  }

  const filters = get(URL_KEYS.filters)
  if (filters) {
    try {
      raw.filters = JSON.parse(filters)
    } catch {
      // A broken link keeps the rest of its state.
    }
  }

  const density = get(URL_KEYS.density)
  const fromUrl = Object.entries(DENSITY_URL).find(([, value]) => value === density)
  if (fromUrl) raw.density = fromUrl[0]

  const columns = get(URL_KEYS.columns)
  const visible = columns ? uniqueIds(columns.split(','), LIMITS.columns) : undefined

  const view = get(URL_KEYS.view)
  return {
    state: normaliseState(raw),
    ...(view && /^[A-Za-z0-9_-]{1,60}$/.test(view) && { view }),
    ...(visible && { columns: visible }),
  }
}

/**
 * Writes the table's part into `params` (others stay): search, sort,
 * filters, density and the view id. Columns go to the URL as the visible
 * list only when they differ from the defaults (`columns`).
 */
export function writeUrlState(
  params: URLSearchParams,
  url: UrlState,
  prefix?: string
): URLSearchParams {
  for (const key of urlKeys(prefix)) params.delete(key)
  const set = (key: string, value: string) => params.set(keyOf(prefix, key), value)
  const state = normaliseState(url.state)
  if (state.search) set(URL_KEYS.search, state.search)
  if (state.sort) {
    set(URL_KEYS.sort, state.sort.map((entry) => `${entry.desc ? '-' : ''}${entry.id}`).join(','))
  }
  if (state.filters) set(URL_KEYS.filters, JSON.stringify(sortedObject(state.filters)))
  if (state.density) set(URL_KEYS.density, DENSITY_URL[state.density])
  if (url.columns && url.columns.length > 0) set(URL_KEYS.columns, url.columns.join(','))
  if (url.view) set(URL_KEYS.view, url.view)
  return params
}

// --- Columns -----------------------------------------------------------

/** Column ids in display order: `order` first (known ids only), then the rest as defined. */
export function orderedIds(all: string[], order?: string[]) {
  const known = new Set(all)
  const head = (order ?? []).filter((id) => known.has(id))
  const seen = new Set(head)
  return [...head, ...all.filter((id) => !seen.has(id))]
}

/** Moves `id` one place left (-1) or right (+1) among `ids`. */
export function moveId(ids: string[], id: string, delta: -1 | 1) {
  const index = ids.indexOf(id)
  const target = index + delta
  if (index < 0 || target < 0 || target >= ids.length) return ids
  const next = [...ids]
  next.splice(index, 1)
  next.splice(target, 0, id)
  return next
}

/** Moves `id` to the position of `overId` (drag and drop). */
export function moveIdTo(ids: string[], id: string, overId: string) {
  const from = ids.indexOf(id)
  const to = ids.indexOf(overId)
  if (from < 0 || to < 0 || from === to) return ids
  const next = [...ids]
  next.splice(from, 1)
  next.splice(to, 0, id)
  return next
}

/**
 * Visible column ids in order: pinned columns first (in pin order),
 * then the others; hidden ones left out. `locked` ids (the primary
 * column) are never hidden.
 */
export function visibleIds(
  all: string[],
  state: Pick<ViewState, 'order' | 'hidden' | 'pinned'>,
  locked: string[] = []
) {
  const hidden = new Set((state.hidden ?? []).filter((id) => !locked.includes(id)))
  const ordered = orderedIds(all, state.order).filter((id) => !hidden.has(id))
  const pinned = (state.pinned ?? []).filter((id) => ordered.includes(id))
  return [...pinned, ...ordered.filter((id) => !pinned.includes(id))]
}

/** The visible list the URL carries, or nothing when it equals the default. */
export function columnsForUrl(
  all: string[],
  defaults: Pick<ViewState, 'hidden'>,
  state: Pick<ViewState, 'order' | 'hidden' | 'pinned'>,
  locked: string[] = []
) {
  const current = visibleIds(all, { order: state.order, hidden: state.hidden }, locked)
  const initial = visibleIds(all, { hidden: defaults.hidden }, locked)
  return current.join(',') === initial.join(',') ? undefined : current
}

/** The order and hidden lists that a visible list from the URL stands for. */
export function stateFromColumns(all: string[], visible: string[], locked: string[] = []) {
  const shown = visible.filter((id) => all.includes(id))
  for (const id of locked) if (!shown.includes(id)) shown.unshift(id)
  const hidden = all.filter((id) => !shown.includes(id))
  return {
    order: [...shown, ...hidden],
    ...(hidden.length > 0 && { hidden }),
  }
}

// --- Rows --------------------------------------------------------------

/** Lower case without accents and extra spaces ("Élok  Nur" → "elok nur"). */
export function fold(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' })

/** Compares two cell values; empty values sort last whatever the direction (handled by the caller). */
export function compareValues(a: CellValue, b: CellValue) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return collator.compare(String(a ?? ''), String(b ?? ''))
}

export const isEmptyValue = (value: CellValue) =>
  value === null || value === undefined || value === ''

/**
 * Sorts rows by the sort entries (empty values last in both
 * directions). TanStack's sorted row model uses `compareValues` per
 * column; this is the same order for the phone cards and the tests.
 */
export function sortRows<Row>(rows: Row[], columns: LogicColumn<Row>[], sort: SortEntry[] = []) {
  const byId = new Map(columns.map((column) => [column.id, column]))
  const entries = sort.filter((entry) => byId.get(entry.id)?.value)
  if (entries.length === 0) return rows
  return rows
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      for (const entry of entries) {
        const value = byId.get(entry.id)!.value!
        const a = value(left.row)
        const b = value(right.row)
        if (isEmptyValue(a) !== isEmptyValue(b)) return isEmptyValue(a) ? 1 : -1
        const result = compareValues(a, b)
        if (result !== 0) return entry.desc ? -result : result
      }
      return left.index - right.index
    })
    .map((item) => item.row)
}

/** A date (ISO date or timestamp) as `YYYY-MM-DD` in WIB (D-165). */
export function jakartaDate(value: CellValue): string | null {
  if (typeof value !== 'string' || value.length < 10) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function numberOf(text: string | undefined) {
  if (text === undefined || text.trim() === '') return undefined
  const number = Number(text.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(number) ? number : undefined
}

/** Whether one row passes one column filter. */
export function matchesFilter<Row>(row: Row, column: LogicColumn<Row>, filter: FilterValue) {
  const kind = column.filter?.kind
  if (!kind) return true
  if (kind === 'select' || kind === 'multi') {
    if (!Array.isArray(filter) || filter.length === 0) return true
    const raw = column.filterValue ? column.filterValue(row) : column.value?.(row)
    const values = (Array.isArray(raw) ? raw : [raw]).map((value) => String(value ?? ''))
    return values.some((value) => filter.includes(value))
  }
  if (kind === 'boolean') {
    if (typeof filter !== 'boolean') return true
    return Boolean(column.value?.(row)) === filter
  }
  if (kind === 'text') {
    if (typeof filter !== 'string') return true
    return fold(String(column.value?.(row) ?? '')).includes(fold(filter))
  }
  if (typeof filter !== 'object' || Array.isArray(filter)) return true
  if (kind === 'date') {
    const date = jakartaDate(column.value?.(row))
    if (date === null) return false
    if (filter.from && date < filter.from) return false
    if (filter.to && date > filter.to) return false
    return true
  }
  // number
  const value = column.value?.(row)
  if (typeof value !== 'number') return false
  const min = numberOf(filter.from)
  const max = numberOf(filter.to)
  if (min !== undefined && value < min) return false
  if (max !== undefined && value > max) return false
  return true
}

/** Whether a row contains every word of the search (any searchable column). */
export function matchesSearch<Row>(row: Row, columns: LogicColumn<Row>[], search: string) {
  const words = fold(search).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const text = fold(
    columns
      .filter((column) => column.searchable !== false && column.value)
      .map((column) => {
        const value = column.value!(row)
        return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
      })
      .join(' ')
  )
  return words.every((word) => text.includes(word))
}

/** Rows that pass the search and every filter. */
export function filterRows<Row>(rows: Row[], columns: LogicColumn<Row>[], state: ViewState) {
  const byId = new Map(columns.map((column) => [column.id, column]))
  const filters = Object.entries(state.filters ?? {}).filter(([id]) => byId.get(id)?.filter)
  const search = state.search ?? ''
  if (filters.length === 0 && search.trim() === '') return rows
  return rows.filter(
    (row) =>
      matchesSearch(row, columns, search) &&
      filters.every(([id, filter]) => matchesFilter(row, byId.get(id)!, filter))
  )
}

/** Active filters of known columns (for the chips and the count). */
export function activeFilters<Row>(columns: LogicColumn<Row>[], state: ViewState) {
  const known = new Set(columns.filter((column) => column.filter).map((column) => column.id))
  return Object.entries(state.filters ?? {}).filter(([id]) => known.has(id))
}

// --- Selection ---------------------------------------------------------

/** Ids from `anchor` to `target` in the shown order (Shift+click, Shift+X). */
export function rangeBetween(ids: string[], anchor: string, target: string) {
  const from = ids.indexOf(anchor)
  const to = ids.indexOf(target)
  if (from < 0 || to < 0) return [target]
  const [start, end] = from <= to ? [from, to] : [to, from]
  return ids.slice(start, end + 1)
}

/** Selected ids that are still shown (a filter may hide selected rows). */
export function selectedShown(selected: ReadonlySet<string>, shownIds: string[]) {
  return shownIds.filter((id) => selected.has(id))
}

/** "all", "some" or "none" of the shown rows selected (header checkbox). */
export function selectionState(selected: ReadonlySet<string>, shownIds: string[]) {
  const count = selectedShown(selected, shownIds).length
  if (count === 0) return 'none' as const
  return count === shownIds.length ? ('all' as const) : ('some' as const)
}

/** Sort after a header click: plain click replaces, Shift adds (max 3); asc → desc → off. */
export function nextSort(sort: SortEntry[] = [], id: string, additive: boolean): SortEntry[] {
  const current = sort.find((entry) => entry.id === id)
  const toggled: SortEntry | null = !current
    ? { id, desc: false }
    : current.desc
      ? null
      : { id, desc: true }
  if (!additive) return toggled ? [toggled] : []
  const rest = sort.filter((entry) => entry.id !== id)
  if (!toggled) return rest
  const index = sort.findIndex((entry) => entry.id === id)
  if (index >= 0) {
    const next = [...sort]
    next[index] = toggled
    return next
  }
  return [...rest, toggled].slice(-LIMITS.sort)
}
