import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { settings } from '#configuration/settings'
import type { ReviewParty, ReviewVerdict } from '../models/data_review.js'

/** Tim Validasi's state of a portion (§5.1). */
export type ValidatorState =
  'in_review' | 'rejected' | 'changes_requested' | 'approved' | 'partly_approved' | 'waiting'

/** What the state needs of a verdict; model rows and plain query rows both fit. */
export interface VerdictFacts {
  id: number
  round: number
  party: ReviewParty
  verdict: ReviewVerdict
  staffUserId: number | null
}

export interface ValidatorStateInput {
  /** The portion's reviews; other rounds and Pemilik's approvals are ignored. */
  reviews: readonly VerdictFacts[]
  round: number
  /** `data_review.validator_approvals`. */
  needed: number
  /** A finished review stays finished for its round (§5.1). */
  validatorApproved: boolean
  /** Someone holds the portion. The caller decides whether a hold still counts (§7.1). */
  held: boolean
  /** Who prepared or imported the data (`makersOf`): their verdicts do not count (§6). */
  makers: ReadonlySet<number>
}

export interface ValidatorStateResult {
  state: ValidatorState
  /** The state without the hold; shown as "sebelumnya" while it is in review. */
  verdictState: Exclude<ValidatorState, 'in_review'>
  approvals: number
  needed: number
  /**
   * The review is finished: earlier in this round, or now, because the
   * needed number is reached and nobody's latest verdict is a rejection
   * or a fix request (§5.1).
   */
  complete: boolean
}

/** The latest verdict per validator in a round, without those of the data's own makers (D-339). */
export function latestVerdicts(
  reviews: readonly VerdictFacts[],
  round: number,
  makers: ReadonlySet<number>
) {
  const latest = new Map<number, VerdictFacts>()
  for (const review of reviews) {
    if (review.party !== 'validator' || review.round !== round || review.staffUserId === null) {
      continue
    }
    if (makers.has(review.staffUserId)) continue
    const known = latest.get(review.staffUserId)
    if (!known || review.id > known.id) latest.set(review.staffUserId, review)
  }
  return [...latest.values()]
}

export function validatorState(input: ValidatorStateInput): ValidatorStateResult {
  const latest = latestVerdicts(input.reviews, input.round, input.makers)
  const verdicts = latest.map(({ verdict }) => verdict)
  const approvals = verdicts.filter((verdict) => verdict === 'approved').length
  const objection = verdicts.includes('rejected')
    ? 'rejected'
    : verdicts.includes('changes_requested')
      ? 'changes_requested'
      : null
  const complete = input.validatorApproved || (objection === null && approvals >= input.needed)
  const verdictState =
    objection ?? (complete ? 'approved' : approvals > 0 ? 'partly_approved' : 'waiting')
  return {
    state: input.held ? 'in_review' : verdictState,
    verdictState,
    approvals,
    needed: input.needed,
    complete,
  }
}

/**
 * How many different validators must approve a portion (§11). With a
 * transaction it reads the database, not the process cache: a decision
 * must not use a value another process already changed.
 */
export async function neededApprovals(trx?: TransactionClientContract): Promise<number> {
  const { value } = await settings.resolve<number>(
    'data_review.validator_approvals',
    trx ? { client: trx, fresh: true } : {}
  )
  return value
}
