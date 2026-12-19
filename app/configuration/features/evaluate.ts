import { createHash } from 'node:crypto'
import type { TargetKind } from './entries.js'

/**
 * The pure switch evaluator (RS-74 part a, D-559, D-568, D-576;
 * docs/drafts/configuration-model.md §6.1, §6.2): no database, no
 * cache, so every step is tested directly. For feature `f` and a
 * subject (a school, a teacher without a school, or nobody on a
 * public page):
 *
 * 1. Env: the entry's `env` set to on/off wins both ways (D-431); its
 *    `envOff` set to off turns it off. Read-only in the panel.
 * 2. Global off → off. A Global off is always a lock (the emergency
 *    switch-off); a locked Global on also stops every target below.
 * 3. A locked region target on the subject's chain, province first,
 *    beats the school and the regions below it.
 * 4. School: an explicit on/off for the school.
 * 5. Region, most specific first: kecamatan → kabupaten/kota → province.
 * 6. Level (`sd`, `mi`, `smp`, `mts`) of the school.
 * 7. Plan (`guru`, `sekolah`, `pengawas`) when the subject's plan is known.
 * 8. Rollout: with a percent and a subject, `bucket(f, s) < percent` → on,
 *    else off (§6.2, stable per school, a teacher without a school per
 *    person). A public page has no subject: the step is skipped.
 * 9. Global: the Global target's on, else the code default. A switch
 *    with `levelDefaults` (an added school role, D-690) takes the code
 *    default of the subject's levels from the Profil Jenjang (several
 *    levels: on when any is on, D-576); a level, region or school target
 *    above still overrides it.
 *
 * Plan cap, after every step: an add-on feature (`features.plan_mapping`)
 * that the subject's add-ons do not hold stays off; a target cannot turn
 * on what the plan does not include. Until R5 records plans, every
 * subject holds every add-on (`addOns: 'all'`, D-576).
 *
 * Only `global` and `region` targets can be locked (as setting values,
 * §4.3); a lock on any other target is ignored here and refused by the
 * change flow.
 */

export interface TargetRow {
  kind: TargetKind
  /** Plan code, level code, region id or school id as text; null for global and rollout. */
  ref: string | null
  state: 'on' | 'off' | null
  percent: number | null
  locked: boolean
}

export interface RegionIds {
  province: number | null
  regency: number | null
  district: number | null
}

export interface Subject {
  schoolId: number | null
  /** The person, for a teacher without a school (rollout bucket). */
  userId: number | null
  /**
   * The school's level codes (one today; several when a school holds
   * more, D-576: any explicit off wins, else any explicit on).
   */
  levels: readonly string[]
  regions: RegionIds
  /** The plan code when known (R5); null leaves plan targets out. */
  plan: string | null
  /** The add-on codes the subject holds, or every one (D-576, until R5). */
  addOns: readonly string[] | 'all'
}

export const NO_SUBJECT: Subject = {
  schoolId: null,
  userId: null,
  levels: [],
  regions: { province: null, regency: null, district: null },
  plan: null,
  addOns: 'all',
}

export type RegionLevel = keyof RegionIds

export type FeatureSource =
  | { kind: 'env'; name: string }
  | { kind: 'global_off' }
  | { kind: 'global_locked' }
  | { kind: 'region_locked'; level: RegionLevel; regionId: number }
  | { kind: 'school' }
  | { kind: 'region'; level: RegionLevel; regionId: number }
  | { kind: 'level'; level: string }
  | { kind: 'plan'; plan: string }
  | { kind: 'rollout'; percent: number; bucket: number }
  | { kind: 'global' }
  | { kind: 'default' }

export interface FeatureInput {
  key: string
  defaultValue: boolean
  /** The entry's `env` read as on/off (undefined when unset or not on/off). */
  env?: { name: string; value: boolean }
  /** The entry's `envOff` when it says off. */
  envOff?: { name: string }
  /** The add-on code of `features.plan_mapping`, null for a core feature. */
  addOn: string | null
  targets: readonly TargetRow[]
  /** Level code → the code default for a school of that level (D-690); unset: `defaultValue`. */
  levelDefaults?: Readonly<Record<string, boolean>>
}

export interface Evaluation {
  enabled: boolean
  /** The step that decided, before the plan cap. */
  source: FeatureSource
  /** The plan cap turned a decided on into off. */
  capped: boolean
}

/** `uint32(sha256("<feature_key>:<subject>")[0..4]) mod 100` (§6.2). */
export function bucketOf(featureKey: string, subject: string) {
  const digest = createHash('sha256').update(`${featureKey}:${subject}`).digest()
  return digest.readUInt32BE(0) % 100
}

/** The rollout subject: the school, else the person, else none (§6.2). */
export function bucketSubject(subject: Pick<Subject, 'schoolId' | 'userId'>) {
  if (subject.schoolId) return `school:${subject.schoolId}`
  if (subject.userId) return `user:${subject.userId}`
  return null
}

const REGIONS_TOP_DOWN: readonly RegionLevel[] = ['province', 'regency', 'district']

function decide(input: FeatureInput, subject: Subject): { on: boolean; source: FeatureSource } {
  if (input.env) return { on: input.env.value, source: { kind: 'env', name: input.env.name } }
  if (input.envOff) return { on: false, source: { kind: 'env', name: input.envOff.name } }

  const find = (kind: TargetKind, ref: string | null) =>
    input.targets.find((row) => row.kind === kind && row.ref === ref && row.state !== null)
  const isOn = (row: TargetRow) => row.state === 'on'

  const global = find('global', null)
  if (global?.state === 'off') return { on: false, source: { kind: 'global_off' } }
  if (global?.locked) return { on: true, source: { kind: 'global_locked' } }

  const regionRows = REGIONS_TOP_DOWN.flatMap((level) => {
    const id = subject.regions[level]
    const row = id ? find('region', String(id)) : undefined
    return row && id ? [{ level, id, row }] : []
  })
  const locked = regionRows.find((region) => region.row.locked)
  if (locked) {
    return {
      on: isOn(locked.row),
      source: { kind: 'region_locked', level: locked.level, regionId: locked.id },
    }
  }

  const school = subject.schoolId ? find('school', String(subject.schoolId)) : undefined
  if (school) return { on: isOn(school), source: { kind: 'school' } }

  const nearest = [...regionRows].reverse()[0]
  if (nearest) {
    return {
      on: isOn(nearest.row),
      source: { kind: 'region', level: nearest.level, regionId: nearest.id },
    }
  }

  const levelRows = subject.levels.flatMap((code) => {
    const row = find('level', code)
    return row ? [{ code, row }] : []
  })
  if (levelRows.length > 0) {
    const off = levelRows.find(({ row }) => !isOn(row))
    const pick = off ?? levelRows[0]
    return { on: !off, source: { kind: 'level', level: pick.code } }
  }

  const plan = subject.plan ? find('plan', subject.plan) : undefined
  if (plan && subject.plan) return { on: isOn(plan), source: { kind: 'plan', plan: subject.plan } }

  const rollout = input.targets.find((row) => row.kind === 'rollout' && row.percent !== null)
  const bucketFor = bucketSubject(subject)
  if (rollout && bucketFor) {
    const bucket = bucketOf(input.key, bucketFor)
    const percent = rollout.percent!
    return { on: bucket < percent, source: { kind: 'rollout', percent, bucket } }
  }

  if (global) return { on: isOn(global), source: { kind: 'global' } }
  return { on: defaultFor(input, subject), source: { kind: 'default' } }
}

/** The code default, or the profile's for the subject's levels (D-690). */
function defaultFor(input: FeatureInput, subject: Subject) {
  const known = input.levelDefaults
    ? subject.levels.filter((level) => input.levelDefaults![level] !== undefined)
    : []
  if (known.length === 0) return input.defaultValue
  return known.some((level) => input.levelDefaults![level])
}

/** Whether the feature is on for the subject, and why (§6.1). */
export function evaluateFeature(input: FeatureInput, subject: Subject = NO_SUBJECT): Evaluation {
  const { on, source } = decide(input, subject)
  const missing =
    input.addOn !== null && subject.addOns !== 'all' && !subject.addOns.includes(input.addOn)
  return { enabled: on && !missing, source, capped: on && missing }
}
