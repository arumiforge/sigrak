import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { DateTime } from 'luxon'
import type StaffUser from '#models/staff_user'
import { staffCan } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import DataReview from '../models/data_review.js'
import DataReviewRemark from '../models/data_review_remark.js'
import DataReviewUnit from '../models/data_review_unit.js'
import { checklistOf } from './checklists.js'
import { contentRefusal, resumeRefusal, type DataReviewRefusal } from './decisions.js'
import { isInUse } from './in_use.js'
import {
  inTab,
  loadOverview,
  matches,
  REVIEW_TABS,
  type OverviewFilters,
  type OverviewRow,
  type ReviewTab,
} from './overview.js'
import {
  activeHolders,
  decidedFor,
  importersOf,
  isOwner,
  makersOf,
  mayReview,
  type Holder,
} from './people.js'
import { isJson, rowsOf, textOf, type Portion } from './portion.js'
import { currentPortion } from './portions.js'
import { neededApprovals, validatorState, type ValidatorStateResult } from './state.js'

/**
 * The props of the two console pages (§15), for the console only: they
 * hold staff names. Every other output names Tim Validasi SIGRAK or
 * Pemilik SIGRAK with the date (D-112).
 */

export const PER_PAGE = 25

const iso = (value: DateTime | null) => value?.toISO() ?? null

/** What a row of the list and the header of the detail page share. */
function summary(
  unit: DataReviewUnit,
  state: ValidatorStateResult,
  holder: Holder | null,
  staff: StaffUser
) {
  return {
    id: unit.id,
    title: unit.title,
    kind: unit.kind,
    level: unit.level,
    usedByLevels: unit.usedByLevels,
    subject: unit.subjectCode,
    phase: unit.phase,
    ownerApprovedAt: iso(unit.ownerApprovedAt),
    validator: {
      state: state.state,
      verdictState: state.verdictState,
      approvals: state.approvals,
      needed: state.needed,
      approvedAt: iso(unit.validatorApprovedAt),
    },
    holder: holder && {
      name: holder.name,
      since: iso(unit.claimedAt),
      you: holder.id === staff.id,
    },
    waitingSince: unit.contentChangedAt.toISO()!,
    usable: unit.usable,
    rejectionOpen: unit.rejectionOpen,
    stopped: unit.stoppedAt !== null,
    missing: unit.missingSince !== null,
  }
}

export interface ListInput extends Omit<OverviewFilters, 'heldBy'> {
  mine: boolean
  /** Without one the list opens on what waits; "milik-saya" opens on everything held. */
  tab: ReviewTab | null
  page: number
}

export async function listPage(staff: StaffUser, input: ListInput) {
  const rows = await staffReadTransaction((trx) => loadOverview(trx, staff))
  const found = rows.filter((row) =>
    matches(row, { ...input, heldBy: input.mine ? staff.id : null })
  )
  const counts = Object.fromEntries(
    REVIEW_TABS.map((tab) => [tab, found.filter((row) => inTab(row, tab)).length])
  ) as Record<ReviewTab, number>
  const status = input.tab ?? (input.mine ? 'semua' : 'menunggu')
  const total = counts[status]
  const lastPage = Math.max(1, Math.ceil(total / PER_PAGE))
  const page = Math.min(input.page, lastPage)
  const shown = (row: OverviewRow) => ({
    ...summary(row.unit, row.validator, row.holder, staff),
    ownScope: row.ownScope,
  })
  return {
    units: found
      .filter((row) => inTab(row, status))
      .slice((page - 1) * PER_PAGE, page * PER_PAGE)
      .map(shown),
    counts,
    filters: {
      'jenis': input.kind ?? null,
      'jenjang': input.level ?? null,
      'mapel': input.subject ?? null,
      status,
      'milik-saya': input.mine,
      'cari': input.search ?? null,
    },
    pagination: { page, perPage: PER_PAGE, lastPage, total },
    can: {
      decide: mayReview(staff),
      release: staffCan(staff, 'data_review.release'),
      owner: isOwner(staff),
    },
  }
}

export async function detailPage(staff: StaffUser, unitId: number) {
  const { key } = await staffReadTransaction((trx) => findUnit(trx, unitId))
  const portion = await currentPortion(key)
  return staffReadTransaction(async (trx) => {
    const unit = await findUnit(trx, unitId)
    const reviews = await DataReview.query({ client: trx })
      .where('unitId', unit.id)
      .orderBy('id', 'desc')
    const remarks = await DataReviewRemark.query({ client: trx })
      .whereIn(
        'reviewId',
        reviews.map(({ id }) => id)
      )
      .orderBy('position')
    const holders = await activeHolders(trx, [unit.claimedById])
    const holder = holders.get(unit.claimedById ?? 0) ?? null
    const needed = await neededApprovals(trx)
    const makers = makersOf(unit, await importersOf(trx))
    const state = validatorState({
      reviews,
      round: unit.round,
      needed,
      validatorApproved: unit.validatorApprovedAt !== null,
      held: holder !== null,
      makers,
    })
    const names = await staffNames(trx, [
      unit.stoppedById,
      ...reviews.map(({ staffUserId }) => staffUserId),
    ])
    const nameOf = (id: number | null) => (id === null ? null : (names.get(id) ?? null))

    return {
      unit: {
        ...summary(unit, state, holder, staff),
        key: unit.key,
        versionCode: unit.versionCode,
        sourcePath: unit.sourcePath,
        round: unit.round,
        fingerprint: unit.fingerprint,
        inUse: portion ? await isInUse(trx, unit, portion) : false,
        missingSince: iso(unit.missingSince),
        stop: unit.stoppedAt && {
          at: iso(unit.stoppedAt),
          by: nameOf(unit.stoppedById),
          reason: unit.stopReason,
        },
      },
      parts: (portion?.parts ?? []).map(({ key: part, label, kind, content }) => ({
        key: part,
        label,
        kind,
        content,
      })),
      knownIssues: portion ? knownIssues(portion) : [],
      checklist: portion ? checklistOf(portion) : [],
      reviews: reviews.map((review) => ({
        id: review.id,
        round: review.round,
        current: review.round === unit.round,
        party: review.party,
        verdict: review.verdict,
        source: review.source,
        by: nameOf(review.staffUserId),
        decidedOn: review.decidedOn.toISODate(),
        checklist: review.checklist,
        note: review.note,
        remarks: remarks
          .filter(({ reviewId }) => reviewId === review.id)
          .map((remark) => ({
            part: remark.partKey,
            label: remark.partLabel,
            reason: remark.reason,
            proposed: remark.proposedText,
          })),
      })),
      versions: await versionsOf(trx, unit),
      needed,
      ...actions(staff, unit, holder, portion, {
        ownData: makers.has(staff.id),
        otherParty: await decidedFor(trx, staff, unit, isOwner(staff) ? 'validator' : 'owner'),
      }),
    }
  })
}

const findUnit = (trx: TransactionClientContract, id: number) =>
  DataReviewUnit.query({ client: trx }).where('id', id).firstOrFail()

async function staffNames(trx: TransactionClientContract, ids: (number | null)[]) {
  const wanted = [...new Set(ids.filter((id): id is number => id !== null))]
  if (wanted.length === 0) return new Map<number, string>()
  const rows = (await trx.from('staff_users').whereIn('id', wanted).select('id', 'name')) as {
    id: number
    name: string
  }[]
  return new Map(rows.map((row) => [Number(row.id), row.name]))
}

/** The component versions; the status is null while a version is not imported. */
async function versionsOf(trx: TransactionClientContract, unit: DataReviewUnit) {
  if (unit.versionCodes.length === 0) return []
  const rows = (await trx
    .from('curriculum_versions')
    .whereIn('code', unit.versionCodes)
    .select('code', 'status')) as { code: string; status: string }[]
  const statuses = new Map(rows.map(({ code, status }) => [code, status]))
  return unit.versionCodes.map((code) => ({ code, status: statuses.get(code) ?? null }))
}

/** What the files already say about a topic: notes of its makers and marks outside the CP (§9.1). */
function knownIssues(portion: Portion) {
  return portion.parts.flatMap(({ key: part, label, kind, content }) => {
    if (kind !== 'topic' || !isJson(content)) return []
    const notes = isJson(content.curation_notes) ? content.curation_notes.notes : null
    return [
      ...(Array.isArray(notes) ? notes : []).map((note) => ({ kind: 'note', text: textOf(note) })),
      ...rowsOf(content.outside_cp).map((mark) => ({
        kind: 'outside_cp',
        text: textOf(mark.reason),
      })),
    ].flatMap((issue) => (issue.text ? [{ part, label, ...issue }] : []))
  })
}

/** What this person may do now, and why not; the services check the same again. */
function actions(
  staff: StaffUser,
  unit: DataReviewUnit,
  holder: Holder | null,
  portion: Portion | null,
  { ownData, otherParty }: { ownData: boolean; otherParty: boolean }
) {
  const reviewer = mayReview(staff)
  const owner = isOwner(staff)
  const content = contentRefusal(unit, portion)
  const readable = unit.missingSince === null
  const judgeable = content === null && !ownData && !otherParty
  const holds = unit.claimedById === staff.id
  const blocked: DataReviewRefusal[] = []
  if (content) blocked.push(content)
  if (ownData && (reviewer || owner)) blocked.push('own_data')
  if (otherParty && (reviewer || owner)) blocked.push('other_party')
  if (reviewer && holder && !holds) blocked.push('held_by_other')
  if (owner && unit.kind === 'profile') blocked.push('cannot_stop')
  if (owner && resumeRefusal(unit, portion) === 'not_approved') blocked.push('not_approved')
  return {
    can: {
      claim: reviewer && judgeable && !holder,
      decide: reviewer && judgeable && holds,
      release: unit.claimedById !== null && (holds || staffCan(staff, 'data_review.release')),
      ownerApprove: owner && judgeable && unit.ownerApprovedAt === null,
      stop: owner && readable && unit.kind !== 'profile' && unit.stoppedAt === null,
      resume: owner && resumeRefusal(unit, portion) === null,
      wait: owner && readable && unit.rejectionOpen,
      reopen: owner && readable,
    },
    blocked,
  }
}
