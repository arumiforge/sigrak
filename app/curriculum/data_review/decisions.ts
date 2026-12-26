import { Exception } from '@adonisjs/core/exceptions'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { logStaffActivity } from '#accounts/activity_log'
import type StaffUser from '#models/staff_user'
import { staffCan, StaffForbiddenException } from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import DataReview, { type ReviewVerdict } from '../models/data_review.js'
import DataReviewRemark from '../models/data_review_remark.js'
import DataReviewUnit from '../models/data_review_unit.js'
import { completeChecklist } from './checklists.js'
import {
  deactivatePackage,
  holdsUnapproved,
  isInUse,
  lockForResume,
  reactivatePackage,
  type ResumedPackage,
} from './in_use.js'
import {
  activeHolders,
  decidedFor,
  isOwnData,
  isOwner,
  makersOf,
  mayReview,
  type Holder,
} from './people.js'
import { WHOLE_PORTION, type Portion } from './portion.js'
import { currentPortion } from './portions.js'
import { lockUnit, startNewRound } from './rounds.js'
import { latestVerdicts, neededApprovals, validatorState } from './state.js'

/**
 * What people do with a portion (docs/drafts/data-validation-flow.md §5,
 * §7, §13): Tim Validasi takes and decides, Pemilik approves, stops,
 * uses again, waits and reopens.
 *
 * Every change locks the portion, checks again inside the transaction
 * and writes its log row with it. The log names the portion, the round
 * and the verdict, never what somebody wrote (remarks, note, reason).
 * A person without the power gets a 403; a change that is not possible
 * now throws `DataReviewRefusedException` with the reason for the page.
 */

const ZONE = 'Asia/Jakarta'

export type DataReviewRefusal =
  | 'held_by_other'
  | 'not_holder'
  | 'not_held'
  | 'content_changed'
  | 'out_of_sync'
  | 'own_data'
  | 'checklist_incomplete'
  | 'remarks_required'
  | 'unknown_part'
  | 'other_party'
  | 'already_approved'
  | 'cannot_stop'
  | 'not_stopped'
  | 'no_open_rejection'
  | 'package_conflict'
  | 'not_approved'
  | 'missing'

export class DataReviewRefusedException extends Exception {
  static status = 422
  static code = 'E_DATA_REVIEW_REFUSED'

  /** Lang key under `data_review.errors.*`, with the values its text needs. */
  constructor(
    readonly reason: DataReviewRefusal,
    readonly values: { name?: string } = {}
  ) {
    super(`Data review refused: ${reason}`)
  }
}

/** The round and content the page showed. */
export interface SeenContent {
  round: number
  fingerprint: string
}

export interface RemarkInput {
  /** The key of a part of the portion, or `*` for the whole portion. */
  part: string
  reason: string
  proposed?: string | null
}

export interface DecisionInput extends SeenContent {
  verdict: ReviewVerdict
  checklist?: Record<string, 'ok' | 'na'>
  remarks?: RemarkInput[]
  note?: string | null
}

const VERDICT_ACTIONS: Record<ReviewVerdict, string> = {
  approved: 'approve',
  changes_requested: 'request_changes',
  rejected: 'reject',
}

type Refusal = DataReviewRefusal | null

/** Why the contents cannot be judged now; the page shows the same reason. */
export function contentRefusal(unit: DataReviewUnit, portion: Portion | null): Refusal {
  if (unit.missingSince) return 'missing'
  return portion?.fingerprint === unit.fingerprint ? null : 'out_of_sync'
}

/** Why "Pakai lagi" is refused; its package may not give schools content nobody approved (D-703). */
export function resumeRefusal(unit: DataReviewUnit, portion: Portion | null): Refusal {
  if (unit.missingSince) return 'missing'
  if (!unit.stoppedAt) return 'not_stopped'
  const content = contentRefusal(unit, portion)
  if (content) return content
  return unit.stoppedPackage && !unit.ownerApprovedAt && !unit.validatorApprovedAt
    ? 'not_approved'
    : null
}

function refuse(reason: Refusal, values?: { name?: string }): asserts reason is null {
  if (reason) throw new DataReviewRefusedException(reason, values)
}

function requireThat(allowed: boolean): asserts allowed {
  if (!allowed) throw new StaffForbiddenException()
}

type Work = (trx: TransactionClientContract, unit: DataReviewUnit) => Promise<void>

/** Runs a change on the locked portion as staff; a portion that does not exist is a 404. */
async function change(staff: StaffUser, unitId: number, work: Work, lock = lockUnit) {
  return staffTransaction(
    async (trx) => {
      const unit = await lock(trx, unitId)
      await work(trx, unit)
      return unit
    },
    { staffId: staff.id }
  )
}

/** The contents on disk, read before the row is locked; `contentRefusal` compares them after. */
async function portionOnDisk(unitId: number) {
  const { key } = await staffReadTransaction((trx) =>
    DataReviewUnit.query({ client: trx }).where('id', unitId).firstOrFail()
  )
  return currentPortion(key)
}

function log(
  trx: TransactionClientContract,
  staff: StaffUser,
  action: string,
  unit: DataReviewUnit,
  more: Record<string, unknown> = {}
) {
  return logStaffActivity(
    staff,
    `data_review.${action}`,
    'data_review',
    unit.id,
    { key: unit.key, round: unit.round, ...more },
    trx
  )
}

async function holderOf(
  trx: TransactionClientContract,
  unit: DataReviewUnit
): Promise<Holder | null> {
  const holders = await activeHolders(trx, [unit.claimedById])
  return holders.get(unit.claimedById ?? 0) ?? null
}

const letGo = (unit: DataReviewUnit) => unit.merge({ claimedById: null, claimedAt: null })

const save = (trx: TransactionClientContract, unit: DataReviewUnit) =>
  unit.useTransaction(trx).save()

/** "Mulai tinjau": one portion has one holder; a hold that no longer counts is taken over. */
export async function claim(staff: StaffUser, unitId: number) {
  requireThat(mayReview(staff))
  const portion = await portionOnDisk(unitId)
  return change(staff, unitId, async (trx, unit) => {
    refuse(contentRefusal(unit, portion))
    refuse(isOwnData(staff, unit) ? 'own_data' : null)
    refuse((await decidedFor(trx, staff, unit, 'owner')) ? 'other_party' : null)
    if (unit.claimedById === staff.id) return
    const holder = await holderOf(trx, unit)
    refuse(holder ? 'held_by_other' : null, { name: holder?.name })
    unit.merge({ claimedById: staff.id, claimedAt: DateTime.now() })
    await save(trx, unit)
    await log(trx, staff, 'claim', unit)
  })
}

/** "Selesai tanpa keputusan" by the holder, or "Lepas tinjauan" by Pemilik or Admin. */
export async function release(staff: StaffUser, unitId: number) {
  return change(staff, unitId, async (trx, unit) => {
    const own = unit.claimedById === staff.id
    if (!own && !staffCan(staff, 'data_review.release')) {
      requireThat(mayReview(staff))
      // Their own hold ended meanwhile; they may not end another person's.
      const holder = await holderOf(trx, unit)
      refuse(holder ? 'held_by_other' : 'not_held', { name: holder?.name })
    }
    refuse(unit.claimedById === null ? 'not_held' : null)
    const holderId = unit.claimedById
    letGo(unit)
    await save(trx, unit)
    await log(trx, staff, 'release', unit, own ? {} : { holder_id: holderId })
  })
}

/** One verdict of Tim Validasi, with its checklist and remarks (§7.1). */
export async function decide(staff: StaffUser, unitId: number, input: DecisionInput) {
  requireThat(mayReview(staff))
  const portion = await portionOnDisk(unitId)
  return change(staff, unitId, async (trx, unit) => {
    checkSeen(unit, portion, input)
    refuse(isOwnData(staff, unit) ? 'own_data' : null)
    refuse((await decidedFor(trx, staff, unit, 'owner')) ? 'other_party' : null)
    if (unit.claimedById !== staff.id) {
      const holder = await holderOf(trx, unit)
      refuse(holder ? 'held_by_other' : 'not_holder', { name: holder?.name })
    }

    const { verdict } = input
    const remarks = remarksOf(portion!, input.remarks ?? [])
    refuse(verdict !== 'approved' && remarks.length === 0 ? 'remarks_required' : null)
    const checklist =
      verdict === 'approved' ? completeChecklist(portion!, input.checklist ?? {}) : null
    refuse(verdict === 'approved' && !checklist ? 'checklist_incomplete' : null)

    const inUse = await isInUse(trx, unit, portion!)
    const review = await DataReview.create(
      {
        ...seen(unit),
        party: 'validator',
        verdict,
        source: 'console',
        staffUserId: staff.id,
        decidedOn: DateTime.now().setZone(ZONE),
        checklist: checklist as DataReview['checklist'],
        note: input.note || null,
      },
      { client: trx }
    )
    await DataReviewRemark.createMany(
      remarks.map((remark, index) => ({ ...remark, reviewId: review.id, position: index + 1 })),
      { client: trx }
    )

    const reviews = await DataReview.query({ client: trx })
      .where('unitId', unit.id)
      .where('round', unit.round)
    const makers = makersOf(unit)
    const { complete } = validatorState({
      reviews,
      round: unit.round,
      needed: await neededApprovals(trx),
      validatorApproved: unit.validatorApprovedAt !== null,
      held: false,
      makers,
    })
    if (complete) unit.validatorApprovedAt ??= DateTime.now()
    // The urgent item: a rejection of data in use opens it, the last one withdrawn closes it.
    if (verdict === 'rejected') unit.rejectionOpen ||= inUse
    else if (
      !latestVerdicts(reviews, unit.round, makers).some((row) => row.verdict === 'rejected')
    ) {
      unit.rejectionOpen = false
    }
    letGo(unit)
    await save(trx, unit)
    await log(trx, staff, VERDICT_ACTIONS[verdict], unit, { verdict })
  })
}

function seen(unit: DataReviewUnit) {
  return { unitId: unit.id, round: unit.round, fingerprint: unit.fingerprint }
}

/** The page showed the current round and content, and the files still hold it. */
function checkSeen(unit: DataReviewUnit, portion: Portion | null, input: SeenContent) {
  refuse(unit.missingSince ? 'missing' : null)
  const same = input.round === unit.round && input.fingerprint === unit.fingerprint
  refuse(same ? null : 'content_changed')
  refuse(contentRefusal(unit, portion))
}

function remarksOf(portion: Portion, remarks: RemarkInput[]) {
  const labels = new Map(portion.parts.map(({ key, label }) => [key, label]))
  // The label of `*` is stored for the record; pages translate it by the key.
  labels.set(WHOLE_PORTION, portion.title)
  return remarks.map(({ part, reason, proposed }) => {
    const partLabel = labels.get(part)
    refuse(partLabel === undefined ? 'unknown_part' : null)
    return { partKey: part, partLabel, reason, proposedText: proposed || null }
  })
}

/** "Setujui sebagai Pemilik" (§7.4): no hold and no checklist; it does not end anybody's review. */
export async function ownerApprove(staff: StaffUser, unitId: number, input: SeenContent) {
  requireThat(isOwner(staff))
  const portion = await portionOnDisk(unitId)
  return change(staff, unitId, async (trx, unit) => {
    checkSeen(unit, portion, input)
    refuse(isOwnData(staff, unit) ? 'own_data' : null)
    refuse((await decidedFor(trx, staff, unit, 'validator')) ? 'other_party' : null)
    refuse(unit.ownerApprovedAt ? 'already_approved' : null)
    const now = DateTime.now()
    await DataReview.create(
      {
        ...seen(unit),
        party: 'owner',
        verdict: 'approved',
        source: 'console',
        staffUserId: staff.id,
        decidedOn: now.setZone(ZONE),
      },
      { client: trx }
    )
    unit.ownerApprovedAt = now
    await save(trx, unit)
    await log(trx, staff, 'owner_approve', unit, { verdict: 'approved' })
  })
}

/**
 * "Hentikan pemakaian": the portion is not usable until Pemilik uses it
 * again, whatever is approved. A calendar or the extracurricular catalog
 * leaves schools in the same transaction.
 */
export async function stop(staff: StaffUser, unitId: number, reason: string) {
  requireThat(isOwner(staff))
  const portion = await portionOnDisk(unitId)
  return change(staff, unitId, async (trx, unit) => {
    refuse(unit.missingSince ? 'missing' : null)
    refuse(unit.kind === 'profile' || unit.stoppedAt ? 'cannot_stop' : null)
    refuse(portion ? null : 'out_of_sync')
    const stoppedPackage = await deactivatePackage(trx, portion!)
    unit.merge({
      stoppedAt: DateTime.now(),
      stoppedById: staff.id,
      stopReason: reason,
      stoppedPackage,
      // The package may hold older data than what is approved until "Pakai lagi".
      changedSinceStop: await holdsUnapproved(trx, unit, portion!),
      rejectionOpen: false,
    })
    await save(trx, unit)
    await log(trx, staff, 'stop', unit, stoppedPackage ? { package: stoppedPackage } : {})
  })
}

/**
 * "Pakai lagi": ends a stop. Its package becomes active only when the
 * stop had taken it away, with approved content that did not change
 * since; `package` says what became of it, null when the stop took none
 * away.
 */
export async function resume(
  staff: StaffUser,
  unitId: number
): Promise<{ unit: DataReviewUnit; package: ResumedPackage | null }> {
  requireThat(isOwner(staff))
  const portion = await portionOnDisk(unitId)
  let outcome: ResumedPackage | null = null
  const work: Work = async (trx, unit) => {
    refuse(resumeRefusal(unit, portion))
    const code = unit.stoppedPackage
    const resumed = await reactivatePackage(trx, unit)
    if (resumed === 'conflict') throw new DataReviewRefusedException('package_conflict')
    outcome = resumed
    unit.merge({
      stoppedAt: null,
      stoppedById: null,
      stopReason: null,
      stoppedPackage: null,
      changedSinceStop: false,
    })
    await save(trx, unit)
    await log(trx, staff, 'resume', unit, code ? { package: code, package_status: resumed } : {})
  }
  const unit = await change(staff, unitId, work, lockForResume)
  return { unit, package: outcome }
}

/** "Tunggu perbaikan": closes the urgent item; use and the state stay. */
export async function waitForFix(staff: StaffUser, unitId: number) {
  requireThat(isOwner(staff))
  return change(staff, unitId, async (trx, unit) => {
    refuse(unit.missingSince ? 'missing' : null)
    refuse(unit.rejectionOpen ? null : 'no_open_rejection')
    unit.rejectionOpen = false
    await save(trx, unit)
    await log(trx, staff, 'wait', unit)
  })
}

/** "Buka lagi tinjauan": a new round for Tim Validasi; Pemilik's approval stays (§5.4). */
export async function reopen(staff: StaffUser, unitId: number) {
  requireThat(isOwner(staff))
  return change(staff, unitId, async (trx, unit) => {
    refuse(unit.missingSince ? 'missing' : null)
    await startNewRound(trx, unit, 'reopen')
    await log(trx, staff, 'reopen', unit)
  })
}
