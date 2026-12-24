import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import { SCHOOL_LEVELS, type SchoolLevel } from '#levels/school_levels'
import {
  applySchoolScope,
  hasRole,
  loadStaffAccess,
  regionScopeOf,
  schoolScopeOf,
  staffCan,
  type SchoolScope,
} from '#staff/access'
import type { StaffAbility } from '#staff/abilities'
import { twoFactorEnabled } from '#staff/two_factor'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { SITE_LINK_KEYS, SITE_SHIPPED_KEYS } from '../registry/business.js'
import { settings } from '../settings.js'
import type { Group } from '../types.js'
import {
  featureDefault,
  featureHelpKey,
  featureLabelKey,
  TARGET_KINDS,
  type FeatureEntry,
  type TargetKind,
} from './entries.js'
import {
  evaluateFeature,
  NO_SUBJECT,
  type Evaluation,
  type Subject,
  type TargetRow,
} from './evaluate.js'
import { featureRegistry } from './registry.js'
import { featureEnvOf, featureLevelDefaults, featureStampOf, liveCountCache } from './service.js'
import { PLAN_CODES, targetOfRow, type FeatureTargetView, type FeatureValue } from './targets.js'

/**
 * Sakelar fitur in the console (RS-74 part b, D-577; admin-panel.md
 * §11): what the list and detail pages show, the live count of a draft
 * target set, and the region and school search for new targets. Reads
 * only; every change goes through the change flow (`changes.ts`).
 *
 * Area (as Riwayat versi): Pemilik sees everything. Other staff see the
 * Global, plan, level and rollout targets, region targets in or below
 * their regions, and school targets within their school scope; the
 * waiting usulan and the last change follow the same rule. The summary
 * of a switch counts every target, since it describes what the switch
 * does, and shows no school or region.
 *
 * Schools have no status column yet, so every school counts as active.
 */

const POWER_VIEW: StaffAbility = 'features.view'
const POWER_MANAGE: StaffAbility = 'features.manage'
const COUNT_BATCH = 1000
/** The detail page's count is kept this long per stamp, so new schools show up too. */
const COUNT_CACHE_MS = 5 * 60 * 1000
const COUNT_CACHE_SIZE = 500
const SEARCH_LIMIT = 20

/** `features.help_requests` → `help-requests` (the URL's name, D-577). */
export function featureNameOf(key: string) {
  return key.replace(/^features\./, '').replace(/_/g, '-')
}

/** The entry of a URL name, or null when none has that name. */
export function featureOfName(name: string): FeatureEntry | null {
  if (!/^[a-z0-9-]{1,80}$/.test(name)) return null
  const key = `features.${name.replace(/-/g, '_')}`
  return featureRegistry.has(key) ? featureRegistry.get(key) : null
}

export type SummaryKind =
  'all_on' | 'all_off' | 'emergency_off' | 'rollout' | 'regions' | 'schools' | 'mixed' | 'env'

export interface FeatureSummary {
  kind: SummaryKind
  percent?: number
  count?: number
}

export interface FeatureListItem {
  key: string
  /** The URL name: `help-requests` for `features.help_requests`. */
  name: string
  group: Group
  labelKey: string
  helpKey: string
  summary: FeatureSummary
  /** `core` or the add-on code of `features.plan_mapping`. */
  planRole: string
  lastChange: { at: string; by: string | null } | null
  /** Open usulan on this switch (within the viewer's area). */
  waiting: number
  /** The env holds the switch: changes are stored but have no effect while it does. */
  envWins: boolean
}

export interface FeatureTargetItem {
  kind: TargetKind
  /** Plan or level code, region or school id as text; null for global and rollout. */
  ref: string | null
  refName: string | null
  /** On or off; null for a rollout. */
  state: boolean | null
  /** A rollout's percent; null otherwise. */
  percent: number | null
  locked: boolean
  version: number
}

export interface PendingItem {
  requestId: number
  status: string
  urgent: boolean
  proposedByName: string | null
  /** The viewer proposed it (may withdraw it on Persetujuan). */
  mine: boolean
  createdAt: string
  featureTarget: FeatureTargetView
  /** The proposed value: on/off, a percent, or null for a clear. */
  next: FeatureValue | null
  clears: boolean
  locked: boolean
}

interface StoredRow {
  feature_key: string
  target_kind: TargetKind
  target_ref: string | null
  state: 'on' | 'off' | null
  percent: number | string | null
  locked: boolean
}

function toTargetRow(row: StoredRow): TargetRow {
  return {
    kind: row.target_kind,
    ref: row.target_ref,
    state: row.state,
    percent: row.percent === null ? null : Number(row.percent),
    locked: row.locked,
  }
}

/** What a switch does now, in one line of the list (D-577). */
export function summaryOf(
  entry: FeatureEntry,
  rows: readonly TargetRow[],
  schoolCount = 0
): FeatureSummary {
  const env = featureEnvOf(entry)
  if (env.env || env.envOff) return { kind: 'env' }
  const global = rows.find((row) => row.kind === 'global' && row.state !== null)
  if (global?.state === 'off') return { kind: global.locked ? 'emergency_off' : 'all_off' }
  const others = rows.filter((row) => row.kind !== 'global' && row.kind !== 'school')
  const count = others.length + schoolCount
  if (count === 0) {
    const on = global ? global.state === 'on' : featureDefault(entry)
    return { kind: on ? 'all_on' : 'all_off' }
  }
  const kinds = new Set<TargetKind>(others.map((row) => row.kind))
  if (schoolCount > 0) kinds.add('school')
  if (kinds.size === 1 && kinds.has('rollout')) {
    return { kind: 'rollout', percent: others[0].percent ?? 0 }
  }
  if (kinds.size === 1 && kinds.has('region')) return { kind: 'regions', count }
  if (kinds.size === 1 && kinds.has('school')) return { kind: 'schools', count }
  return { kind: 'mixed', count }
}

/**
 * Limits a query to the viewer's area (see above). `kinds` picks the
 * rows of each sort; `sc` must be the joined schools table.
 */
function applyArea(
  query: any,
  staff: StaffUser,
  regionColumn: string,
  kinds: { global: (q: any) => void; school: (q: any) => void; region: (q: any) => void }
) {
  if (hasRole(staff, 'owner')) return query
  const scope = schoolScopeOf(staff, POWER_VIEW)
  const regions = regionScopeOf(staff, POWER_VIEW)
  return query.where((outer: any) => {
    outer
      .where((inner: any) => kinds.global(inner))
      .orWhere((inner: any) => {
        kinds.school(inner)
        applySchoolScope(inner, scope, 'sc')
      })
      .orWhere((inner: any) => {
        kinds.region(inner)
        if (regions === null) return
        inner.whereRaw(
          `${regionColumn} IN (SELECT r.id FROM regions r LEFT JOIN regions up ON up.id = r.parent_id
             WHERE r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
               OR up.parent_id = ANY(?::bigint[]))`,
          [regions, regions, regions]
        )
      })
  })
}

const byLevel = (alias: string) => ({
  global: (q: any) => q.where(`${alias}.level`, 'global'),
  school: (q: any) => q.where(`${alias}.level`, 'school'),
  region: (q: any) => q.whereIn(`${alias}.level`, ['province', 'regency', 'district']),
})

/** Items and versions of a feature key: the key itself or one of its `key:kind:ref` keys. */
function whereFeatureKey(query: any, column: string, key: string) {
  return query.where((inner: any) => {
    inner.where(column, key).orWhere(column, 'like', `${escapeLike(key)}:%`)
  })
}

function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`)
}

const featureKeyExpr = (column: string) => `split_part(${column}, ':', 1)`

/** Open usulan per feature key, within the viewer's area. */
async function waitingCounts(client: QueryClientContract, staff: StaffUser, key?: string) {
  const query = client
    .from('setting_change_items as i')
    .leftJoin('schools as sc', 'sc.id', 'i.school_id')
    .where('i.subject_kind', 'feature')
    .where('i.is_open', true)
  if (key) whereFeatureKey(query, 'i.subject_key', key)
  applyArea(query, staff, 'i.region_id', byLevel('i'))
  const rows = (await query
    .groupByRaw(featureKeyExpr('i.subject_key'))
    .select(client.raw(`${featureKeyExpr('i.subject_key')} as feature_key`))
    .countDistinct('i.change_request_id as total')) as { feature_key: string; total: string }[]
  return new Map(rows.map((row) => [row.feature_key, Number(row.total)]))
}

/** The last applied version per feature key, within the viewer's area. */
async function lastChanges(client: QueryClientContract, staff: StaffUser, key?: string) {
  const query = client
    .from('config_versions as v')
    .leftJoin('staff_users as a', 'a.id', 'v.actor_staff_id')
    .leftJoin('schools as sc', 'sc.id', 'v.school_id')
    .where('v.subject_kind', 'feature')
  if (key) whereFeatureKey(query, 'v.subject_key', key)
  applyArea(query, staff, 'v.region_id', byLevel('v'))
  const rows = (await query
    .orderByRaw(`${featureKeyExpr('v.subject_key')}, v.created_at DESC, v.id DESC`)
    .select(
      // DISTINCT ON takes an expression here, which `distinctOn` does not.
      client.raw(
        `DISTINCT ON (${featureKeyExpr('v.subject_key')}) ${featureKeyExpr('v.subject_key')} as feature_key`
      ),
      'v.created_at',
      'a.name as actor_name'
    )) as { feature_key: string; created_at: Date | string; actor_name: string | null }[]
  return new Map(
    rows.map((row) => [
      row.feature_key,
      { at: new Date(row.created_at).toISOString(), by: row.actor_name ?? null },
    ])
  )
}

/** `core` or the add-on code a feature starts as (`features.plan_mapping`). */
async function planRoles() {
  const mapping = await settings.get<Record<string, string>>('features.plan_mapping')
  return (entry: FeatureEntry) => mapping[entry.key] ?? entry.addOn ?? 'core'
}

/** What the viewer may do on the pages (the server checks every action again). */
export function featureRights(staff: StaffUser, entry?: FeatureEntry) {
  const owner = hasRole(staff, 'owner')
  const manage = owner || staffCan(staff, POWER_MANAGE)
  return {
    manage,
    owner,
    twoFactor: twoFactorEnabled(staff),
    allowedKinds: entry ? allowedKinds(staff, entry, manage, owner) : [],
  }
}

/**
 * The target kinds the viewer may propose (D-576, as `checkFeatureRight`):
 * Global, plan and rollout need a power that reaches every school; a
 * level an unlimited area limited to levels; a region an area without
 * a level limit naming regions; a school any area.
 */
function allowedKinds(
  staff: StaffUser,
  entry: FeatureEntry,
  manage: boolean,
  owner: boolean
): TargetKind[] {
  if (!manage) return []
  if (owner) return [...entry.targets]
  const scope: SchoolScope = schoolScopeOf(staff, POWER_MANAGE)
  const may = (kind: TargetKind) => {
    if (scope.all) return true
    switch (kind) {
      case 'level':
        return scope.areas.some(
          (area) =>
            area.regionIds.length === 0 && area.schoolIds.length === 0 && area.levels.length > 0
        )
      case 'region':
        return scope.areas.some((area) => area.levels.length === 0 && area.regionIds.length > 0)
      case 'school':
        return scope.areas.length > 0
      default:
        return false
    }
  }
  return TARGET_KINDS.filter((kind) => entry.targets.includes(kind) && may(kind))
}

function listItem(
  entry: FeatureEntry,
  rows: readonly TargetRow[],
  schoolCount: number,
  extra: Pick<FeatureListItem, 'planRole' | 'lastChange' | 'waiting'>
): FeatureListItem {
  const env = featureEnvOf(entry)
  return {
    key: entry.key,
    name: featureNameOf(entry.key),
    group: entry.group,
    labelKey: featureLabelKey(entry),
    helpKey: featureHelpKey(entry),
    summary: summaryOf(entry, rows, schoolCount),
    ...extra,
    envWins: Boolean(env.env || env.envOff),
  }
}

/** The `console/features` page: every switch and the two public-site settings. */
export async function featureList(staff: StaffUser) {
  await loadStaffAccess(staff)
  const roleOf = await planRoles()
  const data = await staffTransaction(async (client) => {
    const rows = (await client
      .from('feature_targets')
      .whereNot('target_kind', 'school')
      .select(
        'feature_key',
        'target_kind',
        'target_ref',
        'state',
        'percent',
        'locked'
      )) as StoredRow[]
    const schoolCounts = (await client
      .from('feature_targets')
      .where('target_kind', 'school')
      .groupBy('feature_key')
      .select('feature_key')
      .count('* as total')) as { feature_key: string; total: string }[]
    const siteWaiting = (await client
      .from('setting_change_items')
      .where('subject_kind', 'setting')
      .whereIn('subject_key', ['site.shipped', 'site.links'])
      .where('is_open', true)
      .countDistinct('change_request_id as total')
      .first()) as { total: string } | undefined
    return {
      rows,
      schools: new Map(schoolCounts.map((row) => [row.feature_key, Number(row.total)])),
      waiting: await waitingCounts(client, staff),
      last: await lastChanges(client, staff),
      siteWaiting: Number(siteWaiting?.total ?? 0),
    }
  })
  const features = featureRegistry.all().map((entry) =>
    listItem(
      entry,
      data.rows.filter((row) => row.feature_key === entry.key).map(toTargetRow),
      data.schools.get(entry.key) ?? 0,
      {
        planRole: roleOf(entry),
        lastChange: data.last.get(entry.key) ?? null,
        waiting: data.waiting.get(entry.key) ?? 0,
      }
    )
  )
  return { features, siteWaiting: data.siteWaiting }
}

const KIND_ORDER: Record<TargetKind, number> = {
  global: 0,
  rollout: 1,
  plan: 2,
  level: 3,
  region: 4,
  school: 5,
}

/** The `console/feature` page's data for one switch. */
export async function featureDetail(staff: StaffUser, entry: FeatureEntry) {
  await loadStaffAccess(staff)
  const roleOf = await planRoles()
  const data = await staffTransaction(async (client) => {
    const all = (await client
      .from('feature_targets')
      .where('feature_key', entry.key)
      .select(
        'feature_key',
        'target_kind',
        'target_ref',
        'state',
        'percent',
        'locked'
      )) as StoredRow[]
    const shownQuery = client
      .from('feature_targets as t')
      .leftJoin('regions as rg', 'rg.id', 't.region_id')
      .leftJoin('schools as sc', 'sc.id', 't.school_id')
      .where('t.feature_key', entry.key)
    applyArea(shownQuery, staff, 't.region_id', {
      global: (q) => q.whereIn('t.target_kind', ['global', 'plan', 'level', 'rollout']),
      school: (q) => q.where('t.target_kind', 'school'),
      region: (q) => q.where('t.target_kind', 'region'),
    })
    const shown = (await shownQuery.select(
      't.target_kind',
      't.target_ref',
      't.state',
      't.percent',
      't.locked',
      't.version',
      'rg.name as region_name',
      'sc.name as school_name'
    )) as (StoredRow & {
      version: number
      region_name: string | null
      school_name: string | null
    })[]
    const pendingQuery = client
      .from('setting_change_items as i')
      .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
      .leftJoin('staff_users as s', 's.id', 'r.proposed_by_staff_id')
      .leftJoin('schools as sc', 'sc.id', 'i.school_id')
      .leftJoin('regions as rg', 'rg.id', 'i.region_id')
      .where('i.subject_kind', 'feature')
      .where('i.is_open', true)
    whereFeatureKey(pendingQuery, 'i.subject_key', entry.key)
    applyArea(pendingQuery, staff, 'i.region_id', byLevel('i'))
    const pending = (await pendingQuery
      .orderBy('r.created_at', 'asc')
      .orderBy('i.id', 'asc')
      .select(
        'i.subject_key',
        'i.level',
        'i.region_id',
        'i.school_id',
        'i.new_value',
        'i.clears',
        'i.locked',
        'r.id as request_id',
        'r.status',
        'r.urgent',
        'r.proposed_by_staff_id',
        'r.created_at',
        's.name as proposer_name',
        'rg.name as region_name',
        'sc.name as school_name'
      )) as any[]
    return {
      all: all.map(toTargetRow),
      shown,
      pending,
      last: await lastChanges(client, staff, entry.key),
      waiting: await waitingCounts(client, staff, entry.key),
    }
  })
  const schoolCount = data.all.filter((row) => row.kind === 'school').length
  const env = featureEnvOf(entry)
  const feature = {
    ...listItem(entry, data.all, schoolCount, {
      planRole: roleOf(entry),
      lastChange: data.last.get(entry.key) ?? null,
      waiting: data.waiting.get(entry.key) ?? 0,
    }),
    /** The target kinds this switch allows (the Global target always). */
    targets: [...entry.targets],
    /** "Bawaan SIGRAK": the code default. */
    default: featureDefault(entry),
    /** The env var that decides the switch now (set to on/off); null when none does. */
    env: env.env?.name ?? env.envOff?.name ?? null,
  }
  const targets: FeatureTargetItem[] = data.shown
    .map((row) => ({
      kind: row.target_kind,
      ref: row.target_ref,
      refName:
        row.target_kind === 'region'
          ? row.region_name
          : row.target_kind === 'school'
            ? row.school_name
            : null,
      state: row.state === null ? null : row.state === 'on',
      percent: row.percent === null ? null : Number(row.percent),
      locked: row.locked,
      version: Number(row.version),
    }))
    .sort(
      (a, b) =>
        KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
        (a.refName ?? a.ref ?? '').localeCompare(b.refName ?? b.ref ?? '')
    )
  const pending: PendingItem[] = []
  for (const row of data.pending) {
    const parsed = targetOfRow(row)
    if (!parsed || parsed.key !== entry.key) continue
    const kind = parsed.target.kind
    pending.push({
      requestId: Number(row.request_id),
      status: row.status,
      urgent: Boolean(row.urgent),
      proposedByName: row.proposer_name ?? null,
      mine: Number(row.proposed_by_staff_id) === staff.id,
      createdAt: new Date(row.created_at).toISOString(),
      featureTarget: {
        kind,
        ref:
          kind === 'plan' || kind === 'level'
            ? parsed.target.ref
            : kind === 'region'
              ? String(parsed.target.regionId)
              : kind === 'school'
                ? String(parsed.target.schoolId)
                : null,
        refName: kind === 'region' ? row.region_name : kind === 'school' ? row.school_name : null,
      },
      next: row.clears ? null : (row.new_value as FeatureValue),
      clears: Boolean(row.clears),
      locked: Boolean(row.locked),
    })
  }
  return {
    feature,
    targets,
    pending,
    // The count now, within the viewer's area as `/hitung` answers it.
    count: await storedCount(entry, data.all, countScopeOf(staff)),
    options: {
      plans: [...PLAN_CODES],
      levels: [...SCHOOL_LEVELS],
      regionSearchUrl: '/sakelar-fitur/cari-wilayah',
      schoolSearchUrl: '/sakelar-fitur/cari-sekolah',
    },
  }
}

/** A target of a draft set as the live count takes it (`ref` as in the props). */
export interface DraftTarget {
  kind: TargetKind
  ref?: string | null
  state?: boolean | null
  percent?: number | null
  locked?: boolean
}

/**
 * The draft target set as evaluator rows: kinds the switch does not
 * allow, and targets without a value, are left out.
 */
export function draftRows(entry: FeatureEntry, targets: readonly DraftTarget[]): TargetRow[] {
  const rows: TargetRow[] = []
  for (const target of targets) {
    if (!entry.targets.includes(target.kind)) continue
    const keyed = target.kind !== 'global' && target.kind !== 'rollout'
    if (keyed && !target.ref) continue
    if (target.kind === 'rollout') {
      if (typeof target.percent !== 'number') continue
      rows.push({ kind: 'rollout', ref: null, state: null, percent: target.percent, locked: false })
      continue
    }
    if (typeof target.state !== 'boolean') continue
    rows.push({
      kind: target.kind,
      ref: keyed ? String(target.ref) : null,
      state: target.state ? 'on' : 'off',
      percent: null,
      locked: Boolean(target.locked) && (target.kind === 'global' || target.kind === 'region'),
    })
  }
  return rows
}

/** One change of the draft as the detail page sends it (`FeatureChangeInput` without the key). */
export interface DraftChange {
  target: { kind: TargetKind; ref?: string; regionId?: number; schoolId?: number }
  state?: boolean
  percent?: number
  clear?: boolean
  locked?: boolean
}

/**
 * The stored targets with the draft's changes applied, as evaluator
 * rows: a change replaces or clears the target it names.
 */
export function rowsWithChanges(
  entry: FeatureEntry,
  stored: readonly TargetRow[],
  changes: readonly DraftChange[]
): TargetRow[] {
  const idOf = (kind: TargetKind, ref: string | null) => `${kind}:${ref ?? ''}`
  const rows = new Map(stored.map((row) => [idOf(row.kind, row.ref), row]))
  for (const change of changes) {
    const { kind } = change.target
    const ref = changeRefOf(change)
    const id = idOf(kind, ref)
    if (change.clear) {
      rows.delete(id)
      continue
    }
    const [row] = draftRows(entry, [
      { kind, ref, state: change.state, percent: change.percent, locked: change.locked },
    ])
    if (row) rows.set(id, row)
  }
  return [...rows.values()]
}

/** The `ref` a draft change names: plan or level code, region or school id as text; null otherwise. */
function changeRefOf(change: DraftChange): string | null {
  const { kind } = change.target
  const raw =
    kind === 'region'
      ? (change.target.regionId ?? change.target.ref)
      : kind === 'school'
        ? (change.target.schoolId ?? change.target.ref)
        : kind === 'plan' || kind === 'level'
          ? change.target.ref
          : null
  return raw === null || raw === undefined ? null : String(raw)
}

/**
 * The area of the live count (RS-74 review): null for Pemilik and staff
 * whose `features.view` reaches every school (national totals), else
 * that power's school scope. A scoped count counts only the schools in
 * the area and takes only draft targets inside it, so it tells nothing
 * about schools or regions elsewhere.
 */
export function countScopeOf(staff: StaffUser): SchoolScope | null {
  if (hasRole(staff, 'owner')) return null
  const scope = schoolScopeOf(staff, POWER_VIEW)
  return scope.all ? null : scope
}

const idText = (ref: string | null | undefined) => (ref && /^\d{1,18}$/.test(ref) ? ref : null)

/**
 * Which region and school refs of `items` lie in the viewer's area:
 * a region in or below the power's regions (as on the detail page) or
 * above a school of the area, a school within its school scope. Other
 * kinds always pass.
 */
async function refsInArea(
  staff: StaffUser,
  scope: SchoolScope,
  items: readonly { kind: TargetKind; ref: string | null }[]
) {
  const regionRefs = [
    ...new Set(items.filter((item) => item.kind === 'region').map((item) => idText(item.ref))),
  ].filter((ref): ref is string => ref !== null)
  const schoolRefs = [
    ...new Set(items.filter((item) => item.kind === 'school').map((item) => idText(item.ref))),
  ].filter((ref): ref is string => ref !== null)
  const regions = regionScopeOf(staff, POWER_VIEW)
  return staffTransaction(async (client) => {
    let regionIds = new Set<string>()
    if (regionRefs.length > 0) {
      if (regions === null) regionIds = new Set(regionRefs)
      else {
        const rows = (await client
          .from('regions as r')
          .leftJoin('regions as up', 'up.id', 'r.parent_id')
          .whereRaw('r.id = ANY(?::bigint[])', [regionRefs])
          .where((inner) => {
            if (regions.length > 0) {
              inner
                .whereRaw('r.id = ANY(?::bigint[])', [regions])
                .orWhereRaw('r.parent_id = ANY(?::bigint[])', [regions])
                .orWhereRaw('up.parent_id = ANY(?::bigint[])', [regions])
            }
            // A region above the area (the province over a regency, or
            // the regions of a school list) holds schools in it, so it
            // counts too.
            inner.orWhereExists((exists) => {
              exists.from('schools as sa').whereRaw(
                `(sa.region_id = r.id OR sa.district_id = r.id
                    OR sa.region_id IN (SELECT c.id FROM regions c WHERE c.parent_id = r.id))`
              )
              applySchoolScope(exists, scope, 'sa')
            })
          })
          .select('r.id')) as { id: number | string }[]
        regionIds = new Set(rows.map((row) => String(row.id)))
      }
    }
    let schoolIds = new Set<string>()
    if (schoolRefs.length > 0) {
      const query = client.from('schools as sc').whereRaw('sc.id = ANY(?::bigint[])', [schoolRefs])
      applySchoolScope(query, scope, 'sc')
      const rows = (await query.select('sc.id')) as { id: number | string }[]
      schoolIds = new Set(rows.map((row) => String(row.id)))
    }
    return (item: { kind: TargetKind; ref: string | null }) => {
      if (item.kind === 'region') return item.ref !== null && regionIds.has(item.ref)
      if (item.kind === 'school') return item.ref !== null && schoolIds.has(item.ref)
      return true
    }
  })
}

/** A draft target set without the region and school targets outside the viewer's area. */
export async function draftRowsInArea(
  staff: StaffUser,
  scope: SchoolScope,
  rows: readonly TargetRow[]
) {
  const inArea = await refsInArea(staff, scope, rows)
  return rows.filter((row) => inArea(row))
}

/** A draft change list without the changes to region and school targets outside the viewer's area. */
export async function draftChangesInArea<Change extends DraftChange>(
  staff: StaffUser,
  scope: SchoolScope,
  changes: readonly Change[]
) {
  const items = changes.map((change) => ({ kind: change.target.kind, ref: changeRefOf(change) }))
  const inArea = await refsInArea(staff, scope, items)
  return changes.filter((_, index) => inArea(items[index]))
}

/** A switch's stored targets as evaluator rows (for the live count of a change list). */
export async function storedRows(entry: FeatureEntry) {
  return staffTransaction(async (client) => {
    const rows = (await client
      .from('feature_targets')
      .where('feature_key', entry.key)
      .select(
        'feature_key',
        'target_kind',
        'target_ref',
        'state',
        'percent',
        'locked'
      )) as StoredRow[]
    return rows.map(toTargetRow)
  })
}

/**
 * How many schools a target set turns the switch on for (D-577): the
 * evaluator over every school (with `scope`, only the schools in it),
 * in batches with the level and region chain from one query each.
 * Writes nothing. Plans are not recorded per school before R5, so plan
 * targets are left out and every add-on is held.
 */
export async function liveCount(
  entry: FeatureEntry,
  rows: readonly TargetRow[],
  scope: SchoolScope | null = null
) {
  const env = featureEnvOf(entry)
  const input = {
    key: entry.key,
    defaultValue: featureDefault(entry),
    addOn: null,
    targets: rows,
    ...env,
    ...(await featureLevelDefaults(entry)),
  }
  return staffTransaction(async (client) => {
    let on = 0
    let total = 0
    let after = 0
    for (;;) {
      const query = client
        .from('schools as s')
        .leftJoin('regions as r', 'r.id', 's.region_id')
        .where('s.id', '>', after)
      // A scoped viewer counts only the schools in their area (`countScopeOf`).
      if (scope) applySchoolScope(query, scope, 's')
      const batch = (await query
        .orderBy('s.id', 'asc')
        .limit(COUNT_BATCH)
        .select(
          's.id',
          's.level',
          's.region_id',
          's.district_id',
          'r.parent_id as province_id'
        )) as {
        id: number | string
        level: string | null
        region_id: number | string | null
        district_id: number | string | null
        province_id: number | string | null
      }[]
      for (const school of batch) {
        const subject: Subject = {
          ...NO_SUBJECT,
          schoolId: Number(school.id),
          levels: school.level ? [school.level] : [],
          regions: {
            province: school.province_id === null ? null : Number(school.province_id),
            regency: school.region_id === null ? null : Number(school.region_id),
            district: school.district_id === null ? null : Number(school.district_id),
          },
        }
        if (evaluateFeature(input, subject).enabled) on += 1
        total += 1
      }
      if (batch.length < COUNT_BATCH) break
      after = Number(batch[batch.length - 1].id)
    }
    return { on, total }
  })
}

/**
 * The detail page's count of the stored targets, kept per feature,
 * `features` stamp and area (QA review): a page view does not scan every
 * school again until a target changes or the entry is five minutes old.
 * `/hitung` always counts afresh (limited per account).
 */
async function storedCount(
  entry: FeatureEntry,
  rows: readonly TargetRow[],
  scope: SchoolScope | null
) {
  const stamp = await staffTransaction((client) => featureStampOf(client))
  const cacheKey = JSON.stringify([entry.key, stamp, featureEnvOf(entry), scope])
  const now = Date.now()
  const hit = liveCountCache.get(cacheKey)
  if (hit && now - hit.checkedAt < COUNT_CACHE_MS) return { ...hit.value }
  const value = await liveCount(entry, rows, scope)
  if (liveCountCache.size >= COUNT_CACHE_SIZE) liveCountCache.clear()
  liveCountCache.set(cacheKey, { checkedAt: now, value })
  return { ...value }
}

/**
 * Regions a viewer may target (`cari-wilayah`): provinces, regencies
 * and districts by name; staff whose power does not reach every school
 * only the regions their areas without a level limit name (D-576).
 */
export async function searchRegions(staff: StaffUser, q: string) {
  await loadStaffAccess(staff)
  const owner = hasRole(staff, 'owner')
  const scope = schoolScopeOf(staff, POWER_MANAGE)
  const ids =
    owner || scope.all
      ? null
      : [
          ...new Set(
            scope.areas.filter((area) => area.levels.length === 0).flatMap((a) => a.regionIds)
          ),
        ]
  if (ids !== null && ids.length === 0) return []
  return staffTransaction(async (client) => {
    const query = client
      .from('regions as rg')
      .leftJoin('regions as up', 'up.id', 'rg.parent_id')
      .whereIn('rg.level', ['province', 'regency', 'district'])
      .where('rg.name', 'ilike', `%${escapeLike(q)}%`)
    if (ids !== null) query.whereIn('rg.id', ids)
    const rows = (await query
      .orderBy('rg.name', 'asc')
      .orderBy('rg.id', 'asc')
      .limit(SEARCH_LIMIT)
      .select('rg.id', 'rg.name', 'rg.level', 'up.name as parent_name')) as {
      id: number | string
      name: string
      level: string
      parent_name: string | null
    }[]
    return rows.map((row) => ({
      id: Number(row.id),
      ref: String(row.id),
      name: row.name,
      /** The region layer: `province`, `regency` or `district`. */
      kind: row.level,
      parentName: row.parent_name,
    }))
  })
}

/** Schools a viewer may target (`cari-sekolah`): by name or NPSN, within the power's scope. */
export async function searchSchools(staff: StaffUser, q: string) {
  await loadStaffAccess(staff)
  const owner = hasRole(staff, 'owner')
  const scope: SchoolScope = owner ? { all: true } : schoolScopeOf(staff, POWER_MANAGE)
  return staffTransaction(async (client) => {
    const query = client
      .from('schools as schools')
      .leftJoin('regions as rg', 'rg.id', 'schools.region_id')
      .where((inner) => {
        inner
          .where('schools.name', 'ilike', `%${escapeLike(q)}%`)
          .orWhere('schools.npsn', 'like', `${escapeLike(q)}%`)
      })
    applySchoolScope(query, scope, 'schools')
    const rows = (await query
      .orderBy('schools.name', 'asc')
      .orderBy('schools.id', 'asc')
      .limit(SEARCH_LIMIT)
      .select(
        'schools.id',
        'schools.name',
        'schools.npsn',
        'schools.level',
        'rg.name as region_name'
      )) as {
      id: number | string
      name: string
      npsn: string | null
      level: SchoolLevel | null
      region_name: string | null
    }[]
    return rows.map((row) => ({
      id: Number(row.id),
      ref: String(row.id),
      name: row.name,
      npsn: row.npsn,
      level: row.level,
      regionName: row.region_name,
    }))
  })
}

/** The keys and labels of the public-site settings on the list page. */
export function siteView(
  flags: { shipped: Record<string, boolean>; links: Record<string, boolean> },
  routeExists: (key: string) => boolean
) {
  return {
    shipped: SITE_SHIPPED_KEYS.map((key) => ({
      key,
      value: Boolean(flags.shipped[key]),
      labelKey: `marketing.features.names.${key}`,
    })),
    links: SITE_LINK_KEYS.map((key) => ({
      key,
      value: Boolean(flags.links[key]),
      labelKey: `marketing.nav.${key}`,
      routeExists: routeExists(key),
    })),
  }
}

/**
 * Each switch's state for one subject (RS-77 part b, admin-panel.md §5):
 * the console's context as a subject (Nasional: no subject, so a rollout
 * is left out; a Wilayah: its region chain; a Sekolah: the school with
 * its level and chain). Read as read-only staff, which sees the school's
 * own targets; the evaluation is the same pure one the service runs.
 */
export async function featureEvaluationsAt(subject: Subject) {
  const roleOf = await planRoles()
  const rows = await staffReadTransaction(async (client) => {
    const query = client
      .from('feature_targets')
      .select('feature_key', 'target_kind', 'target_ref', 'state', 'percent', 'locked')
    query.where((where: any) => {
      where.whereNot('target_kind', 'school')
      if (subject.schoolId) {
        where.orWhere((own: any) =>
          own.where('target_kind', 'school').where('target_ref', String(subject.schoolId))
        )
      }
    })
    return (await query) as StoredRow[]
  })
  const out = new Map<string, Evaluation>()
  for (const entry of featureRegistry.all()) {
    const role = roleOf(entry)
    const levelDefaults = await featureLevelDefaults(entry)
    out.set(
      entry.key,
      evaluateFeature(
        {
          key: entry.key,
          defaultValue: featureDefault(entry),
          ...levelDefaults,
          ...featureEnvOf(entry),
          addOn: role === 'core' ? null : role,
          targets: rows.filter((row) => row.feature_key === entry.key).map(toTargetRow),
        },
        subject
      )
    )
  }
  return out
}
