import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import DataReview from '../models/data_review.js'
import type DataReviewUnit from '../models/data_review_unit.js'
import { importersOf, makersOf } from './people.js'
import { latestVerdicts, neededApprovals, validatorState } from './state.js'

/**
 * Somebody who already decided turns out to have prepared or imported
 * the data (§6, D-339): their verdicts of the current round no longer
 * count. The rows stay (append-only); `latestVerdicts` skips them from
 * now on, and here the approvals that rested on them are worked out
 * again. An approval from a file names no person and stays.
 *
 * The caller has locked the portions and recorded the person as preparer
 * or importer in `trx`. Changed portions are saved here. Returns the
 * portions whose current verdicts lost one.
 */
export async function withdrawVerdictsOf(
  trx: TransactionClientContract,
  units: readonly DataReviewUnit[],
  staffId: number,
  now = DateTime.now()
): Promise<DataReviewUnit[]> {
  const decided = (await trx
    .from('data_reviews')
    .where('staff_user_id', staffId)
    .distinct('unit_id')) as { unit_id: string | number }[]
  const ids = new Set(decided.map((row) => Number(row.unit_id)))
  const candidates = units.filter(({ id }) => ids.has(id))
  if (candidates.length === 0) return []

  const importers = await importersOf(trx)
  const needed = await neededApprovals(trx)
  const all = await DataReview.query({ client: trx })
    .whereIn(
      'unitId',
      candidates.map(({ id }) => id)
    )
    .orderBy('id')
  const withdrawn: DataReviewUnit[] = []
  for (const unit of candidates) {
    const reviews = all.filter(({ unitId }) => unitId === unit.id)
    const own = reviews.filter(
      (row) => row.party === 'validator' && row.round === unit.round && row.staffUserId === staffId
    )
    // The newest one is what the approval rests on: Pemilik approves in the
    // console only while nothing stands, and "Buka lagi tinjauan" keeps it.
    const ownerApproval = reviews.findLast(({ party }) => party === 'owner')
    const asOwner = unit.ownerApprovedAt !== null && ownerApproval?.staffUserId === staffId
    if (own.length === 0 && !asOwner) continue

    if (asOwner) unit.ownerApprovedAt = null
    if (own.length > 0) {
      const makers = makersOf(unit, importers)
      const { complete } = validatorState({
        reviews,
        round: unit.round,
        needed,
        // Finished without their approval: it stays finished (§5.1).
        validatorApproved:
          unit.validatorApprovedAt !== null && !own.some(({ verdict }) => verdict === 'approved'),
        held: false,
        makers,
      })
      unit.validatorApprovedAt = complete ? (unit.validatorApprovedAt ?? now) : null
      const rest = latestVerdicts(reviews, unit.round, makers)
      if (!rest.some(({ verdict }) => verdict === 'rejected')) unit.rejectionOpen = false
    }
    await unit.useTransaction(trx).save()
    withdrawn.push(unit)
  }
  return withdrawn
}
