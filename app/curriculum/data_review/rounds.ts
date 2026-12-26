import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import DataReviewUnit from '../models/data_review_unit.js'
import { jpVersions, requiredVersions } from './usage.js'

/**
 * Why a new round starts (§5.4). `reopen` ("Buka lagi tinjauan") keeps
 * Pemilik's approval; the other two clear both.
 */
export type NewRoundCause = 'content_changed' | 'rollback' | 'reopen'

/**
 * Starts a new round on a portion: earlier verdicts no longer count,
 * the hold and the urgent item end, and waiting starts now. A stop
 * stays (§7.4), and so do the verdicts, for reading.
 *
 * The caller has locked the row (`lockUnit`) in `trx` and may have
 * merged other changes into the model; all are saved here.
 */
export async function startNewRound(
  trx: TransactionClientContract,
  unit: DataReviewUnit,
  cause: NewRoundCause,
  now = DateTime.now()
): Promise<DataReviewUnit> {
  unit.merge({
    round: unit.round + 1,
    validatorApprovedAt: null,
    claimedById: null,
    claimedAt: null,
    rejectionOpen: false,
    contentChangedAt: now,
  })
  if (cause !== 'reopen') unit.ownerApprovedAt = null
  if (cause === 'content_changed' && unit.stoppedAt) unit.changedSinceStop = true
  await unit.useTransaction(trx).save()
  return unit
}

/** A portion with its row locked (§13); fails when it does not exist. */
export function lockUnit(trx: TransactionClientContract, id: number) {
  return DataReviewUnit.query({ client: trx }).where('id', id).forUpdate().firstOrFail()
}

/** The portions with a version as a component, locked in one order so two callers never deadlock. */
export function lockUnitsOfVersion(trx: TransactionClientContract, versionCode: string) {
  return DataReviewUnit.query({ client: trx })
    .whereRaw('version_codes @> ARRAY[?]::text[]', [versionCode])
    .orderBy('id')
    .forUpdate()
}

/**
 * After a rollback: a new round for every portion with the version as a
 * component (§7.3), except where it is only the JP of a level that
 * borrows the portion: the owning level keeps its approvals (D-704).
 */
export async function startNewRoundForVersion(
  trx: TransactionClientContract,
  versionCode: string,
  now = DateTime.now()
): Promise<DataReviewUnit[]> {
  const locked = await lockUnitsOfVersion(trx, versionCode)
  const jp = await jpVersions()
  const units = locked.filter(
    ({ level }) => requiredVersions([versionCode], { own: jp.of(level), all: jp.all }).length > 0
  )
  for (const unit of units) await startNewRound(trx, unit, 'rollback', now)
  return units
}
