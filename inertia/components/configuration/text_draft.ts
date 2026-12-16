/**
 * Pure parts of the Teks dan istilah console (RS-75 part b, D-581,
 * D-583, admin-panel.md §13): the row and filter shapes the controller
 * sends, the text as the server stores it, the placeholders a text must
 * keep, the list URL and the body of a proposal. No React here, so the
 * unit tests load it as it is.
 */

import type { SourceView } from '~/lib/console_context'

/** Where a key's text shows, from its namespace. */
export type TextArea = 'app' | 'admin' | 'site' | 'shared'

/** An override's state; null when the key has no Global override. */
export type TextStatus = 'active' | 'default_changed' | 'orphaned'

/** One row of `GET /teks-istilah` (`rows`). */
export type TextRow = {
  key: string
  area: TextArea
  namespace: string
  /** The lang-file text; null for an orphaned override (the key is gone). */
  defaultText: string | null
  /** The Global override's text, or null. */
  globalText: string | null
  status: TextStatus | null
  /** A school may replace this term in Pengaturan sekolah (registry `term`). */
  isTerm: boolean
  /** The `{placeholder}` names of the default text, in order. */
  placeholders: string[]
  /** The text in force for the console context (RS-77). */
  contextText?: string | null
  /** Where that text comes from for the console context. */
  contextSource?: SourceView | null
  /**
   * The row may change at the console context (a Sekolah: a term of the
   * school's own level, the text right and no open request; RS-83 part b).
   */
  contextEditable?: boolean
  /** Why it may not change there; null when it may (or at Nasional). */
  contextReason?: ContextReason | null
  /** The school's own override at a Sekolah context, any status; null without one. */
  schoolText?: string | null
  schoolStatus?: TextStatus | null
  /** What applies at the school after "Kembalikan ke nilai turunan". */
  parentText?: string | null
  parentSource?: SourceView | null
  /** An open request on this key at the context's school. */
  pendingRequestId?: number | null
}

/** Why a text cannot change at the console context (part b contract). */
export type ContextReason =
  'national_only' | 'no_region_level' | 'other_level' | 'pending' | 'no_power' | 'out_of_scope'

export const CONTEXT_REASONS: readonly ContextReason[] = [
  'national_only',
  'no_region_level',
  'other_level',
  'pending',
  'no_power',
  'out_of_scope',
]

/** The `context` prop: the level the page shows and its `?konteks=` value. */
export type TextContext = { level: 'global' | 'region' | 'school'; param: string }

export type TextFilters = {
  q: string
  area: TextArea | '' | null
  namespace: string
  overridden: boolean
  flagged: boolean
  /** "Hanya istilah": only the keys the registry marks `term`. */
  terms: boolean
}

/** One problem of `POST /teks-istilah/periksa`, already in Indonesian. */
export type TextProblem = { rule: string; message: string }

/** The shared `textPreview` prop while a console preview runs (D-583). */
export type TextPreview = { keys: string[]; expiresAt: string }

export const TEXTS_PATH = '/teks-istilah'
export const CHECK_PATH = '/teks-istilah/periksa'
export const PREVIEW_PATH = '/teks-istilah/pratinjau'
export const PREVIEW_END_PATH = '/teks-istilah/pratinjau/akhiri'

/** The longest text the server keeps (D-581); the form stops here before the checks. */
export const TEXT_MAX = 2000

export const TEXT_AREAS: readonly TextArea[] = ['app', 'admin', 'site', 'shared']

const PLACEHOLDER = /\{(\w+)\}/g

/** The text as the server stores it: uniform line endings, trimmed (D-581). */
export function normaliseText(value: string) {
  return value.replace(/\r\n?/g, '\n').trim()
}

/** The `{name}` placeholders of a text, each once, in order of first use. */
export function placeholdersOf(text: string): string[] {
  const names: string[] = []
  for (const match of text.matchAll(PLACEHOLDER)) {
    if (!names.includes(match[1])) names.push(match[1])
  }
  return names
}

/**
 * Placeholders the draft dropped and ones it added, against the
 * default's set (the server refuses both, D-581).
 */
export function placeholderGaps(expected: readonly string[], draft: string) {
  const used = placeholdersOf(draft)
  return {
    missing: expected.filter((name) => !used.includes(name)),
    extra: used.filter((name) => !expected.includes(name)),
  }
}

/** A text cut into plain parts and placeholders, for the chips of the preview. */
export type TextSegment = { kind: 'text'; value: string } | { kind: 'placeholder'; name: string }

export function segmentsOf(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  let last = 0
  for (const match of text.matchAll(PLACEHOLDER)) {
    const at = match.index ?? 0
    if (at > last) segments.push({ kind: 'text', value: text.slice(last, at) })
    segments.push({ kind: 'placeholder', name: match[1] })
    last = at + match[0].length
  }
  if (last < text.length) segments.push({ kind: 'text', value: text.slice(last) })
  return segments
}

/** How long the stored text would be; over `TEXT_MAX` the form refuses it. */
export function textLength(value: string) {
  return normaliseText(value).length
}

/** The text people read now: the active override, else the default. */
export function currentText(row: TextRow) {
  return row.status === 'active' && row.globalText !== null ? row.globalText : row.defaultText
}

/** "Teks bawaan berubah" or "Tidak dipakai lagi": the override waits for a look. */
export function isFlagged(row: TextRow) {
  return row.status === 'default_changed' || row.status === 'orphaned'
}

/** The editor's starting text: the override when there is one, else the default. */
export function initialDraftOf(row: TextRow) {
  return row.globalText ?? row.defaultText ?? ''
}

/**
 * Whether saving the draft would change anything. A flagged override
 * saved unchanged is a change: it is written again against the new
 * default (D-568). Saving the default text itself is the same as a
 * reset, so it only counts when there is an override to clear.
 */
export function draftChanges(row: TextRow, draft: string) {
  const text = normaliseText(draft)
  if (row.globalText === null) return text !== '' && text !== row.defaultText
  if (isFlagged(row)) return text !== ''
  return text !== '' && text !== row.globalText
}

/** Whether "Kembalikan ke teks bawaan" applies: there is an override to clear. */
export function canReset(row: TextRow) {
  return row.globalText !== null
}

/** Only console and public-site texts open on a real screen; app texts preview in the editor (D-583). */
export function previewsOnScreen(row: TextRow) {
  return row.area !== 'app' && row.defaultText !== null
}

/** The list URL for these filters and page (filters as the controller reads them). */
export function textsHref(filters: Partial<TextFilters>, page = 1) {
  const params = new URLSearchParams()
  const q = filters.q?.trim()
  if (q) params.set('q', q)
  if (filters.area) params.set('area', filters.area)
  if (filters.namespace) params.set('namespace', filters.namespace)
  if (filters.overridden) params.set('overridden', '1')
  if (filters.flagged) params.set('flagged', '1')
  if (filters.terms) params.set('terms', '1')
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${TEXTS_PATH}?${query}` : TEXTS_PATH
}

/** Whether any filter is set (for "Hapus filter" and the empty state). */
export function hasFilters(filters: Partial<TextFilters>) {
  return Boolean(
    filters.q?.trim() ||
    filters.area ||
    filters.namespace ||
    filters.overridden ||
    filters.flagged ||
    filters.terms
  )
}

/**
 * The body of `POST /teks-istilah`: one `text` item, null as the
 * value for a reset, the start time (WIB `datetime-local`) when set,
 * and the console context it is meant for (`konteks`) when not Nasional.
 */
export function proposalOf(key: string, draft: string | null, startsAt = '', konteks = '') {
  return {
    key,
    value: draft === null ? null : normaliseText(draft),
    ...(startsAt ? { starts_at: startsAt } : {}),
    ...(konteks && konteks !== 'global' ? { konteks } : {}),
  }
}

/* ----------------------------------------------------------------------
 * Texts at a console context (RS-83 part b, D-590)
 * -------------------------------------------------------------------- */

const LEVELS: readonly TextContext['level'][] = ['global', 'region', 'school']

/**
 * The `context` prop, else the level of the shared console context,
 * else Nasional: a page sent without it still draws (read-only below
 * Nasional, since rows then carry no `contextEditable`).
 */
export function textContextOf(
  raw: unknown,
  fallback: { kind: TextContext['level']; param: string } | null
): TextContext {
  if (typeof raw === 'object' && raw !== null) {
    const { level, param } = raw as Record<string, unknown>
    if (LEVELS.includes(level as TextContext['level']) && typeof param === 'string' && param) {
      return { level: level as TextContext['level'], param }
    }
  }
  return fallback
    ? { level: fallback.kind, param: fallback.param }
    : { level: 'global', param: 'global' }
}

/**
 * How a row behaves at the context: Nasional edits as before
 * (`national`); a Sekolah edits the row's school term when the server
 * says so (`school`); a school override that is no longer used there
 * (`schoolStatus: 'orphaned'`: its key is gone, or it is no longer a
 * term of the school's level, so it may still have a default text) can
 * only be cleared (`school_reset`); anything else is read-only with its
 * reason.
 */
export type RowMode =
  | { mode: 'national' }
  | { mode: 'school' }
  | { mode: 'school_reset' }
  | { mode: 'read_only'; reason: ContextReason | null }

export function rowModeOf(row: TextRow, level: TextContext['level']): RowMode {
  if (level === 'global') return { mode: 'national' }
  if (level === 'school' && row.contextEditable === true) {
    const orphaned = row.schoolStatus === 'orphaned' || row.defaultText === null
    if (orphaned) {
      if (schoolCanReset(row)) return { mode: 'school_reset' }
    } else {
      return { mode: 'school' }
    }
  }
  const reason = CONTEXT_REASONS.includes(row.contextReason as ContextReason)
    ? (row.contextReason as ContextReason)
    : level === 'region'
      ? 'no_region_level'
      : null
  return { mode: 'read_only', reason }
}

/** The school's own term waits for a look: its default changed, or its key is gone. */
export function schoolFlagged(row: TextRow) {
  return row.schoolStatus === 'default_changed' || row.schoolStatus === 'orphaned'
}

/** The text a Sekolah's editor starts from: its own term, else the one in force there. */
export function schoolInitialDraftOf(row: TextRow) {
  return row.schoolText ?? row.contextText ?? currentText(row) ?? ''
}

/** Whether the row opens an editor at the context (a school term to set, change or clear). */
export function opensAtContext(mode: RowMode) {
  return mode.mode === 'school' || mode.mode === 'school_reset'
}

/**
 * Whether saving at a Sekolah changes anything. With no term of its
 * own, "Atur untuk konteks ini" sets one even when it equals the text in
 * force (it then stays when the level above changes, as in the settings
 * editor, D-589). A flagged term saved unchanged is written again
 * against the new default (D-568).
 */
export function schoolDraftChanges(row: TextRow, draft: string) {
  const text = normaliseText(draft)
  if (text === '') return false
  if (row.schoolText === null || row.schoolText === undefined) return true
  if (schoolFlagged(row)) return true
  return text !== row.schoolText
}

/** "Kembalikan ke nilai turunan" applies: the school has a term of its own. */
export function schoolCanReset(row: TextRow) {
  return typeof row.schoolText === 'string'
}

/** Which hint sits above "Kembalikan ke nilai turunan" (texts.context.reset_hint*). */
export type ResetHint = 'orphaned' | 'named' | 'unknown' | 'plain'

/**
 * What the sheet at a Sekolah or Wilayah shows for a row: `open` the
 * draft field, `schoolText` the school's own term as text (reset-only),
 * `setHere` "Atur untuk konteks ini", the footer buttons (`reset`,
 * `cancelSet`, `save`), the placeholder chips and the reset hint. The
 * page draws exactly these, so the unit tests cover the sheet's
 * controls without a renderer. `setting` is the sheet's "Atur" state.
 */
export function contextControlsOf(row: TextRow, mode: RowMode, setting: boolean) {
  const editable = opensAtContext(mode)
  const resetOnly = mode.mode === 'school_reset'
  const ownTerm = schoolCanReset(row)
  const open = mode.mode === 'school' && setting
  const footer = editable && (ownTerm || open)
  let resetHint: ResetHint | null = null
  if (editable && ownTerm) {
    resetHint = resetOnly
      ? 'orphaned'
      : row.parentText
        ? parentNameOf(row.parentSource)
          ? 'named'
          : 'unknown'
        : 'plain'
  }
  return {
    editable,
    resetOnly,
    ownTerm,
    open,
    schoolText: resetOnly && typeof row.schoolText === 'string' && row.schoolText !== '',
    setHere: mode.mode === 'school' && !open,
    reset: footer && (ownTerm || resetOnly),
    cancelSet: footer && !ownTerm && !resetOnly,
    save: footer && !resetOnly,
    placeholders: !resetOnly && row.placeholders.length > 0 && row.defaultText !== null,
    resetHint,
  }
}

/**
 * At Nasional, an open request on the row's key: Pemilik's new request
 * replaces it (`replace`), anyone else's is refused as already open
 * (`open`). Null without one.
 */
export function nationalPendingNoteOf(row: TextRow, owner: boolean): 'replace' | 'open' | null {
  if (row.pendingRequestId === null || row.pendingRequestId === undefined) return null
  return owner ? 'replace' : 'open'
}

/**
 * What applies after a reset, from `parentSource`: the server's label
 * as the source badge shows it ("Ikut Nasional", "Ikut Profil
 * Jenjang", "Bawaan SIGRAK"); null when it does not say.
 */
export function parentNameOf(source: SourceView | null | undefined): string | null {
  const label = source?.label?.trim()
  return label ? label : null
}

/** The list page as the controller sends it: `rows` with `page`, `lastPage`, `total`, or a Lucid paginator. */
export type TextPage = { rows: TextRow[]; page: number; lastPage: number; total: number }

type PaginatorJson = {
  data: TextRow[]
  meta: { currentPage?: number; lastPage?: number; total?: number }
}

export function pageOf(props: {
  rows: TextRow[] | PaginatorJson
  page?: number
  lastPage?: number
  total?: number
}): TextPage {
  if (Array.isArray(props.rows)) {
    return {
      rows: props.rows,
      page: props.page ?? 1,
      lastPage: props.lastPage ?? 1,
      total: props.total ?? props.rows.length,
    }
  }
  const { data, meta } = props.rows
  return {
    rows: data,
    page: meta.currentPage ?? props.page ?? 1,
    lastPage: meta.lastPage ?? props.lastPage ?? 1,
    total: meta.total ?? props.total ?? data.length,
  }
}
