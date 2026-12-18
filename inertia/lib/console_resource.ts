/**
 * Resource detail pages and logs of RS-77 part c (admin-panel.md §6,
 * §10, D-565, D-591): the fixed tabs carried in `?tab=`, the activity
 * page and its detail, the Riwayat versi list and its compare, and the
 * central log's filters as a query and as a saved view. The server
 * sends the props (task RS-77, "Part c contract"); this file reads them
 * with safe fallbacks, so a page sent without one still draws. Only
 * plain code, so the unit tests load this file in Node.
 */

import type { SettingField } from '../components/settings_editor/settings_draft.js'

/* ----------------------------------------------------------------------
 * Tabs
 * -------------------------------------------------------------------- */

export const TAB_PARAM = 'tab'
export const PAGE_PARAM = 'halaman'
export const COMPARE_PARAM = 'banding'

/** The tabs a resource page may have, in the order they show. */
export const TAB_KEYS = ['ringkasan', 'pengaturan', 'aktivitas', 'riwayat-versi'] as const
export type TabKey = (typeof TAB_KEYS)[number]

export const FIRST_TAB: TabKey = 'ringkasan'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const stringOrNull = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)
const numberOrNull = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : null
const whole = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : fallback

export function isTabKey(value: unknown): value is TabKey {
  return typeof value === 'string' && (TAB_KEYS as readonly string[]).includes(value)
}

/**
 * The tabs the page shows: known keys in the fixed order, Ringkasan
 * always first (the server leaves out a tab the person may not open).
 */
export function tabsOf(raw: unknown): TabKey[] {
  const given = Array.isArray(raw) ? raw.filter(isTabKey) : []
  return TAB_KEYS.filter((key) => key === FIRST_TAB || given.includes(key))
}

/** The open tab; an unknown or hidden one falls back to Ringkasan (D-591). */
export function tabOf(raw: unknown, tabs: readonly TabKey[]): TabKey {
  return isTabKey(raw) && tabs.includes(raw) ? raw : FIRST_TAB
}

/** The lang key of a tab's name: `console_resource.tabs.riwayat_versi`. */
export function tabLabelKey(tab: TabKey) {
  return `console_resource.tabs.${tab.replace(/-/g, '_')}`
}

function splitUrl(url: string) {
  const [pathAndQuery, hash = ''] = url.split('#')
  const [path, query = ''] = pathAndQuery.split('?')
  return { path, params: new URLSearchParams(query), hash: hash ? `#${hash}` : '' }
}

function joinUrl(path: string, params: URLSearchParams, hash = '') {
  const query = params.toString()
  return `${path}${query ? `?${query}` : ''}${hash}`
}

/**
 * The same page on another tab: `?tab=` set (left out for Ringkasan),
 * the tab's own paging and compare dropped, every other parameter
 * (`konteks`) kept.
 *
 *   tabHref('/sekolah/12?konteks=global&halaman=3&tab=aktivitas', 'riwayat-versi')
 *     → '/sekolah/12?konteks=global&tab=riwayat-versi'
 */
export function tabHref(url: string, tab: TabKey): string {
  const { path, params } = splitUrl(url)
  params.delete(TAB_PARAM)
  params.delete(PAGE_PARAM)
  params.delete(COMPARE_PARAM)
  if (tab !== FIRST_TAB) params.set(TAB_PARAM, tab)
  return joinUrl(path, params)
}

/** A page of a paged list on the same URL (`?halaman=`, left out for page 1). */
export function pageHref(url: string, page: number): string {
  const { path, params } = splitUrl(url)
  params.delete(PAGE_PARAM)
  if (page > 1) params.set(PAGE_PARAM, String(page))
  return joinUrl(path, params)
}

/* ----------------------------------------------------------------------
 * Activity
 * -------------------------------------------------------------------- */

export type ChangeLevel = 'global' | 'region' | 'school'
const LEVELS: readonly ChangeLevel[] = ['global', 'region', 'school']

export type ActivityEntry = {
  id: number
  at: string
  staff: string | null
  action: string
  actionLabel: string
  subjectType: string
  subjectId: string
  subjectName: string | null
  schoolName: string | null
  level: ChangeLevel | null
  summary: string | null
  hasDetail: boolean
}

export type ActivityPage = {
  entries: ActivityEntry[]
  page: number
  lastPage: number
  total: number
}

/** One log row from the server, or null when it does not fit. */
export function activityEntryOf(raw: unknown): ActivityEntry | null {
  if (!isRecord(raw)) return null
  const id = numberOrNull(raw.id)
  if (id === null || typeof raw.at !== 'string' || typeof raw.action !== 'string') return null
  return {
    id,
    at: raw.at,
    staff: stringOrNull(raw.staff),
    action: raw.action,
    actionLabel: stringOrNull(raw.actionLabel) ?? raw.action,
    subjectType: typeof raw.subjectType === 'string' ? raw.subjectType : '',
    subjectId:
      typeof raw.subjectId === 'string' || typeof raw.subjectId === 'number'
        ? String(raw.subjectId)
        : '',
    subjectName: stringOrNull(raw.subjectName),
    schoolName: stringOrNull(raw.schoolName),
    level: LEVELS.includes(raw.level as ChangeLevel) ? (raw.level as ChangeLevel) : null,
    summary: stringOrNull(raw.summary),
    hasDetail: raw.hasDetail === true,
  }
}

/** The `activity` prop; anything malformed is dropped, paging kept sane. */
export function activityPageOf(raw: unknown): ActivityPage {
  if (!isRecord(raw)) return { entries: [], page: 1, lastPage: 1, total: 0 }
  const entries = Array.isArray(raw.entries)
    ? raw.entries.map(activityEntryOf).filter((entry): entry is ActivityEntry => entry !== null)
    : []
  const lastPage = Math.max(1, whole(raw.lastPage, 1))
  const page = Math.min(lastPage, Math.max(1, whole(raw.page, 1)))
  return { entries, page, lastPage, total: whole(raw.total, entries.length) }
}

export type ActivityItem = {
  label: string
  target: string
  old: string | null
  new: string | null
  secret: boolean
  versionId: number | null
  restorable: boolean
  restoreHref: string | null
}

export type ActivityDetail = {
  entry: ActivityEntry
  approver: string | null
  requestId: number | null
  requestHref: string | null
  items: ActivityItem[]
  details: string | null
}

/** Only links on this site may be followed or posted to. */
const localHref = (value: unknown) =>
  typeof value === 'string' &&
  value.startsWith('/') &&
  !value.startsWith('//') &&
  // A control character or a backslash can turn the path into another host in some browsers.
  // eslint-disable-next-line no-control-regex
  !/[\u0000-\u001f\\]/.test(value)
    ? value
    : null

/**
 * `GET /log-aktivitas/:id` read safely. A secret never shows a value or
 * a restore, whatever the server sent (D-591).
 */
export function activityDetailOf(raw: unknown): ActivityDetail | null {
  if (!isRecord(raw)) return null
  const entry = activityEntryOf(raw.entry)
  if (!entry) return null
  const items = Array.isArray(raw.items)
    ? raw.items.filter(isRecord).map((item): ActivityItem => {
        const secret = item.secret === true
        const restoreHref = secret ? null : localHref(item.restoreHref)
        return {
          label: typeof item.label === 'string' ? item.label : '',
          target: typeof item.target === 'string' ? item.target : '',
          old: secret ? null : stringOrNull(item.old),
          new: secret ? null : stringOrNull(item.new),
          secret,
          versionId: numberOrNull(item.versionId),
          restorable: !secret && item.restorable === true && restoreHref !== null,
          restoreHref,
        }
      })
    : []
  return {
    entry,
    approver: stringOrNull(raw.approver),
    requestId: numberOrNull(raw.requestId),
    requestHref: localHref(raw.requestHref),
    items,
    details: stringOrNull(raw.details),
  }
}

/** The detail URL of one log row (route `admin.activity_log.show`). */
export const activityDetailUrl = (id: number) => `/log-aktivitas/${id}`

/* ----------------------------------------------------------------------
 * Central log filters (query and saved views)
 * -------------------------------------------------------------------- */

export type LogContext = '' | ChangeLevel

export type LogFilters = {
  staff: number | null
  action: string
  from: string
  to: string
  school: number | null
  type: string
  context: LogContext
}

export const EMPTY_LOG_FILTERS: LogFilters = {
  staff: null,
  action: '',
  from: '',
  to: '',
  school: null,
  type: '',
  context: '',
}

/** Query names of the central log (Indonesian, as people see them). */
export const LOG_QUERY = {
  staff: 'staf',
  action: 'aksi',
  from: 'dari',
  to: 'sampai',
  school: 'sekolah',
  type: 'jenis',
  context: 'konteks-log',
} as const

export const LOG_PATH = '/log-aktivitas'

/** The saved-view table key of the central log (part c contract). */
export const LOG_TABLE_KEY = 'console.activity_log'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const positiveId = (value: unknown) => {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  return typeof number === 'number' && Number.isInteger(number) && number > 0 ? number : null
}
const text = (value: unknown, max = 100) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''
const dateText = (value: unknown) => (typeof value === 'string' && DATE.test(value) ? value : '')
const contextOf = (value: unknown): LogContext =>
  LEVELS.includes(value as ChangeLevel) ? (value as ChangeLevel) : ''

/** The `filters` prop read safely. */
export function logFiltersOf(raw: unknown): LogFilters {
  if (!isRecord(raw)) return { ...EMPTY_LOG_FILTERS }
  return {
    staff: positiveId(raw.staff),
    action: text(raw.action),
    from: dateText(raw.from),
    to: dateText(raw.to),
    school: positiveId(raw.school),
    type: text(raw.type),
    context: contextOf(raw.context),
  }
}

/** How many filters are set (the dates count as one). */
export function activeLogFilterCount(filters: LogFilters): number {
  return [
    filters.staff !== null,
    filters.action !== '',
    filters.from !== '' || filters.to !== '',
    filters.school !== null,
    filters.type !== '',
    filters.context !== '',
  ].filter(Boolean).length
}

/** The central log's URL for the filters and a page; empty filters are left out. */
export function logHref(filters: LogFilters, page = 1): string {
  const params = new URLSearchParams()
  if (filters.staff !== null) params.set(LOG_QUERY.staff, String(filters.staff))
  if (filters.action) params.set(LOG_QUERY.action, filters.action)
  if (filters.from) params.set(LOG_QUERY.from, filters.from)
  if (filters.to) params.set(LOG_QUERY.to, filters.to)
  if (filters.school !== null) params.set(LOG_QUERY.school, String(filters.school))
  if (filters.type) params.set(LOG_QUERY.type, filters.type)
  if (filters.context) params.set(LOG_QUERY.context, filters.context)
  if (page > 1) params.set(PAGE_PARAM, String(page))
  return joinUrl(LOG_PATH, params)
}

/** Filter values as a saved view keeps them (the data table's `ViewState.filters`). */
export type LogViewState = {
  filters?: Record<string, string | { from?: string; to?: string }>
}

/** The filters as a saved-view state; ids follow the query names. */
export function logViewStateOf(filters: LogFilters): LogViewState {
  const values: Record<string, string | { from?: string; to?: string }> = {}
  if (filters.staff !== null) values[LOG_QUERY.staff] = String(filters.staff)
  if (filters.action) values[LOG_QUERY.action] = filters.action
  if (filters.from || filters.to) {
    values.waktu = {
      ...(filters.from && { from: filters.from }),
      ...(filters.to && { to: filters.to }),
    }
  }
  if (filters.school !== null) values[LOG_QUERY.school] = String(filters.school)
  if (filters.type) values[LOG_QUERY.type] = filters.type
  if (filters.context) values[LOG_QUERY.context] = filters.context
  return Object.keys(values).length > 0 ? { filters: values } : {}
}

/** A saved view's state back as filters; unknown or broken values are ignored. */
export function logFiltersOfView(state: unknown): LogFilters {
  const values = isRecord(state) && isRecord(state.filters) ? state.filters : {}
  const range = isRecord(values.waktu) ? values.waktu : {}
  return {
    staff: positiveId(values[LOG_QUERY.staff]),
    action: text(values[LOG_QUERY.action]),
    from: dateText(range.from),
    to: dateText(range.to),
    school: positiveId(values[LOG_QUERY.school]),
    type: text(values[LOG_QUERY.type]),
    context: contextOf(values[LOG_QUERY.context]),
  }
}

export function sameLogFilters(a: LogFilters, b: LogFilters) {
  return logHref(a) === logHref(b)
}

/* ----------------------------------------------------------------------
 * Riwayat versi
 * -------------------------------------------------------------------- */

export type VersionState = 'applied' | 'waiting' | 'scheduled'
const VERSION_STATES: readonly VersionState[] = ['applied', 'waiting', 'scheduled']

export type Version = {
  number: number | null
  at: string
  staff: string | null
  approver: string | null
  changeCount: number
  /** The names of the settings the version changes, A–Z, at most three (RS-87). */
  labels: string[]
  /** How many more settings it changes beyond `labels`. */
  moreCount: number
  state: VersionState
  requestId: number | null
  versionId: number | null
  restoreHref: string | null
}

export type CompareRow = { label: string; a: string | null; b: string | null; secret: boolean }

export type VersionHistory = {
  versions: Version[]
  compare: { a: number; b: number; rows: CompareRow[] } | null
}

function versionOf(raw: unknown): Version | null {
  if (!isRecord(raw) || typeof raw.at !== 'string') return null
  const state = VERSION_STATES.includes(raw.state as VersionState)
    ? (raw.state as VersionState)
    : 'applied'
  const number = state === 'applied' ? positiveId(raw.number) : null
  if (state === 'applied' && number === null) return null
  return {
    number,
    at: raw.at,
    staff: stringOrNull(raw.staff),
    approver: stringOrNull(raw.approver),
    changeCount: whole(raw.changeCount, 0),
    labels: (Array.isArray(raw.labels) ? raw.labels : []).filter(
      (label): label is string => typeof label === 'string' && label !== ''
    ),
    moreCount: whole(raw.moreCount, 0),
    state,
    requestId: numberOrNull(raw.requestId),
    versionId: numberOrNull(raw.versionId),
    // A version that is not in force yet has nothing to put back.
    restoreHref: state === 'applied' ? localHref(raw.restoreHref) : null,
  }
}

type Translate = (key: string, values?: Record<string, string | number>) => string

/**
 * What a version changes, by name: "A", "A dan B", "A, B, dan C", or
 * "A, B, C, dan 2 lainnya" (EYD V: a list of three or more takes a
 * comma before "dan"); only the count ("2 perubahan") when no names
 * came with it.
 */
export function versionChangesText(
  version: Pick<Version, 'labels' | 'moreCount' | 'changeCount'>,
  t: Translate
): string {
  const { labels, moreCount } = version
  if (labels.length === 0) {
    return t('console_resource.versions.changes', { count: version.changeCount })
  }
  if (moreCount > 0) {
    return t('console_resource.versions.names_more', { names: labels.join(', '), count: moreCount })
  }
  if (labels.length === 1) return labels[0]
  if (labels.length === 2) {
    return t('console_resource.versions.names_and', { first: labels[0], last: labels[1] })
  }
  return t('console_resource.versions.names_list', {
    names: labels.slice(0, -1).join(', '),
    last: labels[labels.length - 1],
  })
}

/**
 * The `versions` prop: waiting and scheduled ones first ("Belum
 * berlaku"), then the applied ones newest first.
 */
export function versionHistoryOf(raw: unknown): VersionHistory {
  if (!isRecord(raw)) return { versions: [], compare: null }
  const versions = (Array.isArray(raw.versions) ? raw.versions : [])
    .map(versionOf)
    .filter((version): version is Version => version !== null)
  const pending = versions.filter((version) => version.state !== 'applied')
  const applied = versions
    .filter((version) => version.state === 'applied')
    .sort((a, b) => (b.number ?? 0) - (a.number ?? 0))
  let compare: VersionHistory['compare'] = null
  if (isRecord(raw.compare)) {
    const a = positiveId(raw.compare.a)
    const b = positiveId(raw.compare.b)
    if (a !== null && b !== null && a !== b) {
      const rows = (Array.isArray(raw.compare.rows) ? raw.compare.rows : [])
        .filter(isRecord)
        .map((row): CompareRow => {
          const secret = row.secret === true
          return {
            label: typeof row.label === 'string' ? row.label : '',
            a: secret ? null : stringOrNull(row.a),
            b: secret ? null : stringOrNull(row.b),
            secret,
          }
        })
      compare = { a: Math.min(a, b), b: Math.max(a, b), rows }
    }
  }
  return { versions: [...pending, ...applied], compare }
}

/** Whether an usulan for the resource waits; restoring is blocked then (§17). */
export function hasPendingVersion(history: VersionHistory) {
  return history.versions.some((version) => version.state !== 'applied')
}

/**
 * The compare URL on the Riwayat versi tab: `?tab=riwayat-versi&banding=a,b`,
 * the lower number first; null unless two different versions are given.
 */
export function compareHref(url: string, a: number, b: number): string | null {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1 || a === b) return null
  const { path, params } = splitUrl(url)
  params.delete(PAGE_PARAM)
  params.set(TAB_PARAM, 'riwayat-versi')
  params.set(COMPARE_PARAM, `${Math.min(a, b)},${Math.max(a, b)}`)
  return joinUrl(path, params)
}

/** The Riwayat versi tab without a compare. */
export function closeCompareHref(url: string): string {
  const { path, params } = splitUrl(url)
  params.delete(COMPARE_PARAM)
  return joinUrl(path, params)
}

/**
 * The picks for "Bandingkan" after one more tap: at most two, the
 * oldest pick dropped for a third, a second tap on one removes it.
 */
export function togglePick(picks: readonly number[], number: number): number[] {
  if (picks.includes(number)) return picks.filter((pick) => pick !== number)
  return [...picks, number].slice(-2)
}

/* ----------------------------------------------------------------------
 * Pengaturan tab (Sekolah)
 * -------------------------------------------------------------------- */

/**
 * The `settings` prop of a school's Pengaturan tab (part c contract,
 * D-591): `groups` and `fields` exactly as /pengaturan gets them,
 * limited to entries a school can hold, and the full Pengaturan page in
 * this school's context. The tab only shows them; changes are made on
 * that page, the one place settings change.
 */
export type ResourceSettingsPayload = {
  groups: { key: string; label: string }[]
  fields: SettingField[]
  editHref: string
}

/** Where "Ubah di Pengaturan" goes: only a path on this site, else no button. */
export function resourceSettingsHrefOf(raw: unknown): string | null {
  return isRecord(raw) ? localHref(raw.editHref) : null
}
