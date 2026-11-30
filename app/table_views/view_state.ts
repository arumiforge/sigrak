/**
 * The state of a saved table view (UX-05, interaction-patterns.md "Data
 * tables"): what the shared data table restores when a person picks the
 * view. The browser sends it as JSON; it is untrusted input, so the
 * server keeps only the known keys, checks every id and value, caps the
 * lists and refuses a view that is still too large. The data table's
 * own parser (inertia/components/data_table/table_state.ts) reads the
 * same shape from the URL.
 *
 * Column ids are the table's own column ids (`name`, `status`, …); a
 * column the table no longer has is simply ignored by the browser.
 */

export const DENSITIES = ['comfortable', 'standard', 'compact'] as const
export type Density = (typeof DENSITIES)[number]

export type FilterValue = string | boolean | string[] | { from?: string; to?: string }

export interface ViewState {
  search?: string
  sort?: { id: string; desc: boolean }[]
  filters?: Record<string, FilterValue>
  hidden?: string[]
  order?: string[]
  sizes?: Record<string, number>
  pinned?: string[]
  density?: Density
}

export const LIMITS = {
  /** The stored JSON, in bytes. */
  bytes: 8192,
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

/** Text without control characters, trimmed and cut to `max`. */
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

function filterValue(value: unknown): FilterValue | undefined {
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

/**
 * The known parts of `input`, cleaned. Never throws: anything it does
 * not understand is dropped. Use `viewStateTooLarge` on the result.
 */
export function normaliseViewState(input: unknown): ViewState {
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
      const value = filterValue(raw)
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

/** Whether the cleaned view is still larger than the stored limit. */
export function viewStateTooLarge(state: ViewState) {
  return Buffer.byteLength(JSON.stringify(state), 'utf8') > LIMITS.bytes
}
