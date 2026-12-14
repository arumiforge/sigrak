import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { RowLevel } from '../types.js'
import { featureDefault, type FeatureEntry } from './entries.js'
import {
  REGION_TARGET_LEVELS,
  refOf,
  subjectKeyOf,
  valueOfRow,
  type FeatureTarget,
  type FeatureValue,
  type RegionTargetLevel,
} from './targets.js'

/**
 * The database side of feature items in the change flow (RS-74 part a):
 * the columns an item keeps, the target's row and version, the schools
 * it reaches, and the write. `changes.ts` calls these inside its own
 * transaction; none of them checks a right.
 */

export interface FeatureColumns {
  level: RowLevel
  region_id: number | null
  school_id: number | null
  user_id: number | null
  staff_user_id: number | null
}

export interface FeatureRow {
  state: string | null
  percent: number | null
  locked: boolean
  version: number
}

/**
 * The item columns of a target (see `targets.ts`); null when the region
 * is not a province, regency or district or the school does not exist.
 */
export async function featureColumnsOf(
  client: QueryClientContract,
  target: FeatureTarget
): Promise<FeatureColumns | null> {
  const base = { region_id: null, school_id: null, user_id: null, staff_user_id: null } as const
  if (target.kind === 'school') {
    const school = await client.from('schools').where('id', target.schoolId).select('id').first()
    return school ? { ...base, level: 'school', school_id: target.schoolId } : null
  }
  if (target.kind === 'region') {
    const region = (await client
      .from('regions')
      .where('id', target.regionId)
      .select('level')
      .first()) as { level: string } | undefined
    if (!region || !(REGION_TARGET_LEVELS as readonly string[]).includes(region.level)) return null
    return { ...base, level: region.level as RegionTargetLevel, region_id: target.regionId }
  }
  return { ...base, level: 'global' }
}

function whereTarget(query: any, key: string, target: FeatureTarget) {
  const ref = refOf(target)
  query.where({ feature_key: key, target_kind: target.kind })
  if (ref === null) query.whereNull('target_ref')
  else query.where('target_ref', ref)
  return query
}

/** The name of a region or school target, for the pages; null for other kinds or a missing row. */
export async function featureRefNameOf(client: QueryClientContract, target: FeatureTarget) {
  if (target.kind !== 'region' && target.kind !== 'school') return null
  const row = (await client
    .from(target.kind === 'region' ? 'regions' : 'schools')
    .where('id', target.kind === 'region' ? target.regionId : target.schoolId)
    .select('name')
    .first()) as { name: string } | undefined
  return row?.name ?? null
}

/** The key of a region or school target in `featureRefNamesOf`; '' for other kinds. */
export function featureRefKey(target: FeatureTarget) {
  if (target.kind === 'region') return `region:${target.regionId}`
  if (target.kind === 'school') return `school:${target.schoolId}`
  return ''
}

/**
 * The names of the region and school targets among `targets`, one query
 * each, keyed by `featureRefKey` (a missing row has no entry).
 */
export async function featureRefNamesOf(
  client: QueryClientContract,
  targets: readonly FeatureTarget[]
): Promise<Map<string, string | null>> {
  const names = new Map<string, string | null>()
  const regionIds = new Set<number>()
  const schoolIds = new Set<number>()
  for (const target of targets) {
    if (target.kind === 'region') regionIds.add(Number(target.regionId))
    if (target.kind === 'school') schoolIds.add(Number(target.schoolId))
  }
  for (const [table, ids] of [
    ['regions', regionIds],
    ['schools', schoolIds],
  ] as const) {
    if (ids.size === 0) continue
    const rows = (await client
      .from(table)
      .whereIn('id', [...ids])
      .select('id', 'name')) as {
      id: number | string
      name: string
    }[]
    const prefix = table === 'regions' ? 'region' : 'school'
    for (const row of rows) names.set(`${prefix}:${Number(row.id)}`, row.name)
  }
  return names
}

/** The target's stored row, locked for the write when `forUpdate`. */
export async function featureRowOf(
  client: QueryClientContract,
  key: string,
  target: FeatureTarget,
  forUpdate = false
): Promise<FeatureRow | null> {
  const query = whereTarget(client.from('feature_targets'), key, target).select(
    'state',
    'percent',
    'locked',
    'version'
  )
  if (forUpdate) query.forUpdate()
  const row = (await query.first()) as FeatureRow | undefined
  return row ? { ...row, percent: row.percent === null ? null : Number(row.percent) } : null
}

/**
 * The version of a target: its row's version, else the last history
 * version, else 0 (kept rising across a clear, as for settings).
 */
export async function featureVersionOf(
  client: QueryClientContract,
  key: string,
  target: FeatureTarget,
  columns: FeatureColumns,
  forUpdate = false
) {
  const row = await featureRowOf(client, key, target, forUpdate)
  if (row) return { version: Number(row.version), row }
  const query = client.from('config_versions').where({
    subject_kind: 'feature',
    subject_key: subjectKeyOf(key, target),
    level: columns.level,
  })
  if (columns.region_id === null) query.whereNull('region_id')
  else query.where('region_id', columns.region_id)
  if (columns.school_id === null) query.whereNull('school_id')
  else query.where('school_id', columns.school_id)
  const history = (await query.max('version as version').first()) as
    { version: number | null } | undefined
  return { version: Number(history?.version ?? 0), row: null }
}

/**
 * What a target holds now: its own value, else the code default for
 * the Global target, else null (the steps below decide, §6.1).
 */
export function featureValueOf(entry: FeatureEntry, target: FeatureTarget, row: FeatureRow | null) {
  if (row) return valueOfRow(row)
  return target.kind === 'global' ? featureDefault(entry) : null
}

/**
 * How many schools a target reaches, for the summary (§8).
 *
 * - Rollout: the schools whose bucket (§6.2, `bucketOf(key, "school:<id>")`
 *   computed the same way in SQL) falls under the percent, so the count
 *   matches what the evaluator turns on; teachers without a school are
 *   not counted. No percent (a rollout that does not exist): none.
 * - Plan: plans are not recorded per school before R5 (D-576), so a plan
 *   target counts every school it may reach, not the schools it changes.
 */
export async function featureSchoolsReached(
  client: QueryClientContract,
  key: string,
  target: FeatureTarget,
  columns: FeatureColumns,
  options: { percent?: number | null } = {}
) {
  if (target.kind === 'school') return 1
  const query = client.from('schools as s')
  if (target.kind === 'level') query.where('s.level', target.ref)
  if (target.kind === 'region') {
    if (columns.level === 'regency') query.where('s.region_id', target.regionId)
    if (columns.level === 'district') query.where('s.district_id', target.regionId)
    if (columns.level === 'province') {
      query.join('regions as r', 'r.id', 's.region_id').where('r.parent_id', target.regionId)
    }
  }
  if (target.kind === 'rollout') {
    const percent = options.percent ?? 0
    if (percent <= 0) return 0
    if (percent < 100) {
      query.whereRaw(
        `('x' || substr(encode(sha256(convert_to(? || ':school:' || s.id::text, 'UTF8')), 'hex'), 1, 8))::bit(32)::bigint % 100 < ?`,
        [key, percent]
      )
    }
  }
  const row = (await query.count('* as total').first()) as { total: string | number } | undefined
  return Number(row?.total ?? 0)
}

/** Writes (or, for a clear, removes) one target with its new version. */
export async function writeFeatureTarget(
  client: QueryClientContract,
  key: string,
  target: FeatureTarget,
  change: {
    value: FeatureValue | null
    locked: boolean
    version: number
    staffId: number | null
    requestId: number
  }
) {
  if (change.value === null) {
    await whereTarget(client.from('feature_targets'), key, target).delete()
    return
  }
  const rollout = target.kind === 'rollout'
  await client.rawQuery(
    `INSERT INTO feature_targets (feature_key, target_kind, target_ref, state, percent, locked,
       version, change_request_id, updated_by_staff_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, now(), now())
     ON CONFLICT ON CONSTRAINT feature_targets_unique_target DO UPDATE
       SET state = EXCLUDED.state, percent = EXCLUDED.percent, locked = EXCLUDED.locked,
         version = EXCLUDED.version, change_request_id = EXCLUDED.change_request_id,
         updated_by_staff_id = EXCLUDED.updated_by_staff_id, updated_at = now()`,
    [
      key,
      target.kind,
      refOf(target),
      rollout ? null : change.value ? 'on' : 'off',
      rollout ? change.value : null,
      change.locked,
      change.version,
      change.requestId,
      change.staffId,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number | boolean)[]
  )
}
