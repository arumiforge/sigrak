import type { SourceView } from '~/lib/console_context'
import { parseTimeOfDay, timeOfDayText } from '../../lib/time_of_day.js'

/**
 * The console settings editor (RS-83 part a, admin-panel.md §5 and §7,
 * D-589) without React: the page props read with safe fallbacks, the
 * toolbar filters, the edits a person collects before "Tinjau
 * perubahan", the type check of each edit (tier 3, before sending) and
 * the draft body `POST /pengaturan` takes. Only plain code, so the unit
 * tests load this file in Node.
 */

/** A plain JSON value, as a setting's value reaches the page. */
export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

export type SettingControl =
  | 'boolean'
  | 'integer'
  | 'decimal'
  | 'text'
  | 'enum'
  | 'list'
  | 'colour'
  | 'time'
  | 'date'
  | 'readonly'

export type SettingTypeView = {
  kind: string
  min?: number
  step?: number
  values?: (string | number)[]
  options?: { value: string | number; label: string }[]
  of?: SettingTypeView
  /** A short Indonesian unit such as "hari". */
  unit?: string
}

export type FieldState =
  'here' | 'inherited' | 'default' | 'locked_above' | 'env' | 'level_not_allowed'

export type FieldReason =
  | 'env'
  | 'locked_above'
  | 'owner_only'
  | 'no_power'
  | 'out_of_scope'
  | 'level_not_allowed'
  | 'secret'
  | 'own_page'
  | 'unsupported_type'
  | 'already_open'

export type PendingChange = {
  status: 'pending_owner' | 'pending_principal' | 'scheduled' | 'approved'
  display: string
  by: string | null
  at: string
  startsAt: string | null
}

export type SettingField = {
  key: string
  group: string
  label: string
  help: string | null
  control: SettingControl
  type: SettingTypeView
  value: JsonValue
  display: string
  defaultValue: JsonValue
  defaultDisplay: string
  source: SourceView | null
  state: FieldState
  editable: boolean
  reason: FieldReason | null
  lockable: boolean
  locked: boolean
  /** `href` is null when the person may not open that level's context. */
  lockedBy: { name: string; href: string | null } | null
  parentName: string | null
  pending: PendingChange | null
  link: { href: string; kind: 'own_page' | 'history' } | null
  extra: string | null
}

export type EditorLevel = 'global' | 'region' | 'school'

export type EditorProps = {
  groups: { key: string; label: string }[]
  fields: SettingField[]
  search: string | null
  level: EditorLevel
  canSend: boolean
}

/* ----------------------------------------------------------------------
 * Props
 * -------------------------------------------------------------------- */

const CONTROLS: readonly SettingControl[] = [
  'boolean',
  'integer',
  'decimal',
  'text',
  'enum',
  'list',
  'colour',
  'time',
  'date',
  'readonly',
]
const STATES: readonly FieldState[] = [
  'here',
  'inherited',
  'default',
  'locked_above',
  'env',
  'level_not_allowed',
]
const REASONS: readonly FieldReason[] = [
  'env',
  'locked_above',
  'owner_only',
  'no_power',
  'out_of_scope',
  'level_not_allowed',
  'secret',
  'own_page',
  'unsupported_type',
  'already_open',
]
const PENDING_STATUSES: readonly PendingChange['status'][] = [
  'pending_owner',
  'pending_principal',
  'scheduled',
  'approved',
]
const LEVELS: readonly EditorLevel[] = ['global', 'region', 'school']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const text = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback)
const textOrNull = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)
const numberOrUndefined = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

function typeOf(raw: unknown): SettingTypeView {
  if (!isRecord(raw)) return { kind: 'unknown' }
  const type: SettingTypeView = { kind: text(raw.kind, 'unknown') }
  const min = numberOrUndefined(raw.min)
  if (min !== undefined) type.min = min
  const step = numberOrUndefined(raw.step)
  if (step !== undefined) type.step = step
  if (Array.isArray(raw.values)) {
    type.values = raw.values.filter(
      (value): value is string | number => typeof value === 'string' || typeof value === 'number'
    )
  }
  if (Array.isArray(raw.options)) {
    type.options = raw.options
      .filter(isRecord)
      .filter((option) => typeof option.value === 'string' || typeof option.value === 'number')
      .map((option) => ({
        value: option.value as string | number,
        label: text(option.label, String(option.value)),
      }))
  }
  if (raw.of !== undefined) type.of = typeOf(raw.of)
  const unit = textOrNull(raw.unit)
  if (unit) type.unit = unit
  return type
}

function pendingOf(raw: unknown): PendingChange | null {
  if (!isRecord(raw)) return null
  if (!PENDING_STATUSES.includes(raw.status as PendingChange['status'])) return null
  return {
    status: raw.status as PendingChange['status'],
    display: text(raw.display),
    by: textOrNull(raw.by),
    at: text(raw.at),
    startsAt: textOrNull(raw.startsAt),
  }
}

function sourceOf(raw: unknown): SourceView | null {
  if (!isRecord(raw)) return null
  const kind = raw.kind
  if (kind !== 'env' && kind !== 'default' && kind !== 'value') return null
  return raw as unknown as SourceView
}

/** One field from the server; null when it lacks a key or a group. */
export function fieldOf(raw: unknown): SettingField | null {
  if (!isRecord(raw)) return null
  const key = textOrNull(raw.key)
  const group = textOrNull(raw.group)
  if (!key || !group) return null
  const control = CONTROLS.includes(raw.control as SettingControl)
    ? (raw.control as SettingControl)
    : 'readonly'
  const state = STATES.includes(raw.state as FieldState) ? (raw.state as FieldState) : 'default'
  const reason = REASONS.includes(raw.reason as FieldReason) ? (raw.reason as FieldReason) : null
  const lockedBy =
    isRecord(raw.lockedBy) && textOrNull(raw.lockedBy.name)
      ? { name: raw.lockedBy.name as string, href: textOrNull(raw.lockedBy.href) }
      : null
  const link =
    isRecord(raw.link) &&
    textOrNull(raw.link.href) &&
    (raw.link.kind === 'own_page' || raw.link.kind === 'history')
      ? { href: raw.link.href as string, kind: raw.link.kind as 'own_page' | 'history' }
      : null
  // A read-only control is never editable, whatever the flag says.
  const editable = raw.editable === true && control !== 'readonly'
  return {
    key,
    group,
    label: text(raw.label, key),
    help: textOrNull(raw.help),
    control,
    type: typeOf(raw.type),
    value: (raw.value ?? null) as JsonValue,
    display: text(raw.display),
    defaultValue: (raw.defaultValue ?? null) as JsonValue,
    defaultDisplay: text(raw.defaultDisplay),
    source: sourceOf(raw.source),
    state,
    editable,
    reason: editable ? null : (reason ?? (control === 'readonly' ? 'unsupported_type' : null)),
    lockable: editable && raw.lockable === true,
    locked: raw.locked === true,
    lockedBy,
    parentName: textOrNull(raw.parentName),
    pending: pendingOf(raw.pending),
    link,
    extra: textOrNull(raw.extra),
  }
}

/** The page props with fallbacks: a broken field is dropped, never drawn half. */
export function editorPropsOf(props: Record<string, unknown>): EditorProps {
  const fields = Array.isArray(props.fields)
    ? props.fields.map(fieldOf).filter((field): field is SettingField => field !== null)
    : []
  const known = new Set(fields.map((field) => field.group))
  const groups = Array.isArray(props.groups)
    ? props.groups
        .filter(isRecord)
        .map((group) => ({ key: text(group.key), label: text(group.label, text(group.key)) }))
        .filter((group) => group.key !== '' && known.has(group.key))
    : []
  // A group a field names but the list forgot still shows, after the others.
  for (const key of known) {
    if (!groups.some((group) => group.key === key)) groups.push({ key, label: key })
  }
  const search = textOrNull(props.search)
  return {
    groups,
    fields,
    search: search && fields.some((field) => field.key === search) ? search : null,
    level: LEVELS.includes(props.level as EditorLevel) ? (props.level as EditorLevel) : 'global',
    canSend: props.canSend === true && fields.some((field) => field.editable),
  }
}

/* ----------------------------------------------------------------------
 * Edits
 * -------------------------------------------------------------------- */

/** What the person typed: text for text-like controls, a flag for a switch, items for a list. */
export type DraftInput = string | boolean | string[]

/**
 * One unsaved edit: a value set at this context (with its lock), or a
 * reset to the level above ("Kembalikan ke nilai turunan").
 */
export type Edit = { mode: 'set'; input: DraftInput; locked: boolean } | { mode: 'clear' }

export type Edits = Record<string, Edit>

/** One item of the draft body (task contract). */
export type DraftItem = { key: string; value?: unknown; clear?: boolean; locked?: boolean }

/** The server takes at most this many items in one draft. */
export const MAX_ITEMS = 50

const enumChoices = (type: SettingTypeView): (string | number)[] =>
  type.options?.map((option) => option.value) ?? type.values ?? []

/** The control a list item uses, by the list's `of` type. */
export function itemControlOf(type: SettingTypeView): SettingControl {
  const of = type.of
  if (!of) return 'text'
  if (of.kind === 'enum' || of.options || of.values) return 'enum'
  if (of.kind === 'boolean') return 'boolean'
  // The registry's kind is `time_of_day`; `time` is kept as an alias.
  if (of.kind === 'time_of_day' || of.kind === 'time') return 'time'
  if (of.kind === 'date') return 'date'
  if (of.kind === 'colour' || of.kind === 'color') return 'colour'
  if (of.step !== undefined && !Number.isInteger(of.step)) return 'decimal'
  if (of.kind === 'decimal' || of.kind === 'number') return 'decimal'
  if (of.min !== undefined || of.kind.startsWith('duration') || of.kind.endsWith('count')) {
    return 'integer'
  }
  return 'text'
}

/** A value as the text an input shows: "1,5" for decimals, "07.30" for a time (24-hour, D-590). */
function inputTextOf(value: unknown, control: SettingControl): string {
  if (value === null || value === undefined) return ''
  if (control === 'decimal' && typeof value === 'number') return String(value).replace('.', ',')
  if (control === 'time' && typeof value === 'string') return timeOfDayText(value)
  return String(value)
}

/** The input a control starts from: the value in force, so "Atur untuk konteks ini" opens on it. */
export function initialInputOf(
  field: Pick<SettingField, 'control' | 'type' | 'value'>
): DraftInput {
  const { control, value } = field
  if (control === 'boolean') return value === true
  if (control === 'list') {
    const itemControl = itemControlOf(field.type)
    return Array.isArray(value) ? value.map((item) => inputTextOf(item, itemControl)) : []
  }
  return inputTextOf(value, control)
}

/** A type problem of an input, as a key under `settings_editor.errors` with its values. */
export type InputProblem = { code: string; values?: Record<string, string | number> }

type Parsed = { ok: true; value: unknown } | { ok: false; problem: InputProblem }

const INTEGER = /^-?\d+$/
const DECIMAL = /^-?\d+(?:[.,]\d+)?$/
const COLOUR = /^#[0-9a-fA-F]{6}$/
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

/** One plain value from its input, checked against its type only (D-557: no business range). */
function parseScalar(input: string, control: SettingControl, type: SettingTypeView): Parsed {
  const raw = input.trim()
  switch (control) {
    case 'integer': {
      // "1.234" is a thousands mark in Indonesian; spaces and dots go.
      const cleaned = raw.replace(/[\s.]/g, '')
      if (cleaned === '') return { ok: false, problem: { code: 'required' } }
      if (!INTEGER.test(cleaned)) return { ok: false, problem: { code: 'integer' } }
      const value = Number(cleaned)
      if (!Number.isSafeInteger(value)) return { ok: false, problem: { code: 'integer' } }
      if (type.min !== undefined && value < type.min) {
        return { ok: false, problem: { code: 'min', values: { min: type.min } } }
      }
      return { ok: true, value }
    }
    case 'decimal': {
      const cleaned = raw.replace(/\s/g, '')
      if (cleaned === '') return { ok: false, problem: { code: 'required' } }
      if (!DECIMAL.test(cleaned)) return { ok: false, problem: { code: 'decimal' } }
      const value = Number(cleaned.replace(',', '.'))
      if (!Number.isFinite(value)) return { ok: false, problem: { code: 'decimal' } }
      if (type.min !== undefined && value < type.min) {
        return {
          ok: false,
          problem: { code: 'min', values: { min: String(type.min).replace('.', ',') } },
        }
      }
      return { ok: true, value }
    }
    case 'colour':
      if (!COLOUR.test(raw)) return { ok: false, problem: { code: 'colour' } }
      return { ok: true, value: raw.toUpperCase() }
    case 'time': {
      // Typed as 07.30 (also 07:30 or 0730), sent as the registry's HH:MM.
      const value = parseTimeOfDay(raw)
      if (value === null) return { ok: false, problem: { code: 'time' } }
      return { ok: true, value }
    }
    case 'date':
      if (!DATE.test(raw)) return { ok: false, problem: { code: 'date' } }
      return { ok: true, value: raw }
    case 'enum': {
      const choice = enumChoices(type).find((value) => String(value) === raw)
      if (choice === undefined) return { ok: false, problem: { code: 'enum' } }
      return { ok: true, value: choice }
    }
    case 'boolean':
      if (raw !== 'true' && raw !== 'false') return { ok: false, problem: { code: 'enum' } }
      return { ok: true, value: raw === 'true' }
    default:
      return { ok: true, value: input }
  }
}

/** The value an input stands for, or the first type problem in it. */
export function parseInput(
  field: Pick<SettingField, 'control' | 'type'>,
  input: DraftInput
): Parsed {
  if (field.control === 'boolean') return { ok: true, value: input === true }
  if (field.control === 'list') {
    const items = Array.isArray(input) ? input : []
    const itemControl = itemControlOf(field.type)
    const values: unknown[] = []
    for (const [index, item] of items.entries()) {
      // An empty row of a text list is dropped, not sent as an empty item.
      if (itemControl === 'text' && item.trim() === '') continue
      const parsed = parseScalar(item, itemControl, field.type.of ?? { kind: 'text' })
      if (!parsed.ok) {
        return {
          ok: false,
          problem: {
            code: 'list_item',
            values: { index: index + 1, problem: parsed.problem.code },
          },
        }
      }
      values.push(parsed.value)
    }
    if (field.type.kind === 'non_empty_list' && values.length === 0) {
      return { ok: false, problem: { code: 'list_empty' } }
    }
    return { ok: true, value: values }
  }
  if (field.control === 'readonly') return { ok: false, problem: { code: 'unsupported' } }
  return parseScalar(typeof input === 'string' ? input : String(input), field.control, field.type)
}

/** Same plain value (lists and numbers compared by their JSON). */
export function sameValue(a: unknown, b: unknown) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
}

/**
 * Whether a set at this context is compared with the value in force: a
 * value set here, and at Nasional a value from Bawaan SIGRAK (nothing
 * above Nasional to pin it against, so an unchanged value adds nothing).
 */
function comparesWithValueInForce(field: Pick<SettingField, 'state'>, level: EditorLevel) {
  return field.state === 'here' || (level === 'global' && field.state === 'default')
}

/**
 * Whether an edit would change anything. A reset does on a value set
 * here; a set on a value set here (or on Bawaan SIGRAK at Nasional)
 * changes when the value or the lock differ; below Nasional, opening
 * "Atur untuk konteks ini" on an inherited or default value sets this
 * context's own value even when it equals the one in force.
 */
export function editChanges(
  field: SettingField,
  edit: Edit | undefined,
  level: EditorLevel
): boolean {
  if (!edit) return false
  if (edit.mode === 'clear') return field.state === 'here'
  if (!comparesWithValueInForce(field, level)) return true
  if (edit.locked !== field.locked) return true
  const parsed = parseInput(field, edit.input)
  return !parsed.ok || !sameValue(parsed.value, field.value)
}

/** The keys whose edits would change something, in field order. */
export function changedKeys(
  fields: readonly SettingField[],
  edits: Edits,
  level: EditorLevel
): string[] {
  return fields
    .filter((field) => field.editable && editChanges(field, edits[field.key], level))
    .map((f) => f.key)
}

/** The type problem of each changed field, by key (shown inline, tier 3). */
export function problemsOf(
  fields: readonly SettingField[],
  edits: Edits,
  level: EditorLevel
): Record<string, InputProblem> {
  const problems: Record<string, InputProblem> = {}
  for (const field of fields) {
    const edit = edits[field.key]
    if (!field.editable || !edit || edit.mode !== 'set' || !editChanges(field, edit, level)) {
      continue
    }
    const parsed = parseInput(field, edit.input)
    if (!parsed.ok) problems[field.key] = parsed.problem
  }
  return problems
}

/**
 * The draft body for `POST /pengaturan`: one item per changed key, in
 * field order; a lock only on entries that may be locked here.
 */
export function draftOf(
  konteks: string,
  fields: readonly SettingField[],
  edits: Edits,
  level: EditorLevel
) {
  const items: DraftItem[] = []
  for (const field of fields) {
    const edit = edits[field.key]
    if (!field.editable || !edit || !editChanges(field, edit, level)) continue
    if (edit.mode === 'clear') {
      items.push({ key: field.key, clear: true })
      continue
    }
    const parsed = parseInput(field, edit.input)
    if (!parsed.ok) continue
    const item: DraftItem = { key: field.key, value: parsed.value }
    if (field.lockable) item.locked = edit.locked
    items.push(item)
  }
  return { konteks, items }
}

/**
 * The field a server validation error belongs to: `items.3.value` names
 * the fourth item sent, which `sentKeys` remembers.
 */
export function errorsByKey(errors: Record<string, string>, sentKeys: readonly string[]) {
  const byKey: Record<string, string> = {}
  const general: string[] = []
  for (const [path, message] of Object.entries(errors)) {
    const match = /^items\.(\d+)(?:\.|$)/.exec(path)
    const key = match ? sentKeys[Number(match[1])] : undefined
    if (key) byKey[key] ??= message
    else general.push(message)
  }
  return { byKey, general }
}

/* ----------------------------------------------------------------------
 * Filters
 * -------------------------------------------------------------------- */

export type SourceFilter = 'all' | 'here' | 'inherited' | 'default' | 'env'

export const SOURCE_FILTERS: readonly SourceFilter[] = [
  'all',
  'here',
  'inherited',
  'default',
  'env',
]

export type Filters = {
  query: string
  group: string | null
  source: SourceFilter
  onlyChanged: boolean
  showAll: boolean
}

export const EMPTY_FILTERS: Filters = {
  query: '',
  group: null,
  source: 'all',
  onlyChanged: false,
  showAll: false,
}

/** Where a value comes from, in the words of the "Sumber" filter. */
export function sourceGroupOf(
  field: Pick<SettingField, 'state' | 'source'>
): Exclude<SourceFilter, 'all'> {
  switch (field.state) {
    case 'here':
      return 'here'
    case 'inherited':
    case 'locked_above':
      return 'inherited'
    case 'default':
      return 'default'
    case 'env':
      return 'env'
    default: {
      const source = field.source
      if (!source || source.kind === 'default') return 'default'
      if (source.kind === 'env') return 'env'
      return source.here ? 'here' : 'inherited'
    }
  }
}

/** Lower case without accents, so "kecamatan" finds "Kecamatan". */
export function normalise(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

/** Whether a field matches the search words: every word in its label, key or help. */
export function matchesQuery(field: Pick<SettingField, 'label' | 'key' | 'help'>, query: string) {
  const words = normalise(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const haystack = normalise(`${field.label} ${field.key} ${field.help ?? ''}`)
  return words.every((word) => haystack.includes(word))
}

/**
 * "Hanya yang diubah": a field with an unsaved edit, or whose value in
 * force differs from Bawaan SIGRAK.
 */
export function isChanged(field: SettingField, edits: Edits, level: EditorLevel) {
  return editChanges(field, edits[field.key], level) || !sameValue(field.value, field.defaultValue)
}

/** The fields the toolbar lets through, in their order. */
export function filterFields(
  fields: readonly SettingField[],
  filters: Filters,
  edits: Edits,
  level: EditorLevel
) {
  return fields.filter(
    (field) =>
      (filters.showAll || field.state !== 'level_not_allowed') &&
      (filters.group === null || field.group === filters.group) &&
      (filters.source === 'all' || sourceGroupOf(field) === filters.source) &&
      (!filters.onlyChanged || isChanged(field, edits, level)) &&
      matchesQuery(field, filters.query)
  )
}

/** Whether any filter is set (the empty state offers "Hapus saringan"). */
export function hasFilters(filters: Filters) {
  return (
    filters.query.trim() !== '' ||
    filters.group !== null ||
    filters.source !== 'all' ||
    filters.onlyChanged ||
    filters.showAll
  )
}

/** The fields by group in the registry's group order; empty groups are dropped. */
export function groupFields<F extends { group: string }>(
  groups: readonly { key: string; label: string }[],
  fields: readonly F[]
) {
  return groups
    .map((group) => ({ ...group, fields: fields.filter((field) => field.group === group.key) }))
    .filter((group) => group.fields.length > 0)
}

/** Groups that hold unsaved edits (the dot in the group list). */
export function dirtyGroups(fields: readonly SettingField[], edits: Edits, level: EditorLevel) {
  return new Set(
    fields
      .filter((field) => field.editable && editChanges(field, edits[field.key], level))
      .map((field) => field.group)
  )
}

/* ----------------------------------------------------------------------
 * Card
 * -------------------------------------------------------------------- */

/** What one field card shows and which actions it offers (admin-panel.md §5, §7). */
export type CardView = {
  /** The edit would change something (the "Belum disimpan" chip, the border). */
  changed: boolean
  /** A reset to the level above is collected. */
  clearing: boolean
  /** The control is shown instead of the value in force. */
  open: boolean
  /** "Atur untuk konteks ini". */
  setHere: boolean
  /** "Batal atur": drops a set on a value not set here. */
  cancelSet: boolean
  /** "Kembalikan ke nilai turunan". */
  reset: boolean
  /** "Buang perubahan": drops an edit on a value set here. */
  discard: boolean
  /** The switch "Kunci untuk tingkat di bawah". */
  lock: boolean
  /** Why a read-only field cannot change here (the reason copy), else null. */
  reason: FieldReason | null
}

/** The card for a field with its unsaved edit at this level, without React. */
export function cardViewOf(
  field: SettingField,
  edit: Edit | undefined,
  level: EditorLevel
): CardView {
  const clearing = field.editable && edit?.mode === 'clear'
  const setting = field.editable && edit?.mode === 'set'
  const here = field.state === 'here'
  // A value set here is always open; any other after "Atur untuk konteks ini".
  const open = field.editable && !clearing && (here || setting)
  return {
    // An edit left on a field that turned read-only (props reloaded) is not sent, so not shown.
    changed: field.editable && editChanges(field, edit, level),
    clearing,
    open,
    setHere: field.editable && !here && !setting,
    cancelSet: field.editable && !here && setting,
    reset: field.editable && here && !clearing,
    discard:
      field.editable && here && edit !== undefined && (clearing || editChanges(field, edit, level)),
    lock: open && field.lockable,
    reason: field.editable
      ? null
      : (field.reason ?? (field.state === 'level_not_allowed' ? 'level_not_allowed' : null)),
  }
}
