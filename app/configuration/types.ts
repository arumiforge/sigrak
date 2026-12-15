/**
 * Setting types and entries (RS-73, D-557, D-570;
 * docs/drafts/configuration-model.md §3.1).
 *
 * Only type validity is checked (D-557): a count stays a whole number
 * of zero or more, a duration a whole number of one or more, a choice
 * one of its values. No business range (no "at most 365 days"); the
 * registry decides nothing about what a value should be.
 */

export const LEVELS = ['global', 'region', 'school', 'user'] as const
export type Level = (typeof LEVELS)[number]

/** The levels a value row can hold; `region` covers three layers (§4.1). */
export const ROW_LEVELS = ['global', 'province', 'regency', 'district', 'school', 'user'] as const
export type RowLevel = (typeof ROW_LEVELS)[number]

export const GROUPS = [
  'schools_users',
  'content_curriculum',
  'business',
  'settings',
  'system',
] as const
export type Group = (typeof GROUPS)[number]

type Simple =
  | 'boolean'
  | 'count'
  | 'positive_count'
  | 'percent'
  | 'score'
  | 'duration_seconds'
  | 'duration_minutes'
  | 'duration_hours'
  | 'duration_days'
  | 'duration_months'
  | 'duration_years'
  | 'size_mb'
  | 'money_idr'
  | 'time_of_day'
  | 'weekday'
  | 'month_day'
  | 'date'
  | 'colour'
  | 'text'
  | 'file'
  | 'secret'

/** What a `ref` points at: a Kemendagri region code or a curriculum subject code. */
export type RefTarget = 'region' | 'subject'

export type SettingType =
  | { kind: Simple }
  /** Seconds with a sub-second step (`display.shortcut_sequence_seconds` 1.2); above 0. */
  | { kind: 'duration_seconds'; fractional: true }
  /** A choice of strings, or of whole numbers (`enum(5, 6)`). */
  | { kind: 'enum'; values: readonly (string | number)[] }
  | { kind: 'ref'; to: RefTarget }
  | { kind: 'list' | 'non_empty_list'; of: SettingType }
  | { kind: 'object'; fields: Readonly<Record<string, SettingType>> }
  /**
   * An object whose keys come from a code list and whose values share
   * one type, e.g. `object(ref(subject) → positive_count)` for the
   * timetable's limits per subject. Keys missing from the value use
   * the feature's own fallback.
   */
  | {
      kind: 'map'
      key: { kind: 'ref'; to: RefTarget } | { kind: 'enum'; values: readonly string[] }
      of: SettingType
    }

/**
 * A colour pair that must stay readable (WCAG AA, inventory "Contrast
 * check"). Each side is a path into the value (`''` the value itself,
 * dotted field names, `*` for every item of a list or map) or a fixed
 * `#rrggbb`. `large` is for large text and UI parts (3:1), else text
 * (4.5:1). With `*` on both sides every pair of the two sets counts.
 */
export type ContrastPair = { foreground: string; background: string; large?: boolean }

/** The value as typed in `value` (secrets as plain text, before encryption). */
export type SettingValue =
  boolean | number | string | null | SettingValue[] | { [field: string]: SettingValue }

export interface SettingEntry<V extends SettingValue = SettingValue> {
  /** Dotted, English, stable (§3.1). */
  key: string
  type: SettingType
  /** The code default ("Bawaan SIGRAK"); a function for one that depends on the process. */
  default: V | (() => V)
  levels: readonly Level[]
  /** A higher level may lock the value for lower levels (§4.3). */
  lockable: boolean
  /** Staff power for global and region values; `operator` or `principal` at school level. */
  changeBy: { staff?: string; school?: 'operator' | 'principal' }
  ownerOnly: boolean
  schoolApproval: 'none' | 'principal'
  preview: 'none' | 'screen' | 'document' | 'message'
  group: Group
  /** An env var that wins over the panel when set and non-empty (D-431). */
  env?: string
  /**
   * Belongs to this server (mail, the public bucket) without an env name
   * of its own, because env decides per integration in
   * `app/integrations/`: never travels in a settings package (D-575).
   */
  serverSpecific?: true
  /** Read only at server start ("Berlaku setelah server dimulai ulang", D-570). */
  appliesOn?: 'restart'
  /**
   * Required on every entry whose type holds a `colour` (boot check):
   * the pairs checked on propose, approve and apply (`contrastProblems`).
   */
  contrastPairs?: readonly ContrastPair[]
  /**
   * How long a process may reuse its value without comparing stamps:
   * seconds, or 0 to compare on every read (§16). Default 30 s.
   */
  cacheTtl?: number
  /**
   * A safety rule on top of the type, never a business range (D-559):
   * where a value may send data (the Gemini base URL takes teachers'
   * keys). Checked on propose and apply (`invalid_value`) and on read:
   * a stored value that fails it is skipped like one that no longer
   * fits the type. Env is not checked (the server's own setting).
   */
  allowed?: (value: SettingValue) => boolean
  /**
   * Reads a stored value of an older shape (a release changed the type)
   * into the current one, before the type check on read; a value that
   * still does not fit is skipped as usual. Returns the value unchanged
   * when it already fits. Writes always take the current shape.
   */
  upgrade?: (stored: SettingValue) => SettingValue
}

/**
 * Whether a value of this type holds a secret: `secret` itself, or a
 * list or object with a `secret` somewhere inside (the chatbot keys,
 * Tim SIGRAK's test keys). Such an entry is stored encrypted whole in
 * `setting_values.value_encrypted`, read only through
 * `settings.getSecret`, and shown, logged and versioned only as a
 * marker (configuration-model.md §3.1, §9, §11.1).
 */
export function hasSecret(type: SettingType): boolean {
  switch (type.kind) {
    case 'secret':
      return true
    case 'list':
    case 'non_empty_list':
    case 'map':
      return hasSecret(type.of)
    case 'object':
      return Object.values(type.fields).some((field) => hasSecret(field))
    default:
      return false
  }
}

/** Secrets shorter than this never show their last four characters (too much of them). */
export const LAST4_MIN_LENGTH = 12

/** The last four characters of a secret of at least `LAST4_MIN_LENGTH`, else null. */
export function lastFourOf(secret: unknown): string | null {
  return typeof secret === 'string' && secret.length >= LAST4_MIN_LENGTH ? secret.slice(-4) : null
}

/**
 * One key of a key list (the chatbot keys, Tim SIGRAK's AI test keys)
 * as a marker names it: never the secret, only its last four
 * characters (null below `LAST4_MIN_LENGTH`).
 */
export type KeyListEntry = {
  id: string
  label: string
  provider?: string
  last4: string | null
}

/**
 * What stands in for a secret wherever a value would be shown or kept:
 * the change items' old and new value, history, the audit log and the
 * pages. `set` says a value is stored, `replaced` a new one comes,
 * `cleared` it is removed. A key list's `replaced` also names the keys
 * added and removed (`KeyListEntry`), so Persetujuan and the audit say
 * which key changed without the key itself.
 */
export type SecretMarker = {
  secret: 'set' | 'replaced' | 'cleared'
  added?: KeyListEntry[]
  removed?: KeyListEntry[]
}

export function secretMarker(state: SecretMarker['secret']): SecretMarker {
  return { secret: state }
}

export function isSecretMarker(value: unknown): value is SecretMarker {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  return (
    keys.includes('secret') &&
    keys.every((key) => ['secret', 'added', 'removed'].includes(key)) &&
    ['set', 'replaced', 'cleared'].includes((value as { secret?: unknown }).secret as string)
  )
}

/** A list of objects with an `id` and a secret field: a key list. */
export function isKeyList(type: SettingType) {
  return (
    (type.kind === 'list' || type.kind === 'non_empty_list') &&
    type.of.kind === 'object' &&
    'id' in type.of.fields &&
    Object.values(type.of.fields).some((field) => field.kind === 'secret')
  )
}

/** The keys of a key list by id, each with its secret (compared here, never returned). */
function keyListEntries(type: SettingType, value: unknown) {
  const entries = new Map<string, { entry: KeyListEntry; secret: unknown }>()
  if (!isKeyList(type) || !('of' in type) || type.of.kind !== 'object' || !Array.isArray(value)) {
    return entries
  }
  const secretField = Object.entries(type.of.fields).find(([, field]) => field.kind === 'secret')
  for (const item of value as Record<string, unknown>[]) {
    if (!item || typeof item.id !== 'string') continue
    const secret = secretField ? item[secretField[0]] : null
    entries.set(item.id, {
      entry: {
        id: item.id,
        label: typeof item.label === 'string' ? item.label : '',
        ...(typeof item.provider === 'string' ? { provider: item.provider } : {}),
        last4: lastFourOf(secret),
      },
      secret,
    })
  }
  return entries
}

/**
 * The marker of a change to a secret-bearing value. A key list's names
 * the keys added and removed (by id; a key whose secret changed counts
 * as both); any other secret only `replaced` or `cleared`.
 */
export function secretChangeMarker(
  type: SettingType,
  current: unknown,
  next: unknown,
  clears: boolean
): SecretMarker {
  if (!isKeyList(type)) return secretMarker(clears ? 'cleared' : 'replaced')
  const before = keyListEntries(type, current)
  const after = keyListEntries(type, clears ? [] : next)
  type Kept = { entry: KeyListEntry; secret: unknown }
  const same = (a: Kept, b: Kept) =>
    a.secret === b.secret &&
    a.entry.label === b.entry.label &&
    a.entry.provider === b.entry.provider
  const added = [...after.values()]
    .filter((kept) => {
      const old = before.get(kept.entry.id)
      return !old || !same(old, kept)
    })
    .map((kept) => kept.entry)
  const removed = [...before.values()]
    .filter((kept) => {
      const now = after.get(kept.entry.id)
      return !now || !same(now, kept)
    })
    .map((kept) => kept.entry)
  return { secret: clears ? 'cleared' : 'replaced', added, removed }
}

/** The empty value of a secret entry: nothing stored means this. */
export function isEmptySecret(value: unknown) {
  return value === '' || value === null || (Array.isArray(value) && value.length === 0)
}

/**
 * The lookup key of an entry's label: `settings.<key>.label` (and
 * `.help`). The text lives in the lang file of the entry's registry
 * file: an entry of `app/configuration/registry/<file>.ts` goes in
 * `resources/lang/id/setting_labels/<file>.json`, nested by its key
 * (`{ "trial": { "default_days": { "label": "…", "help": "…" } } }`).
 * The loader serves those files under `settings.` (see
 * `app/configuration/labels.ts`); never put entry labels anywhere else.
 */
export function labelKey(entry: Pick<SettingEntry, 'key'>) {
  return `settings.${entry.key}.label`
}

export function helpKey(entry: Pick<SettingEntry, 'key'>) {
  return `settings.${entry.key}.help`
}

export function defaultOf<V extends SettingValue>(entry: SettingEntry<V>): V {
  return typeof entry.default === 'function' ? (entry.default as () => V)() : entry.default
}

const isWhole = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value)

const wholeFrom =
  (min: number, max = Number.MAX_SAFE_INTEGER) =>
  (value: unknown) =>
    isWhole(value) && value >= min && value <= max

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/
const COLOUR = /^#[0-9a-f]{6}$/i
const MONTH_DAY = /^(\d{2})-(\d{2})$/
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/
/** Kemendagri codes: province `33`, regency `33.01`, district `33.01.01`, village `33.01.01.2001`. */
const REGION_CODE = /^\d{2}(\.\d{2}(\.\d{2}(\.\d{4})?)?)?$/
/** Curriculum subject codes (`MTK`, `BIN-E1`), at most 20 characters like `subjects.code`. */
const SUBJECT_CODE = /^[A-Z][A-Z0-9-]{0,19}$/

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

function isMonthDay(value: unknown) {
  const match = typeof value === 'string' ? MONTH_DAY.exec(value) : null
  if (!match) return false
  const [month, day] = [Number(match[1]), Number(match[2])]
  return month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1]
}

function isDate(value: unknown) {
  const match = typeof value === 'string' ? DATE.exec(value) : null
  if (!match) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** At most two decimals (scores). */
const twoDecimals = (value: number) => Math.abs(Math.round(value * 100) - value * 100) < 1e-9

const isRef = (to: RefTarget, value: unknown) =>
  typeof value === 'string' && (to === 'region' ? REGION_CODE : SUBJECT_CODE).test(value)

const SIMPLE: Record<Simple, (value: unknown) => boolean> = {
  boolean: (value) => typeof value === 'boolean',
  count: wholeFrom(0),
  positive_count: wholeFrom(1),
  // Structural bounds only: a percent or a score outside 0–100 is not one.
  percent: (value) => typeof value === 'number' && value >= 0 && value <= 100,
  score: (value) => typeof value === 'number' && value >= 0 && value <= 100 && twoDecimals(value),
  duration_seconds: wholeFrom(1),
  duration_minutes: wholeFrom(1),
  duration_hours: wholeFrom(1),
  duration_days: wholeFrom(1),
  duration_months: wholeFrom(1),
  duration_years: wholeFrom(1),
  size_mb: wholeFrom(1),
  money_idr: wholeFrom(0),
  time_of_day: (value) => typeof value === 'string' && TIME_OF_DAY.test(value),
  // ISO weekday, Monday 1 to Sunday 7.
  weekday: wholeFrom(1, 7),
  // `MM-DD`; 02-29 is allowed (the feature decides for a non-leap year).
  month_day: isMonthDay,
  // `YYYY-MM-DD`, a real calendar date.
  date: isDate,
  colour: (value) => typeof value === 'string' && COLOUR.test(value),
  text: (value) => typeof value === 'string',
  // The storage reference of an uploaded file; '' means none uploaded.
  file: (value) => typeof value === 'string' && value.length <= 500,
  secret: (value) => typeof value === 'string',
}

/** Whether `value` is valid for `type` (structure only). */
export function isValidValue(type: SettingType, value: unknown): value is SettingValue {
  switch (type.kind) {
    case 'enum':
      return type.values.includes(value as string | number)
    case 'ref':
      return isRef(type.to, value)
    case 'map': {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
      return Object.entries(value).every(
        ([key, item]) => isValidValue(type.key, key) && isValidValue(type.of, item)
      )
    }
    case 'list':
    case 'non_empty_list':
      return (
        Array.isArray(value) &&
        (type.kind === 'list' || value.length > 0) &&
        value.every((item) => isValidValue(type.of, item))
      )
    case 'object': {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
      const record = value as Record<string, unknown>
      const fields = Object.keys(type.fields)
      return (
        Object.keys(record).every((field) => fields.includes(field)) &&
        fields.every((field) => isValidValue(type.fields[field], record[field]))
      )
    }
    case 'duration_seconds':
      if ('fractional' in type) {
        return typeof value === 'number' && Number.isFinite(value) && value > 0
      }
      return SIMPLE.duration_seconds(value)
    default:
      return SIMPLE[type.kind](value)
  }
}

/** Kinds whose env value stays text (never read as a number). */
const TEXT_KINDS = new Set<SettingType['kind']>([
  'text',
  'secret',
  'ref',
  'colour',
  'file',
  'time_of_day',
  'month_day',
  'date',
])

/**
 * Reads an env value as the entry's type: `on`/`off` and `true`/`false`
 * for switches, digits for numbers, the text otherwise. Undefined when
 * it does not fit the type, so the panel value applies.
 */
export function parseEnv(type: SettingType, raw: string): SettingValue | undefined {
  let value: unknown = raw
  if (type.kind === 'boolean') {
    value = raw === 'on' || raw === 'true' ? true : raw === 'off' || raw === 'false' ? false : raw
  } else if (/^-?\d+(\.\d+)?$/.test(raw) && !TEXT_KINDS.has(type.kind)) {
    value = Number(raw)
  }
  return isValidValue(type, value) ? (value as SettingValue) : undefined
}

/** Whether a value of this type holds a colour (then the entry needs `contrastPairs`). */
export function hasColour(type: SettingType): boolean {
  switch (type.kind) {
    case 'colour':
      return true
    case 'list':
    case 'non_empty_list':
    case 'map':
      return hasColour(type.of)
    case 'object':
      return Object.values(type.fields).some((field) => hasColour(field))
    default:
      return false
  }
}

/** The colours at `path` in `value` (see `ContrastPair`), or the fixed colour. */
function coloursAt(value: unknown, path: string): string[] {
  if (COLOUR.test(path)) return [path]
  let found: unknown[] = [value]
  for (const segment of path === '' ? [] : path.split('.')) {
    found = found.flatMap((item) => {
      if (item === null || typeof item !== 'object') return []
      if (segment === '*') return Object.values(item)
      return segment in item ? [(item as Record<string, unknown>)[segment]] : []
    })
  }
  return found.filter((item): item is string => typeof item === 'string' && COLOUR.test(item))
}

/** Whether `path` names a colour in `type` (or is a fixed colour); for the boot check. */
export function isColourPath(type: SettingType, path: string): boolean {
  if (COLOUR.test(path)) return true
  let current: SettingType | undefined = type
  for (const segment of path === '' ? [] : path.split('.')) {
    if (!current) return false
    if (segment === '*') {
      current = 'of' in current ? current.of : undefined
    } else {
      current = current.kind === 'object' ? current.fields[segment] : undefined
    }
  }
  return current?.kind === 'colour'
}

function luminance(hex: string) {
  const channel = (offset: number) => {
    const c = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

/** The WCAG contrast ratio of two `#rrggbb` colours, 1 to 21. */
export function contrastRatio(first: string, second: string) {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

/**
 * The pairs of the entry that miss WCAG AA for `value` (4.5:1 text,
 * 3:1 large text and UI parts). Empty when every pair passes or the
 * entry has no pairs. A save check (propose, approve, apply), not part
 * of the type check: a stored value is never refused on read.
 */
export function contrastProblems(
  entry: Pick<SettingEntry, 'contrastPairs'>,
  value: unknown
): { pair: ContrastPair; foreground: string; background: string; ratio: number }[] {
  const problems = []
  for (const pair of entry.contrastPairs ?? []) {
    const minimum = pair.large ? 3 : 4.5
    for (const foreground of coloursAt(value, pair.foreground)) {
      for (const background of coloursAt(value, pair.background)) {
        const ratio = contrastRatio(foreground, background)
        if (ratio < minimum) problems.push({ pair, foreground, background, ratio })
      }
    }
  }
  return problems
}
