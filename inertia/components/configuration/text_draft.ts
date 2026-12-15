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
}

export type TextFilters = {
  q: string
  area: TextArea | '' | null
  namespace: string
  overridden: boolean
  flagged: boolean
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
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${TEXTS_PATH}?${query}` : TEXTS_PATH
}

/** Whether any filter is set (for "Hapus filter" and the empty state). */
export function hasFilters(filters: Partial<TextFilters>) {
  return Boolean(
    filters.q?.trim() || filters.area || filters.namespace || filters.overridden || filters.flagged
  )
}

/**
 * The body of `POST /teks-istilah`: one `text` item, null as the
 * value for a reset, the start time (WIB `datetime-local`) when set.
 */
export function proposalOf(key: string, draft: string | null, startsAt = '') {
  return {
    key,
    value: draft === null ? null : normaliseText(draft),
    ...(startsAt ? { starts_at: startsAt } : {}),
  }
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
