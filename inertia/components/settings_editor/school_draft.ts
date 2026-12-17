import { parseTimeOfDay } from '../../lib/time_of_day.js'
import {
  matchesQuery,
  sameValue,
  type Filters,
  type JsonValue,
  type SourceFilter,
} from './settings_draft.js'

/**
 * Pengaturan sekolah on the editor pattern of the console (RS-77 part e,
 * admin-panel.md §7 and §16, D-593) without React: the page props read
 * with safe fallbacks, the edits an operator or principal collects, the
 * light type check before "Tinjau perubahan", the toolbar filters and
 * the draft body `POST /pengaturan-sekolah/ubah` takes (1 to 50 items).
 * Only plain code, so the unit tests load this file in Node.
 */

/** `Source` of app/configuration/resolve.ts. */
export type SchoolSource =
  { kind: 'env' } | { kind: 'default' } | { kind: 'value'; level: string; scopeId: number | null }

/** The school's open request on a setting (one at a time). */
export type SchoolOpen = {
  requestId: number
  status: string
  startsAt: string | null
  mine: boolean
}

/** A setting's type as the page gets it (`jsonType`), read by the value editor. */
export type SchoolTypeView = { kind: string } & Record<string, unknown>

/** `SchoolSettingView` of app/configuration/changes.ts with its group, name, help and default. */
export type SchoolField = {
  key: string
  group: string
  label: string
  help: string | null
  type: SchoolTypeView
  current: JsonValue
  source: SchoolSource
  ownValue: boolean
  lockedAbove: boolean
  envWins: boolean
  changeBy: 'operator' | 'principal'
  needsPrincipal: boolean
  canChange: boolean
  open: SchoolOpen | null
  /** The code default as people read it ("Bawaan SIGRAK: …"); null when there is none. */
  defaultText: string | null
}

export type SchoolEditorProps = {
  groups: { key: string; label: string }[]
  fields: SchoolField[]
  search: string | null
}

/** The group of a setting the server sent without one (an older server during a deploy). */
export const OTHER_GROUP = 'lainnya'

/** The server takes at most this many items in one draft. */
export const MAX_SCHOOL_ITEMS = 50

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const text = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback)
const textOrNull = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)

function sourceOf(raw: unknown): SchoolSource {
  if (!isRecord(raw)) return { kind: 'default' }
  if (raw.kind === 'env') return { kind: 'env' }
  if (raw.kind === 'value' && typeof raw.level === 'string') {
    return {
      kind: 'value',
      level: raw.level,
      scopeId: typeof raw.scopeId === 'number' ? raw.scopeId : null,
    }
  }
  return { kind: 'default' }
}

function openOf(raw: unknown): SchoolOpen | null {
  if (!isRecord(raw)) return null
  const requestId = Number(raw.requestId)
  if (!Number.isInteger(requestId) || requestId <= 0) return null
  return {
    requestId,
    status: text(raw.status, 'pending_principal'),
    startsAt: textOrNull(raw.startsAt),
    mine: raw.mine === true,
  }
}

/** One setting from the server; null when it lacks a key or a type. */
export function schoolFieldOf(raw: unknown): SchoolField | null {
  if (!isRecord(raw)) return null
  const key = textOrNull(raw.key)
  if (!key || !isRecord(raw.type) || typeof raw.type.kind !== 'string') return null
  return {
    key,
    group: textOrNull(raw.group) ?? OTHER_GROUP,
    label: text(raw.label, key) || key,
    help: textOrNull(raw.help),
    type: raw.type as SchoolTypeView,
    current: (raw.current ?? null) as JsonValue,
    source: sourceOf(raw.source),
    ownValue: raw.ownValue === true,
    lockedAbove: raw.lockedAbove === true,
    envWins: raw.envWins === true,
    changeBy: raw.changeBy === 'principal' ? 'principal' : 'operator',
    needsPrincipal: raw.needsPrincipal === true,
    canChange: raw.canChange === true,
    open: openOf(raw.open),
    defaultText: textOrNull(raw.defaultText),
  }
}

/**
 * The page props with fallbacks: a broken setting is dropped, a group a
 * setting names but the list forgot still shows (after the others), and
 * `?cari=` counts only when it names a listed setting.
 */
export function schoolEditorPropsOf(props: Record<string, unknown>): SchoolEditorProps {
  const fields = Array.isArray(props.settings)
    ? props.settings.map(schoolFieldOf).filter((field): field is SchoolField => field !== null)
    : []
  const known = new Set(fields.map((field) => field.group))
  const groups = Array.isArray(props.groups)
    ? props.groups
        .filter(isRecord)
        .map((group) => ({ key: text(group.key), label: text(group.label, text(group.key)) }))
        .filter((group) => group.key !== '' && known.has(group.key))
    : []
  for (const key of known) {
    if (!groups.some((group) => group.key === key)) groups.push({ key, label: '' })
  }
  const search = textOrNull(props.search)
  return {
    groups,
    fields,
    search: search && fields.some((field) => field.key === search) ? search : null,
  }
}

/* ----------------------------------------------------------------------
 * Edits
 * -------------------------------------------------------------------- */

/** One unsaved edit: the school's own value, or back to the level above ("Ikuti tingkat di atasnya"). */
export type SchoolEdit = { mode: 'set'; value: JsonValue } | { mode: 'clear' }

export type SchoolEdits = Record<string, SchoolEdit>

export type SchoolDraftItem = { key: string; value?: JsonValue; clear?: true }

/** Why a setting cannot change on this page, in the order the reasons win. */
export type SchoolReason = 'locked_above' | 'principal_only' | 'already_open' | 'not_allowed'

/** Whether this member may collect an edit for the setting now. */
export function schoolEditable(field: SchoolField) {
  return field.canChange && field.open === null
}

/** The one-line reason a setting is read-only here, else null. */
export function schoolReasonOf(field: SchoolField, role: string | null): SchoolReason | null {
  if (schoolEditable(field)) return null
  if (field.lockedAbove) return 'locked_above'
  if (field.open) return 'already_open'
  if (field.changeBy === 'principal' && role !== 'principal') return 'principal_only'
  return 'not_allowed'
}

/**
 * Whether an edit would change anything. A reset does on the school's
 * own value. A set on the school's own value changes when the value
 * differs; on a value that follows the level above it gives the school
 * its own value, even an equal one (as "Atur untuk konteks ini" at a
 * Sekolah in the console).
 */
export function schoolEditChanges(field: SchoolField, edit: SchoolEdit | undefined) {
  if (!edit || !schoolEditable(field)) return false
  if (edit.mode === 'clear') return field.ownValue
  if (!field.ownValue) return true
  return !sameValue(edit.value, field.current)
}

/** The keys whose edits would change something, in field order. */
export function schoolChangedKeys(fields: readonly SchoolField[], edits: SchoolEdits) {
  return fields
    .filter((field) => schoolEditChanges(field, edits[field.key]))
    .map((field) => field.key)
}

/** Number kinds of the registry (`NUMBER_MIN` of the value editor). */
const NUMBER_KINDS = new Set([
  'count',
  'positive_count',
  'percent',
  'score',
  'money_idr',
  'duration_seconds',
  'duration_minutes',
  'duration_hours',
  'duration_days',
  'duration_months',
  'duration_years',
  'size_mb',
])

const COLOUR = /^#[0-9a-fA-F]{6}$/

/**
 * The type problem of a value, as a key under `settings_editor.errors`,
 * else null. Only what the value editor can leave half done: an empty
 * number, a time that is not one yet, a colour code, an empty list that
 * needs an item. The server checks every type again (D-557).
 */
export function schoolProblemOf(type: SchoolTypeView, value: JsonValue): string | null {
  const kind = type.kind
  if (NUMBER_KINDS.has(kind)) {
    return typeof value === 'number' && Number.isFinite(value) ? null : 'required'
  }
  if (kind === 'time_of_day') {
    return typeof value === 'string' && parseTimeOfDay(value) === value ? null : 'time'
  }
  if (kind === 'colour') return typeof value === 'string' && COLOUR.test(value) ? null : 'colour'
  if (kind === 'list' || kind === 'non_empty_list') {
    const items = Array.isArray(value) ? value : []
    if (kind === 'non_empty_list' && items.length === 0) return 'list_empty'
    const of =
      isRecord(type.of) && typeof type.of.kind === 'string' ? (type.of as SchoolTypeView) : null
    if (!of) return null
    for (const item of items) {
      const problem = schoolProblemOf(of, item)
      if (problem) return problem
    }
  }
  return null
}

/** The type problem of each changed setting, by key (shown at the field, tier 3). */
export function schoolProblemsOf(fields: readonly SchoolField[], edits: SchoolEdits) {
  const problems: Record<string, string> = {}
  for (const field of fields) {
    const edit = edits[field.key]
    if (!edit || edit.mode !== 'set' || !schoolEditChanges(field, edit)) continue
    const problem = schoolProblemOf(field.type, edit.value)
    if (problem) problems[field.key] = problem
  }
  return problems
}

/** The draft body for `POST /pengaturan-sekolah/ubah`: one item per changed key, in field order. */
export function schoolDraftOf(fields: readonly SchoolField[], edits: SchoolEdits) {
  const items: SchoolDraftItem[] = []
  for (const field of fields) {
    const edit = edits[field.key]
    if (!edit || !schoolEditChanges(field, edit)) continue
    items.push(
      edit.mode === 'clear'
        ? { key: field.key, clear: true }
        : { key: field.key, value: edit.value }
    )
  }
  return { items }
}

/** A term item of the same draft (`termItemOf` of term_draft.ts). */
export type SchoolTermItem = { subject: 'text'; key: string; value?: string; clear?: true }

/**
 * The draft a term sends from its dialog: the setting edits collected
 * on the page first, the term last, so the draft route (which replaces
 * the open draft) gets them together and none is dropped. Nothing is
 * sent when `problems` holds a half-done setting edit (the same check
 * as "Tinjau perubahan", `schoolProblemsOf`) or when the draft would
 * pass MAX_SCHOOL_ITEMS (`tooMany`).
 */
export function schoolDraftWithTerm(
  fields: readonly SchoolField[],
  edits: SchoolEdits,
  term: SchoolTermItem
) {
  const items: (SchoolDraftItem | SchoolTermItem)[] = [...schoolDraftOf(fields, edits).items, term]
  return {
    items,
    tooMany: items.length > MAX_SCHOOL_ITEMS,
    problems: schoolProblemsOf(fields, edits),
  }
}

/** Groups that hold unsaved edits (the dot in the group list and the accordion). */
export function schoolDirtyGroups(fields: readonly SchoolField[], edits: SchoolEdits) {
  return new Set(
    fields.filter((field) => schoolEditChanges(field, edits[field.key])).map((field) => field.group)
  )
}

/* ----------------------------------------------------------------------
 * Filters
 * -------------------------------------------------------------------- */

/** Where a value comes from, in the words of the "Sumber" filter. */
export function schoolSourceGroupOf(field: SchoolField): Exclude<SourceFilter, 'all'> {
  if (field.envWins || field.source.kind === 'env') return 'env'
  if (field.ownValue) return 'here'
  if (field.source.kind === 'default') return 'default'
  return 'inherited'
}

/**
 * "Hanya yang diubah": a setting with an unsaved edit, or one somebody
 * set (the school or a level above), so it no longer follows Bawaan
 * SIGRAK.
 */
export function schoolIsChanged(field: SchoolField, edits: SchoolEdits) {
  return schoolEditChanges(field, edits[field.key]) || field.source.kind === 'value'
}

/** The settings the toolbar lets through, in their order ("Tampilkan semua" has no use here). */
export function schoolFilterFields(
  fields: readonly SchoolField[],
  filters: Filters,
  edits: SchoolEdits
) {
  return fields.filter(
    (field) =>
      (filters.group === null || field.group === filters.group) &&
      (filters.source === 'all' || schoolSourceGroupOf(field) === filters.source) &&
      (!filters.onlyChanged || schoolIsChanged(field, edits)) &&
      matchesQuery(field, filters.query)
  )
}

/** The settings of the open requests, by request id (to show the proposed value at the field). */
export function proposedValueOf(
  requests: readonly {
    id: number
    items: readonly { key: string; next: JsonValue | null; clears: boolean }[]
  }[],
  field: Pick<SchoolField, 'key' | 'open'>
): { value: JsonValue | null; clears: boolean } | null {
  if (!field.open) return null
  const request = requests.find((candidate) => candidate.id === field.open?.requestId)
  const item = request?.items.find((candidate) => candidate.key === field.key)
  return item ? { value: item.next, clears: item.clears } : null
}
