import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import env from '#start/env'
import {
  changeRefusal,
  OPEN_STATUSES,
  type Proposer,
  type ScopeMemo,
  type Target,
} from '#configuration/changes'
import { WALK, type Resolved } from '#configuration/resolve'
import { settings } from '#configuration/settings'
import {
  historyPathOf,
  mayOpenHistory,
  ownPageOf,
  reachableOwnPage,
  viewableEntries,
} from '#configuration/setting_pages'
import {
  chainContextReachable,
  contextParam,
  settingContextOf,
  settingSourceView,
  sourceView,
  type RegionLevel,
  type ResolvedContext,
  type SourceLayer,
  type SourceView,
  type Translate,
} from '#configuration/shared/console_context'
import {
  defaultOf,
  GROUPS,
  hasSecret,
  helpKey,
  labelKey,
  parseEnv,
  type Group,
  type Level,
  type RowLevel,
  type SettingEntry,
  type SettingType,
  type SettingValue,
} from '#configuration/types'
import { QUOTA_KEYS } from '#early_access/settings'
import { quotaUsage } from '#early_access/provisioning'
import { formatCurrency, formatNumber } from '#services/i18n/format'
import { hasRole, staffCan } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'

/**
 * The settings editor of Konsol › Pengaturan (RS-83 part a, D-589):
 * every registry entry with a level other than a person's own that the
 * staff member may see, for the console context of the top bar, with
 * the value in force there, where it comes from, the code default, the
 * lock above, env, an open change on the same target and whether this
 * person may change it here. The answer of "may change" is the change
 * flow's own (`changeRefusal`), so the page never offers what propose
 * would refuse. Writes go through the change flow (`draftChange`).
 */

export type FieldControl =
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

export interface FieldType {
  kind: string
  min?: number
  max?: number
  step?: number
  values?: (string | number)[]
  options?: { value: string | number; label: string }[]
  of?: FieldType
  unit?: string
}

export interface FieldPending {
  status: 'pending_owner' | 'pending_principal' | 'scheduled' | 'approved'
  display: string
  by: string | null
  at: string
  startsAt: string | null
}

export interface SettingField {
  key: string
  group: Group
  label: string
  help: string | null
  control: FieldControl
  type: FieldType
  /** Null for a secret (never sent). */
  value: SettingValue
  display: string
  defaultValue: SettingValue
  defaultDisplay: string
  source: SourceView
  state: FieldState
  editable: boolean
  reason: FieldReason | null
  lockable: boolean
  /** The value set here holds a lock for the levels below. */
  locked: boolean
  lockedBy: { name: string; href: string | null } | null
  /** What applies here once the value here is cleared: "Kabupaten Kudus", "Nasional", "Bawaan SIGRAK". */
  parentName: string
  pending: FieldPending | null
  link: { href: string; kind: 'own_page' | 'history' } | null
  extra: string | null
}

/** Lang lookups the editor needs: text and whether a key exists. */
export interface EditorLang {
  t: Translate
  has: (key: string) => boolean
}

/** The change target of a console context: Nasional, a region's own layer, or a school. */
export function contextTarget(context: ResolvedContext): Target {
  const { parsed } = context
  if (parsed.kind === 'global') return { level: 'global' }
  if (parsed.kind === 'school') return { level: 'school', schoolId: parsed.id }
  return { level: context.prop.regionLevel ?? 'district', regionId: parsed.id }
}

function levelKindOf(target: Target): Level {
  return target.level === 'global' || target.level === 'school' ? target.level : 'region'
}

/* ----------------------------------------------------------------------
 * Types and controls
 * -------------------------------------------------------------------- */

const INTEGER_KINDS = new Set([
  'count',
  'positive_count',
  'duration_seconds',
  'duration_minutes',
  'duration_hours',
  'duration_days',
  'duration_months',
  'duration_years',
  'size_mb',
  'money_idr',
])

/** The smallest value a number kind accepts (types.ts, structure only). */
const NUMBER_MIN: Record<string, number> = {
  count: 0,
  positive_count: 1,
  percent: 0,
  score: 0,
  duration_seconds: 1,
  duration_minutes: 1,
  duration_hours: 1,
  duration_days: 1,
  duration_months: 1,
  duration_years: 1,
  size_mb: 1,
  money_idr: 0,
}

/** Kinds with a unit after the number (`configuration.school_settings.unit.<kind>`). */
const UNIT_KINDS = new Set([
  'percent',
  'duration_seconds',
  'duration_minutes',
  'duration_hours',
  'duration_days',
  'duration_months',
  'duration_years',
  'size_mb',
])

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7]
const weekdayLong = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' })
const monthLong = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' })
const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** ISO weekday 1 (Monday) to 7 (Sunday) as "Senin". */
function weekdayName(day: number) {
  // 2026-01-05 is a Monday.
  return weekdayLong.format(new Date(Date.UTC(2026, 0, 4 + day)))
}

function monthName(month: number) {
  return monthLong.format(new Date(Date.UTC(2026, month - 1, 1)))
}

/** The control of a type the editor edits in place; null for one it shows read-only. */
function simpleControl(type: SettingType): FieldControl | null {
  if (type.kind === 'duration_seconds' && 'fractional' in type) return 'decimal'
  switch (type.kind) {
    case 'boolean':
      return 'boolean'
    case 'percent':
    case 'score':
      return 'decimal'
    case 'weekday':
    case 'enum':
      return 'enum'
    case 'text':
    case 'month_day':
      return 'text'
    case 'colour':
      return 'colour'
    case 'time_of_day':
      return 'time'
    case 'date':
      return 'date'
    default:
      return INTEGER_KINDS.has(type.kind) ? 'integer' : null
  }
}

export function controlOf(type: SettingType): FieldControl {
  if (type.kind === 'list' || type.kind === 'non_empty_list') {
    return simpleControl(type.of) ? 'list' : 'readonly'
  }
  return simpleControl(type) ?? 'readonly'
}

function optionLabel(lang: EditorLang, key: string, value: string | number) {
  const message = `settings.${key}.options.${value}`
  return lang.has(message) ? lang.t(message) : String(value)
}

function typeView(lang: EditorLang, key: string, type: SettingType): FieldType {
  if (type.kind === 'list' || type.kind === 'non_empty_list') {
    return {
      kind: type.kind,
      ...(type.kind === 'non_empty_list' ? { min: 1 } : {}),
      of: typeView(lang, key, type.of),
    }
  }
  if (type.kind === 'enum') {
    return {
      kind: 'enum',
      values: [...type.values],
      options: type.values.map((value) => ({ value, label: optionLabel(lang, key, value) })),
    }
  }
  if (type.kind === 'weekday') {
    return {
      kind: 'weekday',
      min: 1,
      max: 7,
      values: WEEKDAYS,
      options: WEEKDAYS.map((value) => ({ value, label: weekdayName(value) })),
    }
  }
  const view: FieldType = { kind: type.kind }
  if (type.kind === 'duration_seconds' && 'fractional' in type) {
    view.min = 0.01
    view.step = 0.01
  } else if (type.kind in NUMBER_MIN) {
    view.min = NUMBER_MIN[type.kind]
    view.step = type.kind === 'percent' || type.kind === 'score' ? 0.01 : 1
    if (type.kind === 'percent' || type.kind === 'score') view.max = 100
  }
  if (UNIT_KINDS.has(type.kind)) {
    view.unit = lang.t(`configuration.school_settings.unit_name.${type.kind}`)
  }
  return view
}

/* ----------------------------------------------------------------------
 * Value text (the Ringkasan's formatter, `useFormatSettingValue`)
 * -------------------------------------------------------------------- */

/** A value as text by its type: "30 menit", "Senin, Selasa", "07.30", "15 Juli". */
export function formatSettingValue(
  lang: EditorLang,
  key: string,
  value: SettingValue | undefined,
  type?: SettingType
): string {
  const { t } = lang
  if (value === null || value === undefined || value === '') return t('configuration.value.empty')
  if (typeof value === 'boolean') return t(`configuration.value.${value ? 'on' : 'off'}`)
  const kind = type?.kind
  if (typeof value === 'number') {
    if (kind === 'weekday') return weekdayName(value)
    if (kind === 'enum') return optionLabel(lang, key, value)
    if (kind === 'money_idr') return formatCurrency(value)
    if (kind && UNIT_KINDS.has(kind)) {
      return t(`configuration.school_settings.unit.${kind}`, { count: formatNumber(value) })
    }
    return formatNumber(value)
  }
  if (typeof value === 'string') {
    if (kind === 'time_of_day') return value.replace(':', '.')
    if (kind === 'date') {
      const date = new Date(`${value}T00:00:00Z`)
      return Number.isNaN(date.getTime()) ? value : longDate.format(date)
    }
    if (kind === 'enum') return optionLabel(lang, key, value)
    if (kind === 'month_day') {
      const [month, day] = value.split('-').map(Number)
      return month && day ? `${day} ${monthName(month)}` : value
    }
    return value
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return t('configuration.value.empty')
    const of =
      type && (type.kind === 'list' || type.kind === 'non_empty_list') ? type.of : undefined
    return value.map((item) => formatSettingValue(lang, key, item, of)).join(', ')
  }
  const fieldName = (name: string) => {
    const message = `configuration.school_settings.field.${name}`
    return lang.has(message) ? t(message) : name.replaceAll('_', ' ')
  }
  const parts = Object.entries(value).map(([field, item]) => {
    if (type?.kind === 'object') {
      return `${fieldName(field)}: ${formatSettingValue(lang, key, item, type.fields[field])}`
    }
    if (type?.kind === 'map') {
      const name = type.key.kind === 'enum' ? optionLabel(lang, key, field) : field
      return `${name}: ${formatSettingValue(lang, key, item, type.of)}`
    }
    return `${fieldName(field)}: ${formatSettingValue(lang, key, item)}`
  })
  return parts.length ? parts.join('; ') : t('configuration.value.empty')
}

/** What stands for a stored secret on the page. */
const SECRET_DISPLAY = '••••'

/* ----------------------------------------------------------------------
 * Reads
 * -------------------------------------------------------------------- */

/** The settings read context of the level above the context (its parent's values). */
function parentReadContext(context: ResolvedContext) {
  const { parsed, chain } = context
  if (parsed.kind === 'global') return null
  if (parsed.kind === 'school') return { chain }
  const level = context.prop.regionLevel
  if (!chain || level === 'province' || level === null) return {}
  if (level === 'regency')
    return { chain: { province: chain.province, regency: null, district: null } }
  return { chain: { province: chain.province, regency: chain.regency, district: null } }
}

interface SecretRow {
  key: string
  level: RowLevel
  region_id: number | string | null
  school_id: number | string | null
  locked: boolean
}

/** The secret rows at the context and above it (presence only: no value is read). */
async function secretRows(
  client: QueryClientContract,
  context: ResolvedContext,
  keys: string[]
): Promise<SecretRow[]> {
  if (keys.length === 0) return []
  const chain = context.chain
  const regionIds = chain
    ? [chain.province?.id, chain.regency?.id, chain.district?.id].filter(
        (id): id is number => id !== undefined
      )
    : []
  return client
    .from('setting_values')
    .whereIn('key', keys)
    .whereNull('user_id')
    .whereNull('staff_user_id')
    .where((where) => {
      where.where('level', 'global')
      if (regionIds.length > 0) {
        where.orWhere((region) =>
          region
            .whereIn('level', ['province', 'regency', 'district'])
            .whereIn('region_id', regionIds)
        )
      }
      if (context.schoolId) {
        where.orWhere((school) =>
          school.where('level', 'school').where('school_id', context.schoolId!)
        )
      }
    })
    .select('key', 'level', 'region_id', 'school_id', 'locked')
}

/** A secret's place in the walk (§4.2) from its rows: the same rules without the value. */
function secretResolved(entry: SettingEntry, rows: SecretRow[], below?: RowLevel): Resolved {
  if (entry.env) {
    const raw = env.get(entry.env as never) as string | undefined
    if (raw !== undefined && raw !== '' && parseEnv(entry.type, raw) !== undefined) {
      return { value: null, source: { kind: 'env', name: entry.env }, lockedAt: null, inert: [] }
    }
  }
  const order = (level: RowLevel) => WALK.indexOf(level)
  const sorted = rows
    .filter((row) => row.key === entry.key)
    .filter((row) => below === undefined || order(row.level) < order(below))
    .sort((a, b) => order(a.level) - order(b.level))
  let found: SecretRow | null = null
  let lockedAt: RowLevel | null = null
  for (const row of sorted) {
    const kind = row.level === 'global' || row.level === 'school' ? row.level : 'region'
    if (!entry.levels.includes(kind)) continue
    found = row
    if (row.locked && entry.lockable && row.level !== 'school') {
      lockedAt = row.level
      break
    }
  }
  if (!found) return { value: null, source: { kind: 'default' }, lockedAt: null, inert: [] }
  const scopeId =
    found.level === 'global'
      ? null
      : Number(found.level === 'school' ? found.school_id : found.region_id)
  return {
    value: null,
    source: { kind: 'value', level: found.level, scopeId },
    lockedAt,
    inert: [],
  }
}

interface PendingRow {
  subject_key: string
  new_value: SettingValue
  clears: boolean
  status: FieldPending['status']
  origin: string
  created_at: Date | string
  starts_at: Date | string | null
  proposer_name: string | null
}

/** The open change items on these keys at exactly the target, newest first. */
async function pendingRows(
  client: QueryClientContract,
  target: Target,
  keys: string[]
): Promise<PendingRow[]> {
  if (keys.length === 0) return []
  const query = client
    .from('setting_change_items as i')
    .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
    .leftJoin('staff_users as s', 's.id', 'r.proposed_by_staff_id')
    .where('i.subject_kind', 'setting')
    .where('i.is_open', true)
    .whereIn('i.subject_key', keys)
    .whereIn('r.status', OPEN_STATUSES)
    .where('i.level', target.level)
    .whereNull('i.user_id')
    .whereNull('i.staff_user_id')
    .orderBy('r.created_at', 'desc')
    .select(
      'i.subject_key',
      'i.new_value',
      'i.clears',
      'r.status',
      'r.origin',
      'r.created_at',
      'r.starts_at',
      's.name as proposer_name'
    )
  if ('regionId' in target) query.where('i.region_id', target.regionId)
  else query.whereNull('i.region_id')
  if (target.level === 'school') query.where('i.school_id', target.schoolId)
  else query.whereNull('i.school_id')
  return query
}

const iso = (value: Date | string) => new Date(value).toISOString()

/** The name of the level a parent value is set at; null for the code default or env. */
function parentNameOf(context: ResolvedContext, t: Translate, parent: Resolved | null) {
  if (!parent || parent.source.kind !== 'value') return null
  const view = sourceView(context, t, ROW_LAYER[parent.source.level], {
    regionId: parent.source.scopeId,
  })
  return view.kind === 'value' ? view.scopeName : null
}

/* ----------------------------------------------------------------------
 * The editor
 * -------------------------------------------------------------------- */

const ROW_LAYER: Record<RowLevel, SourceLayer> = {
  global: 'national',
  province: 'province',
  regency: 'regency',
  district: 'district',
  school: 'school',
  user: 'national',
}

export interface SettingsEditor {
  groups: { key: Group; label: string }[]
  fields: SettingField[]
  target: Target
}

/**
 * The editor's fields for the staff member in the context. `keys`
 * limits the build to those keys (the write checks only what it was
 * sent). Staff access must be loaded (`loadStaffAccess`).
 */
export async function settingsEditor(
  staff: StaffUser,
  context: ResolvedContext,
  lang: EditorLang,
  options: { keys?: readonly string[] } = {}
): Promise<SettingsEditor> {
  const { t } = lang
  const target = contextTarget(context)
  const levelKind = levelKindOf(target)
  const entries = viewableEntries(staff).filter(
    (entry) => !options.keys || options.keys.includes(entry.key)
  )
  const plainKeys = entries.filter((entry) => !hasSecret(entry.type)).map((entry) => entry.key)
  const secretKeys = entries.filter((entry) => hasSecret(entry.type)).map((entry) => entry.key)
  const parentContext = parentReadContext(context)

  const read = await staffReadTransaction(async (client) => {
    const resolved = await settings.resolveMany(plainKeys, { ...settingContextOf(context), client })
    const parent = parentContext
      ? await settings.resolveMany(plainKeys, { ...parentContext, client })
      : null
    const secrets = await secretRows(client, context, secretKeys)
    const pending = await pendingRows(client, target, [...plainKeys, ...secretKeys])
    return { resolved, parent, secrets, pending }
  })
  const usage = entries.some((entry) => Object.values(QUOTA_KEYS).includes(entry.key))
    ? await quotaUsage()
    : null

  const owner = hasRole(staff, 'owner')
  const proposer: Proposer = { kind: 'staff', staff }
  // One scope lookup per power for the whole page, not one per entry.
  const scopes: ScopeMemo = new Map()
  const sendsSettings = owner || staffCan(staff, 'settings.view')
  const defaultName = t('console_context.source.default')

  const fields: SettingField[] = []
  for (const entry of entries) {
    const secret = hasSecret(entry.type)
    const resolved = secret ? secretResolved(entry, read.secrets) : read.resolved[entry.key]
    const parentResolved = !parentContext
      ? null
      : secret
        ? secretResolved(entry, read.secrets, target.level)
        : read.parent![entry.key]
    const source = settingSourceView(context, t, resolved)

    const parentName = parentNameOf(context, t, parentResolved) ?? defaultName

    const levelAllowed = entry.levels.includes(levelKind)
    const lockedAbove = resolved.lockedAt !== null && !source.here
    const state: FieldState = !levelAllowed
      ? 'level_not_allowed'
      : resolved.source.kind === 'env'
        ? 'env'
        : lockedAbove
          ? 'locked_above'
          : source.here
            ? 'here'
            : resolved.source.kind === 'value'
              ? 'inherited'
              : 'default'

    const control = secret ? 'readonly' : controlOf(entry.type)
    const ownPage = ownPageOf(entry)
    let reason: FieldReason | null = null
    if (secret) reason = 'secret'
    else if (ownPage) reason = 'own_page'
    else if (!levelAllowed) reason = 'level_not_allowed'
    else if (resolved.source.kind === 'env') reason = 'env'
    else if (lockedAbove) reason = 'locked_above'
    else if (!sendsSettings) reason = 'no_power'
    else {
      const refusal = await changeRefusal(proposer, entry, target, { clear: true }, scopes)
      if (refusal === 'owner_only' || refusal === 'out_of_scope') reason = refusal
      else if (refusal !== null) reason = 'no_power'
    }
    if (reason === null && control === 'readonly') reason = 'unsupported_type'
    // An open change on the same key and target: propose would refuse a
    // second one (`already_open`). Pemilik's own change supersedes it
    // instead (§7.4), so the field stays editable for Pemilik.
    const pendingRow = read.pending.find((row) => row.subject_key === entry.key)
    if (reason === null && pendingRow && !owner) reason = 'already_open'
    const editable = reason === null

    let lockedBy: SettingField['lockedBy'] = null
    if (lockedAbove && resolved.source.kind === 'value') {
      const level = resolved.source.level
      const param =
        level === 'global'
          ? chainContextReachable(staff, context, { kind: 'global' })
            ? contextParam({ kind: 'global' })
            : null
          : level !== 'school' &&
              level !== 'user' &&
              resolved.source.scopeId !== null &&
              chainContextReachable(staff, context, {
                kind: 'region',
                level: level as RegionLevel,
              })
            ? contextParam({ kind: 'region', id: resolved.source.scopeId })
            : null
      lockedBy = {
        name: source.kind === 'value' ? (source.scopeName ?? '') : '',
        href: param ? `/pengaturan?konteks=${param}&cari=${encodeURIComponent(entry.key)}` : null,
      }
    }

    let link: SettingField['link'] = null
    const history = mayOpenHistory(staff, entry) ? historyPathOf(entry.key) : null
    if (reason === 'secret' || reason === 'own_page') {
      const own = reachableOwnPage(staff, entry)
      if (own) link = { href: own, kind: 'own_page' }
      else if (history) link = { href: history, kind: 'history' }
    } else if (control === 'readonly' && history) {
      link = { href: history, kind: 'history' }
    }

    let pending: FieldPending | null = null
    if (pendingRow) {
      const display = pendingRow.clears
        ? secret
          ? t('configuration.value.secret_cleared')
          : parentName === defaultName
            ? defaultName
            : t('console_context.source.follows', { name: parentName })
        : secret
          ? t('configuration.value.secret_replaced')
          : formatSettingValue(lang, entry.key, pendingRow.new_value, entry.type)
      pending = {
        status: pendingRow.status,
        display,
        by: pendingRow.origin === 'school' ? null : pendingRow.proposer_name,
        at: iso(pendingRow.created_at),
        startsAt: pendingRow.starts_at ? iso(pendingRow.starts_at) : null,
      }
    }

    const defaultValue = secret ? null : defaultOf(entry)
    const secretSet = resolved.source.kind !== 'default'
    let extra: string | null = null
    if (usage && entry.key === QUOTA_KEYS.school) {
      extra = t('early_access.settings.quota_used', { used: formatNumber(usage.school.used) })
    } else if (usage && entry.key === QUOTA_KEYS.teacher) {
      extra = t('early_access.settings.quota_used', { used: formatNumber(usage.teacher.used) })
    }

    fields.push({
      key: entry.key,
      group: entry.group,
      label: t(labelKey(entry)),
      help: lang.has(helpKey(entry)) ? t(helpKey(entry)) : null,
      control,
      type: typeView(lang, entry.key, entry.type),
      value: secret ? null : resolved.value,
      display: secret
        ? secretSet
          ? SECRET_DISPLAY
          : t('configuration.value.empty')
        : formatSettingValue(lang, entry.key, resolved.value, entry.type),
      defaultValue,
      defaultDisplay: secret
        ? t('configuration.value.empty')
        : formatSettingValue(lang, entry.key, defaultValue, entry.type),
      source,
      state,
      editable,
      reason,
      lockable: editable && entry.lockable && target.level !== 'school',
      locked: resolved.lockedAt !== null && source.here,
      lockedBy,
      parentName,
      pending,
      link,
      extra,
    })
  }

  const used = new Set(fields.map((field) => field.group))
  return {
    groups: GROUPS.filter((group) => used.has(group)).map((group) => ({
      key: group,
      label: t(`console.feature_switches.groups.${group}`),
    })),
    fields,
    target,
  }
}
