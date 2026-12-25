import { createHash } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { logStaffActivity } from '#accounts/activity_log'
import type StaffUser from '#models/staff_user'
import { staffCan } from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { lockUnitsOfVersion, startNewRoundForVersion } from '../data_review/rounds.js'
import CurriculumVersion, { type VersionMeta } from '../models/curriculum_version.js'
import { PolicyProfileResolver } from '../policy/policy_profile_resolver.js'

/**
 * The curriculum console's state changes (R2-08, D-317, D-339, D-703;
 * docs/drafts/data-validation-flow.md §7.3):
 *
 *   draft ──────────────publish──────────────▶ active
 *     ▲                                          │
 *     └─────────────────rollback─────────────────┘
 *
 * - The contents are approved per portion in the data review, not per
 *   version. The curriculum role (`curriculum.publish`) publishes a
 *   version once at least one portion that uses it is approved. Its
 *   predecessor (`supersedes_id`) stays active, so the resolver keeps
 *   using it for school years before the new version starts; once a line
 *   has an active version, its unpublished versions are skipped
 *   (PolicyProfileResolver).
 * - `signed_off` only exists on versions a validator signed off before
 *   the data review: they are published by the same rule, or a
 *   validator (`curriculum.signoff`) withdraws the sign-off.
 * - Rollback sends an active version back to draft and starts a new
 *   review round for its portions; the previous version is used again,
 *   and a retired predecessor becomes active again.
 *
 * Each change and its log row commit in one transaction as the staff
 * role (the app role has no right on the portions). The version row is
 * locked first, then its portions (§13); the resolver cache is cleared
 * after the commit.
 */

export type ReviewRefusal =
  | 'not_draft'
  | 'not_signed_off'
  | 'not_active'
  | 'predecessor_unpublished'
  | 'no_data'
  | 'nothing_approved'
  | 'use_data_review'

export class CurriculumReviewRefusedException extends Exception {
  static status = 422
  static code = 'E_CURRICULUM_REVIEW_REFUSED'

  /** Lang key under `curriculum.errors.*` the page shows. */
  constructor(readonly reason: ReviewRefusal) {
    super(`Curriculum review refused: ${reason}`)
  }
}

/**
 * The fingerprint of a version's data: its source files and their
 * hashes as the import recorded them (`meta.files`, D-229).
 */
export function fingerprintOf(meta: VersionMeta) {
  const files = Object.entries(meta.files ?? {})
    .map(([name, file]) => `${name}:${file.sha256}`)
    .sort()
  return createHash('sha256').update(files.join('\n')).digest('hex')
}

/** Whether the data changed after the sign-off (a file imported again with other content). */
export function changedSinceSignOff(version: CurriculumVersion) {
  return (
    version.signedOffFingerprint !== null &&
    version.signedOffFingerprint !== fingerprintOf(version.meta)
  )
}

/** Whether `staff` imported into this version, so others must review its portions (D-339). */
export function isOwnImport(staff: StaffUser, version: CurriculumVersion) {
  return version.importedByIds.includes(staff.id)
}

async function lockVersion(trx: TransactionClientContract, id: number) {
  return CurriculumVersion.query({ client: trx }).where('id', id).forUpdate().firstOrFail()
}

async function change<T>(work: (trx: TransactionClientContract) => Promise<T>) {
  const result = await staffTransaction(work)
  PolicyProfileResolver.clearCache()
  return result
}

function requireAbility(staff: StaffUser, ability: Parameters<typeof staffCan>[1]) {
  if (!staffCan(staff, ability)) throw new Error(`${ability} is checked by the caller`)
}

/** How many of the portions that use a version may be used; portions gone from the files do not count. */
export interface PortionCounts {
  approved: number
  total: number
}

export async function portionCountsOf(versionCode: string): Promise<PortionCounts> {
  return staffReadTransaction(async (trx) => {
    const row = (await trx
      .from('data_review_units')
      .whereRaw('version_codes @> ARRAY[?]::text[]', [versionCode])
      .whereNull('missing_since')
      .select(trx.raw('count(*) AS total, count(*) FILTER (WHERE usable) AS approved'))
      .first()) as { total: string; approved: string }
    return { approved: Number(row.approved), total: Number(row.total) }
  })
}

const isUnpublished = (version: CurriculumVersion) =>
  version.status === 'draft' || version.status === 'signed_off'

/** Why a version cannot be published, apart from its portions; null when it can. */
export function publishRefusal(
  version: CurriculumVersion,
  predecessor: CurriculumVersion | null
): Extract<ReviewRefusal, 'not_draft' | 'no_data' | 'predecessor_unpublished'> | null {
  if (!isUnpublished(version)) return 'not_draft'
  if (Object.keys(version.meta.files ?? {}).length === 0) return 'no_data'
  if (predecessor && isUnpublished(predecessor)) return 'predecessor_unpublished'
  return null
}

/** How many versions `publish` accepts now, for the console home. */
export async function publishableCount(): Promise<number> {
  return staffReadTransaction(async (trx) => {
    const versions = await CurriculumVersion.query({ client: trx }).whereIn('status', [
      'draft',
      'signed_off',
    ])
    if (versions.length === 0) return 0
    // An unpublished predecessor is among these versions already.
    const byId = new Map(versions.map((version) => [version.id, version]))
    const units = (await trx
      .from('data_review_units')
      .where('usable', true)
      .select('version_codes')) as { version_codes: string[] }[]
    const approved = new Set(units.flatMap((unit) => unit.version_codes))
    return versions.filter(
      (version) =>
        approved.has(version.code) &&
        publishRefusal(version, byId.get(version.supersedesId ?? 0) ?? null) === null
    ).length
  })
}

export async function withdrawSignOff(staff: StaffUser, versionId: number) {
  requireAbility(staff, 'curriculum.signoff')
  return change(async (trx) => {
    const version = await lockVersion(trx, versionId)
    if (version.status !== 'signed_off') {
      throw new CurriculumReviewRefusedException('not_signed_off')
    }
    const previous = { by: version.signedOffById, at: version.signedOffAt?.toISO() ?? null }
    clearSignOff(version)
    version.status = 'draft'
    await version.save()
    await logStaffActivity(
      staff,
      'curriculum.signoff_withdraw',
      'curriculum_version',
      version.id,
      { code: version.code, signed_off: previous },
      trx
    )
    return version
  })
}

export async function publish(staff: StaffUser, versionId: number) {
  requireAbility(staff, 'curriculum.publish')
  return change(async (trx) => {
    const version = await lockVersion(trx, versionId)
    const predecessor =
      version.supersedesId === null ? null : await lockVersion(trx, version.supersedesId)
    const refusal = publishRefusal(version, predecessor)
    if (refusal) throw new CurriculumReviewRefusedException(refusal)

    const units = await lockUnitsOfVersion(trx, version.code)
    const portions: PortionCounts = {
      approved: units.filter((unit) => unit.usable).length,
      total: units.filter((unit) => unit.missingSince === null).length,
    }
    if (portions.approved === 0) throw new CurriculumReviewRefusedException('nothing_approved')

    const now = DateTime.now()
    // A sign-off from before the data review keeps its signer, date and note.
    const note =
      version.status === 'draft'
        ? `Disetujui ${portions.approved} dari ${portions.total} bagian saat diterbitkan.`
        : null
    if (note) {
      version.merge({
        signedOffById: null,
        signedOffAt: now,
        signOffNote: note,
        signedOffFingerprint: fingerprintOf(version.meta),
      })
    }
    version.merge({ status: 'active', publishedById: staff.id, publishedAt: now })
    await version.save()
    await logStaffActivity(
      staff,
      'curriculum.publish',
      'curriculum_version',
      version.id,
      { code: version.code, signed_off_by: version.signedOffById, portions, note },
      trx
    )
    return version
  })
}

export async function rollback(staff: StaffUser, versionId: number) {
  requireAbility(staff, 'curriculum.publish')
  return change(async (trx) => {
    const version = await lockVersion(trx, versionId)
    if (version.status !== 'active') throw new CurriculumReviewRefusedException('not_active')

    let restored: CurriculumVersion | null = null
    if (version.supersedesId !== null) {
      restored = await lockVersion(trx, version.supersedesId)
      if (restored.status === 'retired') {
        restored.status = 'active'
        await restored.save()
      }
    }
    const previous = {
      signed_off_by: version.signedOffById,
      published_by: version.publishedById,
      published_at: version.publishedAt?.toISO() ?? null,
    }
    clearSignOff(version)
    version.merge({ status: 'draft', publishedById: null, publishedAt: null })
    await version.save()
    const reopened = await startNewRoundForVersion(trx, version.code)
    await logStaffActivity(
      staff,
      'curriculum.rollback',
      'curriculum_version',
      version.id,
      {
        code: version.code,
        restored: restored?.code ?? null,
        ...previous,
        reopened_portions: reopened.length,
      },
      trx
    )
    return { version, restored }
  })
}

function clearSignOff(version: CurriculumVersion) {
  version.merge({
    signedOffById: null,
    signedOffAt: null,
    signOffNote: null,
    signedOffFingerprint: null,
  })
}

/**
 * Records who imported data into a version (`curriculum:import --by`),
 * so they cannot decide on its portions (D-339), and logs the import.
 */
export async function recordImport(
  staff: StaffUser,
  versionCode: string,
  details: { file: string; changes: number }
) {
  await db.transaction(async (trx) => {
    const version = await CurriculumVersion.query({ client: trx })
      .where('code', versionCode)
      .forUpdate()
      .first()
    if (!version) return
    if (!version.importedByIds.includes(staff.id)) {
      await trx
        .from('curriculum_versions')
        .where('id', version.id)
        .update({
          imported_by_ids: trx.raw('array_append(imported_by_ids, ?::bigint)', [staff.id]),
        })
    }
    await logStaffActivity(
      staff,
      'curriculum.import',
      'curriculum_version',
      version.id,
      { code: version.code, status: version.status, ...details },
      trx
    )
  })
}
