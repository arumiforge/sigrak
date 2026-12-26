import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import DataReview from '../models/data_review.js'
import DataReviewUnit, { type DataReviewKind } from '../models/data_review_unit.js'
import { activeHolders, importersOf, makersOf, reviewScope, type Holder } from './people.js'
import {
  neededApprovals,
  validatorState,
  type ValidatorStateResult,
  type VerdictFacts,
} from './state.js'

/**
 * Every portion with its state, in one read (§5, §7.1). There are a few
 * hundred portions, so the list, its tabs and the counts of the console
 * home (waiting_work.ts) filter in memory and always agree.
 */

export interface OverviewRow {
  unit: DataReviewUnit
  validator: ValidatorStateResult
  /** Who reviews it now; null when nobody does, or their hold no longer counts. */
  holder: Holder | null
  /** Inside the Validator's own scope; always false without a scope. */
  ownScope: boolean
  /** No longer in the files, or of a retired version: readable, but no work waits on it. */
  idle: boolean
}

/** Tabs of the list, as `?status=` names them. */
export const REVIEW_TABS = ['menunggu', 'perbaikan', 'ditolak', 'selesai', 'semua'] as const
export type ReviewTab = (typeof REVIEW_TABS)[number]

export async function loadOverview(
  trx: TransactionClientContract,
  staff: StaffUser
): Promise<OverviewRow[]> {
  const units = await DataReviewUnit.query({ client: trx })
  const verdicts = await currentVerdicts(trx)
  const holders = await activeHolders(
    trx,
    units.map((unit) => unit.claimedById)
  )
  const retired = await retiredVersions(trx)
  const needed = await neededApprovals(trx)
  const importers = await importersOf(trx)
  const inScope = reviewScope(staff)
  const rows = units.map((unit): OverviewRow => {
    const holder = holders.get(unit.claimedById ?? 0) ?? null
    return {
      unit,
      holder,
      validator: validatorState({
        reviews: verdicts.get(unit.id) ?? [],
        round: unit.round,
        needed,
        validatorApproved: unit.validatorApprovedAt !== null,
        held: holder !== null,
        makers: makersOf(unit, importers),
      }),
      ownScope: inScope?.(unit) ?? false,
      idle: unit.missingSince !== null || retired.has(unit.versionCode ?? ''),
    }
  })
  return rows.sort(byWork)
}

export const hasApproval = ({ ownerApprovedAt, validatorApprovedAt }: DataReviewUnit) =>
  ownerApprovedAt !== null || validatorApprovedAt !== null

/** The own scope first, then what nobody approved, then the oldest waiting (§7.1). */
function byWork(a: OverviewRow, b: OverviewRow) {
  return (
    Number(b.ownScope) - Number(a.ownScope) ||
    Number(hasApproval(a.unit)) - Number(hasApproval(b.unit)) ||
    a.unit.contentChangedAt.toMillis() - b.unit.contentChangedAt.toMillis() ||
    a.unit.title.localeCompare(b.unit.title, 'id') ||
    a.unit.id - b.unit.id
  )
}

/** Whether a row belongs to a tab; a held portion stays in the tab of the state below. */
export function inTab(row: OverviewRow, tab: ReviewTab) {
  const { verdictState } = row.validator
  switch (tab) {
    case 'menunggu':
      return !row.idle && (verdictState === 'waiting' || verdictState === 'partly_approved')
    case 'perbaikan':
      return !row.idle && verdictState === 'changes_requested'
    case 'ditolak':
      return !row.idle && verdictState === 'rejected'
    case 'selesai':
      return verdictState === 'approved'
    case 'semua':
      return true
  }
}

export interface OverviewFilters {
  kind?: DataReviewKind | null
  level?: string | null
  subject?: string | null
  search?: string | null
  /** Only what this person holds. */
  heldBy?: number | null
}

export function matches({ unit, holder }: OverviewRow, filters: OverviewFilters) {
  const search = filters.search?.toLowerCase()
  return (
    (!filters.kind || unit.kind === filters.kind) &&
    (!filters.level || unit.level === filters.level || unit.usedByLevels.includes(filters.level)) &&
    (!filters.subject || unit.subjectCode === filters.subject) &&
    (!search || `${unit.title}\n${unit.key}`.toLowerCase().includes(search)) &&
    (!filters.heldBy || holder?.id === filters.heldBy)
  )
}

/** Tim Validasi's verdicts of each portion's current round. */
async function currentVerdicts(client: QueryClientContract) {
  const rows = await DataReview.query({ client })
    .where('party', 'validator')
    .whereRaw('round = (SELECT u.round FROM data_review_units u WHERE u.id = data_reviews.unit_id)')
  const byUnit = new Map<number, VerdictFacts[]>()
  for (const row of rows) byUnit.set(row.unitId, [...(byUnit.get(row.unitId) ?? []), row])
  return byUnit
}

async function retiredVersions(client: QueryClientContract) {
  const rows = (await client
    .from('curriculum_versions')
    .where('status', 'retired')
    .select('code')) as { code: string }[]
  return new Set(rows.map(({ code }) => code))
}
