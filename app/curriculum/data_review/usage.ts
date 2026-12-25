import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { phaseOfGrade } from '#levels/level_service'
import type { SchoolLevel } from '#levels/school_levels'
import DataReviewUnit from '../models/data_review_unit.js'
import { PolicyProfileResolver } from '../policy/policy_profile_resolver.js'
import { curriculumKey, fileKey } from './portion.js'

/**
 * Whether teachers may use a portion (§8), read-only. The app role has
 * no right on the table yet: P5-04 adds it with the enforcement.
 */

export type UsageRefusal = 'no_unit' | 'missing' | 'not_approved' | 'stopped' | 'version_not_active'
export type Usage = { usable: true } | { usable: false; reason: UsageRefusal }

export interface GradeUsageInput {
  /** `2026/2027` */
  schoolYear: string
  level: SchoolLevel
  /** The school's province (`regions.province`), or null. */
  region: string | null
  grade: number
}

const refused = (reason: UsageRefusal): Usage => ({ usable: false, reason })

function approvalUsage(unit: DataReviewUnit | undefined): Usage {
  if (!unit) return refused('no_unit')
  if (unit.missingSince) return refused('missing')
  if (!unit.ownerApprovedAt && !unit.validatorApprovedAt) return refused('not_approved')
  if (unit.stoppedAt) return refused('stopped')
  return { usable: true }
}

/** Which of the versions are active; one that is not imported is not. */
export async function activeVersions(
  codes: Iterable<string>,
  client: QueryClientContract = db.connection()
): Promise<Set<string>> {
  const rows = (await client
    .from('curriculum_versions')
    .whereIn('code', [...new Set(codes)])
    .where('status', 'active')
    .select('code')) as { code: string }[]
  return new Set(rows.map(({ code }) => code))
}

/**
 * The component versions of a portion that `level` uses: the topics, the
 * CP and the JP of its own level. A portion also lists the JP of every
 * other level that shares it; those never decide for this one.
 */
export function requiredVersions(
  versionCodes: readonly string[],
  jp: { own: ReadonlySet<string>; all: ReadonlySet<string> }
): string[] {
  return versionCodes.filter((code) => !jp.all.has(code) || jp.own.has(code))
}

/** The JP versions the level profiles list. */
export interface JpVersions {
  all: ReadonlySet<string>
  /** Those of one level, whatever the school year. */
  of: (level: string | null) => ReadonlySet<string>
}

/** From the profiles: a version may not be imported yet, so the table cannot say which hold JP. */
export async function jpVersions(resolver = new PolicyProfileResolver()): Promise<JpVersions> {
  const profiles = await resolver.profiles()
  const byLevel = new Map(
    [...profiles].map(([level, { versions }]) => [
      level,
      new Set(
        versions.flatMap(({ rule_sets: sets }) => sets.structure_jp ?? []).map(({ code }) => code)
      ),
    ])
  )
  const none = new Set<string>()
  return {
    all: new Set([...byLevel.values()].flatMap((codes) => [...codes])),
    of: (level) => byLevel.get(level ?? '') ?? none,
  }
}

type SharedUnit = Pick<DataReviewUnit, 'level' | 'usedByLevels' | 'versionCodes'>

/** Whether one level or more has all its versions of a curriculum portion active (§2, §8). */
export function hasActiveLevel(unit: SharedUnit, active: ReadonlySet<string>, jp: JpVersions) {
  return [unit.level, ...unit.usedByLevels].some((level) =>
    requiredVersions(unit.versionCodes, { own: jp.of(level), all: jp.all }).every((code) =>
      active.has(code)
    )
  )
}

/**
 * The answer for several subjects of one grade, in a fixed number of
 * queries. Without `subjectCodes` it gives every subject that has a
 * portion for the grade.
 */
export async function subjectUsages(
  input: GradeUsageInput & { subjectCodes?: readonly string[] },
  client: QueryClientContract = db.connection()
): Promise<Map<string, Usage>> {
  const usages = new Map<string, Usage>(
    (input.subjectCodes ?? []).map((code) => [code, refused('no_unit')])
  )
  const phase = phaseOfGrade(input.grade, input.level)
  if (!phase) return usages

  const resolver = new PolicyProfileResolver()
  const { ruleSets } = await resolver.resolve({
    schoolYear: input.schoolYear,
    level: input.level,
    regionProvince: input.region,
  })
  const listed = await jpVersions(resolver)
  const jp = {
    own: new Set((ruleSets.structure_jp ?? []).map(({ code }) => code)),
    all: listed.all,
  }
  // The level's own version comes first in its profile, then the borrowed ones.
  const versions = (ruleSets.tp_atp_defaults ?? []).map(({ code }) => code)
  const query = DataReviewUnit.query({ client })
    .where('kind', 'curriculum')
    .where('phase', phase)
    .whereIn('versionCode', versions)
    .where((q) =>
      q.where('level', input.level).orWhereRaw('used_by_levels @> ARRAY[?]::text[]', [input.level])
    )
  if (input.subjectCodes) query.whereIn('subjectCode', [...input.subjectCodes])
  const rows = await query
  const units = new Map(rows.map((unit) => [unit.key, unit]))
  const active = await activeVersions(
    [...units.values()].flatMap((unit) => unit.versionCodes),
    client
  )

  const subjects = new Set([...units.values()].map((unit) => unit.subjectCode!))
  for (const subject of subjects) {
    const unit = versions
      .map((version) => units.get(curriculumKey(version, subject, phase)))
      .find((found) => found !== undefined)
    const usage = approvalUsage(unit)
    usages.set(
      subject,
      usage.usable && !requiredVersions(unit!.versionCodes, jp).every((code) => active.has(code))
        ? refused('version_not_active')
        : usage
    )
  }
  return usages
}

export async function subjectUsage(
  { subjectCode, ...input }: GradeUsageInput & { subjectCode: string },
  client?: QueryClientContract
): Promise<Usage> {
  const usages = await subjectUsages({ ...input, subjectCodes: [subjectCode] }, client)
  return usages.get(subjectCode)!
}

/** The answer for a data file, by its path under `docs/data` (`taxonomy/regulations.json`). */
export async function fileUsage(
  path: string,
  client: QueryClientContract = db.connection()
): Promise<Usage> {
  const unit = await DataReviewUnit.query({ client }).where('key', fileKey(path)).first()
  return approvalUsage(unit ?? undefined)
}
