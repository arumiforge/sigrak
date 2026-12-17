/**
 * The Persetujuan inbox on the frontend (RS-77 part d, admin-panel.md
 * §8, §9, D-592): its tabs and their URL (`?tab=`, `?usulan=`), the
 * Darurat rows pinned on top, the per-row results of a bulk decision
 * (failed rows stay selected), and the "Setujui dengan nilai sekarang
 * berubah" payload. Pure (no React, no `~/` imports), so
 * tests/unit/console_approvals.spec.ts can load it.
 */

export const APPROVALS_PATH = '/persetujuan'
export const TAB_PARAM = 'tab'
export const SELECTED_PARAM = 'usulan'
/** The Sumber filter of Terjadwal (RS-88, D-594). */
export const SOURCE_PARAM = 'sumber'
/** Rejection reason length (D-568, D-592). */
export const NOTE_MAX = 500

export type ApprovalTab = 'menunggu' | 'terjadwal' | 'selesai' | 'usulan-saya'

export const OWNER_TABS: readonly ApprovalTab[] = [
  'menunggu',
  'terjadwal',
  'selesai',
  'usulan-saya',
]
/** Staff other than Pemilik see their own usulan only (§9). */
export const STAFF_TABS: readonly ApprovalTab[] = ['usulan-saya']

/**
 * Where a scheduled change came from (RS-88, D-594): the console or a
 * school (Pengaturan sekolah). `semua` is the default and needs no
 * parameter.
 */
export type ApprovalSource = 'semua' | 'konsol' | 'sekolah'
export const SOURCES: readonly ApprovalSource[] = ['semua', 'konsol', 'sekolah']

/** `RequestView.kind` (D-592). */
export type RequestKind =
  'setting' | 'feature' | 'text' | 'template' | 'role' | 'package' | 'layer' | 'mixed'

export type ContextLevel = 'global' | 'region' | 'school' | 'mixed'

export const KIND_ICON = {
  setting: 'settings',
  feature: 'switch',
  text: 'write',
  template: 'document',
  role: 'access',
  package: 'packages',
  layer: 'proposals',
  mixed: 'grid',
} as const satisfies Record<RequestKind, string>

export const CONTEXT_ICON = {
  global: 'globe',
  region: 'map',
  school: 'school',
  mixed: 'grid',
} as const satisfies Record<ContextLevel, string>

export type ApprovalResultStatus =
  'applied' | 'scheduled' | 'rejected' | 'changed' | 'stale' | 'failed' | 'skipped'

/** One row of a bulk answer; its text comes from `console_approvals.results.<status>`. */
export type ApprovalResult = { id: number; status: ApprovalResultStatus }

const RESULT_STATUSES: readonly ApprovalResultStatus[] = [
  'applied',
  'scheduled',
  'rejected',
  'changed',
  'stale',
  'failed',
  'skipped',
]

/** Results that did not go through: the row stays selected with its reason. */
const FAILED: ReadonlySet<ApprovalResultStatus> = new Set(['changed', 'stale', 'failed', 'skipped'])

export const isFailedResult = (result: ApprovalResult) => FAILED.has(result.status)

/** The parts of a request this module reads (`RequestView`). */
export type RequestLike = {
  id: number
  status: string
  origin: string
  proposedByStaffId: number | null
  urgent?: boolean
  fingerprint?: string
  items: { moved: boolean; readable?: boolean }[]
}

const WAITING_STATUSES = new Set(['pending_owner', 'pending_principal'])

export const isWaiting = (request: Pick<RequestLike, 'status'>) =>
  WAITING_STATUSES.has(request.status)

export function tabsFor(canDecide: boolean): readonly ApprovalTab[] {
  return canDecide ? OWNER_TABS : STAFF_TABS
}

function searchOf(url: string) {
  const query = url.indexOf('?')
  return new URLSearchParams(query === -1 ? '' : url.slice(query + 1).split('#')[0])
}

function pathOf(url: string) {
  return url.split('?')[0].split('#')[0]
}

/** The open tab from `?tab=`, else the request's own tab, else the first one. */
export function tabOf(
  url: string,
  tabs: readonly ApprovalTab[],
  fallback: ApprovalTab | null = null
): ApprovalTab {
  const raw = searchOf(url).get(TAB_PARAM)
  const asked = tabs.find((tab) => tab === raw)
  if (asked) return asked
  if (fallback && tabs.includes(fallback)) return fallback
  return tabs[0]
}

/** `?usulan=<id>` as a positive whole number, else null. */
export function selectedOf(url: string): number | null {
  const raw = searchOf(url).get(SELECTED_PARAM)
  if (!raw || !/^\d+$/.test(raw)) return null
  const id = Number(raw)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

/** The same URL with one parameter set (or removed with null); other parameters stay. */
export function withParam(url: string, key: string, value: string | null) {
  const search = searchOf(url)
  if (value === null) search.delete(key)
  else search.set(key, value)
  const query = search.toString()
  return query ? `${pathOf(url)}?${query}` : pathOf(url)
}

/** Another tab; the first tab needs no parameter, an open detail closes and the Sumber filter resets. */
export function approvalTabHref(url: string, tab: ApprovalTab, tabs: readonly ApprovalTab[]) {
  const closed = withParam(withParam(url, SELECTED_PARAM, null), SOURCE_PARAM, null)
  return withParam(closed, TAB_PARAM, tab === tabs[0] ? null : tab)
}

/** A change a school sent (Pengaturan sekolah), listed for Pemilik on Terjadwal (D-594). */
export const isSchoolRequest = (request: Pick<RequestLike, 'origin'>) => request.origin === 'school'

/** Whether a list holds school rows: only then the Sumber filter shows. */
export function hasSchoolRows(rows: readonly Pick<RequestLike, 'origin'>[]) {
  return rows.some(isSchoolRequest)
}

/** `?sumber=` as a known source, else `semua`. */
export function sourceOf(url: string): ApprovalSource {
  const raw = searchOf(url).get(SOURCE_PARAM)
  return SOURCES.find((source) => source === raw) ?? 'semua'
}

/** The same URL with another source; `semua` drops the parameter, an open detail closes. */
export function sourceHref(url: string, source: ApprovalSource) {
  const closed = withParam(url, SELECTED_PARAM, null)
  return withParam(closed, SOURCE_PARAM, source === 'semua' ? null : source)
}

/** The rows of one source: Konsol is every row a school did not send. */
export function bySource<T extends Pick<RequestLike, 'origin'>>(
  rows: readonly T[],
  source: ApprovalSource
): T[] {
  if (source === 'sekolah') return rows.filter(isSchoolRequest)
  if (source === 'konsol') return rows.filter((row) => !isSchoolRequest(row))
  return [...rows]
}

/** Rows per source, for the counts on the filter. */
export function sourceCounts(rows: readonly Pick<RequestLike, 'origin'>[]) {
  const school = rows.filter(isSchoolRequest).length
  return { semua: rows.length, konsol: rows.length - school, sekolah: school }
}

/**
 * The ids the bulk bar may act on: waiting console usulan only. A school
 * row is never pending for Pemilik and never joins a bulk selection
 * (D-594), even if a list sent one by mistake.
 */
/**
 * Who sent a request, as the console shows it. A school row has no
 * person's name (the console never shows school user names, D-594), so
 * the school stands in; anything else without a name is unknown.
 */
export function proposerOf(request: {
  origin: string
  proposedByName?: string | null
  school?: { name: string } | null
}): { kind: 'person' | 'school'; name: string | null } | { kind: 'unknown' } {
  if (request.proposedByName) return { kind: 'person', name: request.proposedByName }
  if (isSchoolRequest(request)) return { kind: 'school', name: request.school?.name || null }
  return { kind: 'unknown' }
}

export function bulkIds(
  ids: readonly number[],
  waiting: readonly Pick<RequestLike, 'id' | 'origin'>[]
): number[] {
  return ids.filter((id) =>
    waiting.some((request) => request.id === id && !isSchoolRequest(request))
  )
}

export function selectHref(url: string, id: number | null) {
  return withParam(url, SELECTED_PARAM, id === null ? null : String(id))
}

/** The phone detail page of one usulan. */
export const approvalHref = (id: number) => `${APPROVALS_PATH}/${id}`

/**
 * Where a palette row goes (D-592): an usulan row (`/persetujuan/<id>`)
 * opens the detail page on phones and selects the row on laptops
 * (`/persetujuan?usulan=<id>`, which opens the side sheet).
 */
export function paletteHref(href: string, desktop: boolean) {
  const match = /^\/persetujuan\/(\d+)$/.exec(href)
  if (!match || !desktop) return href
  return `${APPROVALS_PATH}?${SELECTED_PARAM}=${match[1]}`
}

/** Darurat rows on top, the rest in the server's order (§9). */
export function pinUrgent<T extends { urgent?: boolean }>(rows: readonly T[]): T[] {
  return [...rows.filter((row) => row.urgent), ...rows.filter((row) => !row.urgent)]
}

/** `results` of the flash, kept only where well formed. */
export function resultsOf(raw: unknown): ApprovalResult[] | null {
  if (!Array.isArray(raw)) return null
  const out: ApprovalResult[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const { id, status } = entry as Record<string, unknown>
    if (typeof id !== 'number' || !Number.isSafeInteger(id)) continue
    if (!RESULT_STATUSES.includes(status as ApprovalResultStatus)) continue
    out.push({ id, status: status as ApprovalResultStatus })
  }
  return out
}

/** The failed results by request id, for the reason at each row. */
export function failedById(results: readonly ApprovalResult[] | null) {
  const map = new Map<number, ApprovalResult>()
  for (const result of results ?? []) if (isFailedResult(result)) map.set(result.id, result)
  return map
}

/**
 * The selection after a decision: the rows that failed stay selected
 * (D-592); without any result (the code was refused, the request did
 * not finish) every row stays.
 */
export function keepSelected(sent: readonly number[], results: readonly ApprovalResult[] | null) {
  if (!results || results.length === 0) return [...sent]
  const failed = failedById(results)
  const answered = new Set(results.map((result) => result.id))
  return sent.filter((id) => failed.has(id) || !answered.has(id))
}

/** Counts per outcome, for the screen-reader line after a batch. */
export function resultCounts(results: readonly ApprovalResult[] | null) {
  let done = 0
  let failed = 0
  for (const result of results ?? []) {
    if (isFailedResult(result)) failed += 1
    else done += 1
  }
  return { done, failed }
}

/** A waiting usulan with a value that changed after it was sent (§9 stale banner). */
export function isChanged(request: RequestLike) {
  return isWaiting(request) && request.items.some((item) => item.moved)
}

/**
 * An item the server can no longer read (`readable: false`), moved or not,
 * for example a key gone from the registry: the usulan cannot be applied,
 * so no approve is offered (approving would only close it); Pemilik rejects
 * or the proposer withdraws it. Only waiting usulan count: decided or
 * scheduled ones never show the banner.
 */
export function isUnreadable(request: RequestLike) {
  return isWaiting(request) && request.items.some((item) => item.readable === false)
}

/** The bulk answer's row for one request, if any. */
export function resultFor(results: readonly ApprovalResult[] | null | undefined, id: number) {
  return results?.find((result) => result.id === id) ?? null
}

/**
 * The `acceptChanged` entry of "Setujui dengan nilai sekarang berubah":
 * the request with the fingerprint of the comparison Pemilik saw; the
 * server keeps it waiting when the value moved again (D-592).
 */
export function acceptChangedOf(request: RequestLike) {
  if (!isChanged(request) || isUnreadable(request) || !request.fingerprint) return []
  return [{ id: request.id, fingerprint: request.fingerprint }]
}

/** The proposer takes back their own waiting usulan; layer usulan are withdrawn on Usulan wilayah. */
export function canWithdraw(request: RequestLike, staffId: number) {
  return request.origin !== 'layer' && isWaiting(request) && request.proposedByStaffId === staffId
}

/** Pemilik or the proposer cancels a scheduled change (D-592, no code). */
export function canCancelSchedule(request: RequestLike, staffId: number, canDecide: boolean) {
  return (
    request.origin !== 'layer' &&
    request.status === 'scheduled' &&
    (canDecide || request.proposedByStaffId === staffId)
  )
}

/** Why a rejection reason cannot be sent yet, or null when it can (1–500 characters). */
export function noteProblem(note: string): 'required' | 'too_long' | null {
  const length = note.trim().length
  if (length === 0) return 'required'
  if (length > NOTE_MAX) return 'too_long'
  return null
}

/** Six digits, spaces ignored. */
export const codeOf = (raw: string) => raw.replace(/\s+/g, '')
export const isCodeComplete = (raw: string) => /^\d{6}$/.test(codeOf(raw))

export type RequestLists<T> = { waiting: T[]; scheduled: T[]; decided: T[]; mine: T[] }

/** The tab a request is listed in, the inbox tabs before Usulan saya. */
export function tabOfRequest<T extends { id: number }>(
  id: number | null,
  lists: RequestLists<T>,
  tabs: readonly ApprovalTab[]
): ApprovalTab | null {
  if (id === null) return null
  const order: [ApprovalTab, T[]][] = [
    ['menunggu', lists.waiting],
    ['terjadwal', lists.scheduled],
    ['selesai', lists.decided],
    ['usulan-saya', lists.mine],
  ]
  for (const [tab, rows] of order) {
    if (tabs.includes(tab) && rows.some((row) => row.id === id)) return tab
  }
  return null
}

/** The request with this id in any list (it moves from Menunggu to Selesai after a decision). */
export function findRequest<T extends { id: number }>(id: number | null, lists: RequestLists<T>) {
  if (id === null) return null
  for (const rows of [lists.waiting, lists.scheduled, lists.decided, lists.mine]) {
    const found = rows.find((row) => row.id === id)
    if (found) return found
  }
  return null
}
