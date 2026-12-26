import { createHash } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import logger from '@adonisjs/core/services/logger'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { logStaffActivity } from '#accounts/activity_log'
import type StaffUser from '#models/staff_user'
import { staffCan } from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { DataReviewFilesError } from '../data_review/files.js'
import { importedFiles, outOfSyncCount } from '../data_review/in_sync.js'
import { openRejections } from '../data_review/in_use.js'
import { importersOf, makersOf } from '../data_review/people.js'
import { currentPortions, type PortionSet } from '../data_review/portions.js'
import { lockUnitsOfVersion, startNewRoundForVersion } from '../data_review/rounds.js'
import { withdrawVerdictsOf } from '../data_review/withdrawals.js'
import CurriculumVersion, { type VersionMeta } from '../models/curriculum_version.js'
import DataReviewUnit from '../models/data_review_unit.js'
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
 *   version once at least one portion that uses it is approved; one that
 *   holds JP needs all of them (D-705, until P5-04). Approvals count
 *   only for the content the database holds: a portion that differs from
 *   the files, or whose files are not imported, refuses the publish
 *   (`out_of_sync`). Its predecessor (`supersedes_id`) stays active, so
 *   the resolver keeps using it for school years before the new version
 *   starts; once a line has an active version, its unpublished versions
 *   are skipped (PolicyProfileResolver).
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
  | 'jp_not_fully_approved'
  | 'out_of_sync'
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

const countPortions = (units: readonly DataReviewUnit[]): PortionCounts => ({
  approved: units.filter((unit) => unit.usable).length,
  total: units.filter((unit) => unit.missingSince === null).length,
})

/** The portions as the files give them now; null when the files cannot be read, so nothing matches. */
async function portionsOnDisk(root?: string): Promise<PortionSet | null> {
  try {
    return await currentPortions(root)
  } catch (error) {
    if (!(error instanceof DataReviewFilesError)) throw error
    logger.error({ err: error }, 'curriculum data files cannot be read')
    return null
  }
}

async function matchesFiles(
  trx: TransactionClientContract,
  versionCode: string,
  units: readonly DataReviewUnit[],
  set: PortionSet | null
) {
  return set !== null && outOfSyncCount(versionCode, units, set, await importedFiles(trx)) === 0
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

/**
 * Why the approvals of a version do not allow publishing; null when they
 * do. Classes and timetables read the JP of the active version without
 * asking for approval, so JP needs every portion (D-705, until P5-04).
 * Whether they were given for the current content is asked separately.
 */
function approvalRefusal(
  version: CurriculumVersion,
  { approved, total }: PortionCounts
): Extract<ReviewRefusal, 'nothing_approved' | 'jp_not_fully_approved'> | null {
  if (approved === 0) return 'nothing_approved'
  return version.kind === 'structure' && approved < total ? 'jp_not_fully_approved' : null
}

/**
 * The versions `publish` accepts now, for the console home and the
 * publish button. The files are asked only for a version that could be
 * published otherwise, and `currentPortions` keeps them parsed: usually
 * this costs a few queries, and at most the times of the data files.
 */
async function publishableOf(
  candidates: { version: CurriculumVersion; predecessor: CurriculumVersion | null }[]
): Promise<CurriculumVersion[]> {
  const unpublished = candidates.filter(
    ({ version, predecessor }) => publishRefusal(version, predecessor) === null
  )
  if (unpublished.length === 0) return []
  const read = (trx: TransactionClientContract) =>
    DataReviewUnit.query({ client: trx }).whereRaw('version_codes && ?::text[]', [
      unpublished.map(({ version }) => version.code),
    ])
  const approvedOf = (units: DataReviewUnit[]) =>
    unpublished.flatMap(({ version }) => {
      const own = units.filter((unit) => unit.versionCodes.includes(version.code))
      return approvalRefusal(version, countPortions(own)) === null ? [{ version, own }] : []
    })
  if (approvedOf(await staffReadTransaction(read)).length === 0) return []

  const set = await portionsOnDisk()
  return staffReadTransaction(async (trx) => {
    const found: CurriculumVersion[] = []
    for (const { version, own } of approvedOf(await read(trx))) {
      if (await matchesFiles(trx, version.code, own, set)) found.push(version)
    }
    return found
  })
}

export async function canPublish(
  version: CurriculumVersion,
  predecessor: CurriculumVersion | null
): Promise<boolean> {
  const found = await publishableOf([{ version, predecessor }])
  return found.length > 0
}

/** How many versions `publish` accepts now, for the console home. */
export async function publishableCount(): Promise<number> {
  const versions = await staffReadTransaction((trx) =>
    CurriculumVersion.query({ client: trx }).whereIn('status', ['draft', 'signed_off'])
  )
  // An unpublished predecessor is among these versions already.
  const byId = new Map(versions.map((version) => [version.id, version]))
  const found = await publishableOf(
    versions.map((version) => ({
      version,
      predecessor: byId.get(version.supersedesId ?? 0) ?? null,
    }))
  )
  return found.length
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

/** `root` is the data directory, default `docs/data`; tests give a copy. */
export async function publish(
  staff: StaffUser,
  versionId: number,
  { root }: { root?: string } = {}
) {
  requireAbility(staff, 'curriculum.publish')
  const set = await portionsOnDisk(root)
  return change(async (trx) => {
    const version = await lockVersion(trx, versionId)
    const predecessor =
      version.supersedesId === null ? null : await lockVersion(trx, version.supersedesId)
    const refusal = publishRefusal(version, predecessor)
    if (refusal) throw new CurriculumReviewRefusedException(refusal)

    const units = await lockUnitsOfVersion(trx, version.code)
    const portions = countPortions(units)
    const notApproved = approvalRefusal(version, portions)
    if (notApproved) throw new CurriculumReviewRefusedException(notApproved)
    if (!(await matchesFiles(trx, version.code, units, set))) {
      throw new CurriculumReviewRefusedException('out_of_sync')
    }

    const now = DateTime.now()
    const note = signOffStands(version)
      ? null
      : `Disetujui ${portions.approved} dari ${portions.total} bagian saat diterbitkan.`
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
    await openRejections(trx, version.code)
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

/**
 * Whether a sign-off from before the data review keeps its signer, date
 * and note: only for the content that person saw, and never for data
 * they imported themselves (D-339).
 */
function signOffStands(version: CurriculumVersion) {
  return (
    version.status === 'signed_off' &&
    !changedSinceSignOff(version) &&
    !(version.signedOffById !== null && version.importedByIds.includes(version.signedOffById))
  )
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
 * Verdicts they already gave in the current round no longer count.
 * Returns the keys of those portions. Runs as the database owner.
 */
export async function recordImport(
  staff: StaffUser,
  versionCode: string,
  details: { file: string; changes: number }
): Promise<string[]> {
  return db.transaction(async (trx) => {
    const version = await CurriculumVersion.query({ client: trx })
      .where('code', versionCode)
      .forUpdate()
      .first()
    if (!version) return []
    let withdrawn: string[] = []
    if (!version.importedByIds.includes(staff.id)) {
      const importers = await importersOf(trx)
      await trx
        .from('curriculum_versions')
        .where('id', version.id)
        .update({
          imported_by_ids: trx.raw('array_append(imported_by_ids, ?::bigint)', [staff.id]),
        })
      // After the version, then its portions: the order publishing locks in (§13).
      const units = await lockUnitsOfVersion(trx, version.code)
      const lost = await withdrawVerdictsOf(
        trx,
        units.filter((unit) => !makersOf(unit, importers).has(staff.id)),
        staff.id
      )
      withdrawn = lost.map(({ key }) => key)
    }
    await logStaffActivity(
      staff,
      'curriculum.import',
      'curriculum_version',
      version.id,
      {
        code: version.code,
        status: version.status,
        ...details,
        ...(withdrawn.length > 0 ? { withdrawn_portions: withdrawn.length } : {}),
      },
      trx
    )
    return withdrawn
  })
}
