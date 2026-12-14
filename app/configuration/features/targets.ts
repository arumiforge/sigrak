import { SCHOOL_LEVELS } from '#levels/school_levels'
import type { RowLevel } from '../types.js'
import type { FeatureEntry, TargetKind } from './entries.js'

/**
 * Switch targets in the change flow (RS-74 part a, D-576): what a
 * change to one target looks like, and where its change items and
 * `config_versions` rows keep it.
 *
 * - `school` targets: level `school` with `school_id`, key `features.x`.
 * - `region` targets: the region's level (`province`, `regency`,
 *   `district`) with `region_id`, key `features.x`.
 * - `global`, `plan`, `level` and `rollout` targets: level `global`,
 *   the target in the key: `features.x`, `features.x:plan:guru`,
 *   `features.x:level:sd`, `features.x:rollout`.
 *
 * So a school reads only its own target's history (RLS on `school_id`)
 * and the Global and Wilayah rows, never another school's.
 *
 * Values: a switch is `true` (on) or `false` (off); a rollout is its
 * percent; a cleared target is null.
 */

/** Plan codes (admin-panel.md §11, D-576). */
export const PLAN_CODES = ['guru', 'sekolah', 'pengawas'] as const
export type PlanCode = (typeof PLAN_CODES)[number]

/** The region layers a target may name (D-576 validation). */
export const REGION_TARGET_LEVELS = ['province', 'regency', 'district'] as const
export type RegionTargetLevel = (typeof REGION_TARGET_LEVELS)[number]

export type FeatureTarget =
  | { kind: 'global' }
  | { kind: 'rollout' }
  | { kind: 'plan'; ref: string }
  | { kind: 'level'; ref: string }
  | { kind: 'region'; regionId: number }
  | { kind: 'school'; schoolId: number }

export interface FeatureChangeInput {
  subject: 'feature'
  key: string
  target: FeatureTarget
  /** On or off; every target but `rollout`. Ignored when `clear` is set. */
  state?: boolean
  /** Percent of the schools, 0–100; only `rollout`. Ignored when `clear` is set. */
  percent?: number
  /** Remove the target so the steps below decide again (§6.1). */
  clear?: boolean
  /** Lock the target for those below it (`global` and `region` only). */
  locked?: boolean
  /** The target's version when the change was drafted; a moved one refuses (`changed_meanwhile`). */
  baseVersion?: number
}

export type FeatureValue = boolean | number

export function isFeatureInput(input: unknown): input is FeatureChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'feature'
  )
}

/** `target_ref` of a target: plan or level code, region or school id; null for global and rollout. */
export function refOf(target: FeatureTarget): string | null {
  switch (target.kind) {
    case 'plan':
    case 'level':
      return target.ref
    case 'region':
      return String(target.regionId)
    case 'school':
      return String(target.schoolId)
    default:
      return null
  }
}

/**
 * A target as the Ringkasan and Persetujuan pages get it (RS-74 review
 * contract): the kind, `target_ref` (plan or level code, region or
 * school id as text; null for global and rollout) and, for a region or
 * school, its name.
 */
export interface FeatureTargetView {
  kind: TargetKind
  ref: string | null
  /** The region's or school's name for those targets; null otherwise or when unknown. */
  refName: string | null
}

export function featureTargetView(
  target: FeatureTarget | undefined | null,
  refName: string | null = null
): FeatureTargetView | null {
  return target ? { kind: target.kind, ref: refOf(target), refName } : null
}

/** The change item's and version's `subject_key` for a target (see above). */
export function subjectKeyOf(key: string, target: FeatureTarget) {
  if (target.kind === 'plan' || target.kind === 'level')
    return `${key}:${target.kind}:${target.ref}`
  if (target.kind === 'rollout') return `${key}:rollout`
  return key
}

/** The feature key and target back from an item or version row; null for a key it never wrote. */
export function targetOfRow(row: {
  subject_key: string
  level: RowLevel
  region_id: number | string | null
  school_id: number | string | null
}): { key: string; target: FeatureTarget } | null {
  const [key, kind, ref, ...rest] = row.subject_key.split(':')
  if (rest.length > 0) return null
  if (row.level === 'school') {
    return kind === undefined
      ? { key, target: { kind: 'school', schoolId: Number(row.school_id) } }
      : null
  }
  if (row.level !== 'global') {
    if (kind !== undefined || row.level === 'user') return null
    return { key, target: { kind: 'region', regionId: Number(row.region_id) } }
  }
  if (kind === undefined) return { key, target: { kind: 'global' } }
  if (kind === 'rollout' && ref === undefined) return { key, target: { kind: 'rollout' } }
  if ((kind === 'plan' || kind === 'level') && ref) return { key, target: { kind, ref } }
  return null
}

/** `features.x @ plan:guru`, the key of an audit change (`labelOf` for settings). */
export function featureLabelOf(key: string, target: FeatureTarget) {
  switch (target.kind) {
    case 'global':
      return `${key} @ global`
    case 'rollout':
      return `${key} @ rollout`
    case 'region':
      return `${key} @ region:${target.regionId}`
    case 'school':
      return `${key} @ school:${target.schoolId}`
    default:
      return `${key} @ ${target.kind}:${target.ref}`
  }
}

/** The new value of an input: on/off, a percent, or null for a clear. */
export function valueOfInput(input: FeatureChangeInput): FeatureValue | null {
  if (input.clear) return null
  return input.target.kind === 'rollout' ? (input.percent as number) : (input.state as boolean)
}

/** The value of a stored target row. */
export function valueOfRow(row: { state: string | null; percent: number | null }): FeatureValue {
  return row.state === null ? Number(row.percent) : row.state === 'on'
}

const isId = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0

/**
 * What the registry allows for a feature item, apart from rights and
 * the database (region layer, school): the target kind, the value and
 * the lock. Checked on propose and again on apply. Returns a refusal
 * reason of the change flow, or null.
 */
export function featureStructuralRefusal(
  entry: FeatureEntry | null,
  target: FeatureTarget,
  item: { value?: unknown; clear?: boolean; locked?: boolean }
): 'unknown_setting' | 'level_not_allowed' | 'invalid_value' | 'not_lockable' | null {
  if (!entry) return 'unknown_setting'
  if (!entry.targets.includes(target.kind as TargetKind)) return 'level_not_allowed'
  switch (target.kind) {
    case 'plan':
      if (!(PLAN_CODES as readonly string[]).includes(target.ref)) return 'invalid_value'
      break
    case 'level':
      if (!(SCHOOL_LEVELS as readonly string[]).includes(target.ref)) return 'invalid_value'
      break
    case 'region':
      if (!isId(target.regionId)) return 'invalid_value'
      break
    case 'school':
      if (!isId(target.schoolId)) return 'invalid_value'
      break
    case 'global':
    case 'rollout':
      break
    default:
      return 'level_not_allowed'
  }
  if (!item.clear) {
    const value = item.value
    const fits =
      target.kind === 'rollout'
        ? typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100
        : typeof value === 'boolean'
    if (!fits) return 'invalid_value'
  }
  if (item.locked && (item.clear || (target.kind !== 'global' && target.kind !== 'region'))) {
    return 'not_lockable'
  }
  return null
}
