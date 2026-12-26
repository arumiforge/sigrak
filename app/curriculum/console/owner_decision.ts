import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import CurriculumVersion from '../models/curriculum_version.js'
import { PolicyProfileResolver } from '../policy/policy_profile_resolver.js'
import { DataReviewFilesError } from '../data_review/files.js'
import { openRejections } from '../data_review/in_use.js'
import { syncDataReview } from '../data_review/sync.js'
import { changedSinceSignOff, fingerprintOf } from './review.js'

/**
 * The owner's decision D-482: the seven curriculum versions imported in
 * R1 are signed off and published now, without waiting for approved
 * portions in the data review (D-703). `node ace curriculum:publish-imported` and the
 * demo seeder run this; it is idempotent.
 *
 * - The sign-off note names the decision; no staff member is recorded
 *   as signer or publisher (the console shows "Sistem").
 * - A version that was ever published or rolled back is left alone: a
 *   rollback keeps it in draft until it is published again in the
 *   console, after a new review of its portions. Active and retired versions are skipped.
 * - A version imported again after its sign-off is signed off again
 *   with the new fingerprint before it is published.
 * - Each version's change and its two log rows commit in one
 *   transaction, oldest version first (predecessors before successors).
 * - Afterwards the data review portions follow the files (RS-62 §4.2),
 *   so a deploy and the seeders need no step of their own.
 */

/** The versions D-482 covers, in import order. */
export const OWNER_DECISION_VERSIONS = [
  'CP-UMUM-SD-BSKAP-046-2025',
  'CP-PABP-BKPDM-020-2026',
  'CP-PAI-BA-MADRASAH-9941-2025',
  'STRUKTUR-SD-PERMENDIKDASMEN-13-2025',
  'ALOKASI-MI-KMA-1503-2025',
  'SIGRAK-SD-2026-R1',
  'SIGRAK-MI-2026-R1',
] as const

export const OWNER_DECISION_NOTE =
  'Disahkan dan diterbitkan atas keputusan Pemilik (D-482), tanpa pengesahan staf.'

export type OwnerDecisionOutcome =
  'published' | 'already_published' | 'rolled_back' | 'missing' | 'no_data'

export type OwnerDecisionReport = { code: string; outcome: OwnerDecisionOutcome }[]

/** The versions are published (`report`), but the portions could not follow the files. */
export class PublishedWithoutSyncException extends DataReviewFilesError {
  constructor(
    readonly report: OwnerDecisionReport,
    cause: DataReviewFilesError
  ) {
    super(cause.message, { cause })
  }
}

async function log(
  trx: TransactionClientContract,
  action: string,
  version: CurriculumVersion,
  changes: Record<string, unknown>
) {
  await trx.table('staff_activity_logs').insert({
    staff_user_id: null,
    action,
    subject_type: 'curriculum_version',
    subject_id: String(version.id),
    changes: JSON.stringify({ code: version.code, decision: 'D-482', ...changes }),
    created_at: new Date(),
  })
}

export async function publishImportedVersions(
  options: { root?: string } = {}
): Promise<OwnerDecisionReport> {
  const report: OwnerDecisionReport = []
  for (const code of OWNER_DECISION_VERSIONS) {
    const outcome = await db.transaction(async (trx): Promise<OwnerDecisionOutcome> => {
      const version = await CurriculumVersion.query({ client: trx })
        .where('code', code)
        .forUpdate()
        .first()
      if (!version) return 'missing'
      if (version.status === 'active' || version.status === 'retired') return 'already_published'
      const history = await trx
        .from('staff_activity_logs')
        .where('subject_type', 'curriculum_version')
        .where('subject_id', String(version.id))
        .whereIn('action', ['curriculum.publish', 'curriculum.rollback'])
        .first()
      if (history) return 'rolled_back'
      if (Object.keys(version.meta.files ?? {}).length === 0) return 'no_data'

      const now = DateTime.now()
      if (version.status === 'draft' || changedSinceSignOff(version)) {
        const fingerprint = fingerprintOf(version.meta)
        version.merge({
          status: 'signed_off',
          signedOffById: null,
          signedOffAt: now,
          signOffNote: OWNER_DECISION_NOTE,
          signedOffFingerprint: fingerprint,
        })
        await version.save()
        await log(trx, 'curriculum.signoff', version, { note: OWNER_DECISION_NOTE, fingerprint })
      }
      version.merge({ status: 'active', publishedById: null, publishedAt: now })
      await version.save()
      await openRejections(trx, version.code)
      await log(trx, 'curriculum.publish', version, { signed_off_by: version.signedOffById })
      return 'published'
    })
    report.push({ code, outcome })
  }
  PolicyProfileResolver.clearCache()
  try {
    await syncDataReview({ root: options.root })
  } catch (error) {
    if (!(error instanceof DataReviewFilesError)) throw error
    throw new PublishedWithoutSyncException(report, error)
  }
  return report
}
