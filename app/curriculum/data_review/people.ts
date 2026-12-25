import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import StaffUser from '#models/staff_user'
import { grantsFor, hasRole, staffCan } from '#staff/access'
import { ROLE_SCOPES, type ScopeField } from '#staff/roles'
import DataReview, { type ReviewParty } from '../models/data_review.js'
import type DataReviewUnit from '../models/data_review_unit.js'

/**
 * Who acts on a portion (§6): the powers come from the Peran matrix,
 * Pemilik's own actions from the role itself, and nobody decides on
 * data they imported or prepared (D-339).
 */

/** Takes portions and decides as Tim Validasi; never somebody who is Pemilik too. */
export const mayReview = (staff: StaffUser) => staffCan(staff, 'data_review.decide')

/** Pemilik's actions check the role, not a matrix key: the record says "Pemilik SIGRAK". */
export const isOwner = (staff: StaffUser) => !staff.disabledAt && hasRole(staff, 'owner')

export interface Holder {
  id: number
  name: string
}

/**
 * The people of `ids` whose hold still counts: an inactive account, or
 * one that may no longer decide, blocks nobody (§7.1). The caller has
 * checked the Peran matrix (`loadStaffAccess`).
 */
export async function activeHolders(
  client: QueryClientContract,
  ids: (number | null)[]
): Promise<Map<number, Holder>> {
  const wanted = [...new Set(ids.filter((id): id is number => id !== null))]
  if (wanted.length === 0) return new Map()
  const people = await StaffUser.query({ client }).whereIn('id', wanted).preload('roleAssignments')
  return new Map(people.filter(mayReview).map(({ id, name }) => [id, { id, name }]))
}

/** Whether the person prepared the portion or imported one of its versions (D-339). */
export async function isOwnData(
  client: QueryClientContract,
  staff: StaffUser,
  unit: DataReviewUnit
) {
  if (unit.preparedByIds.includes(staff.id)) return true
  if (unit.versionCodes.length === 0) return false
  const imported = await client
    .from('curriculum_versions')
    .whereIn('code', unit.versionCodes)
    .whereRaw('?::bigint = ANY(imported_by_ids)', [staff.id])
    .select('id')
    .first()
  return Boolean(imported)
}

/**
 * Whether the person already decided on this content for `party`, so they
 * may not decide for the other one, also after a change of role (§6).
 * "Buka lagi tinjauan" keeps Pemilik's approval into the next round, so
 * that one counts for as long as it stands.
 */
export async function decidedFor(
  client: QueryClientContract,
  staff: StaffUser,
  unit: DataReviewUnit,
  party: ReviewParty
) {
  const review = await DataReview.query({ client })
    .where('unitId', unit.id)
    .where('party', party)
    .where('staffUserId', staff.id)
    .where((query) => {
      query.where('round', unit.round)
      if (party === 'owner' && unit.ownerApprovedAt) {
        query.orWhere('fingerprint', unit.fingerprint)
      }
    })
    .first()
  return review !== null
}

/**
 * The field (bidang) of each subject, for the Validator's scope. INF and
 * KKA belong to no field, so only a scope without fields names them.
 */
export const SUBJECT_FIELDS: Record<string, ScopeField> = {
  MTK: 'mathematics',
  BIN: 'languages',
  BIG: 'languages',
  IPAS: 'science_social',
  IPA: 'science_social',
  IPS: 'science_social',
  PP: 'pancasila',
  SB: 'arts',
  PKY: 'arts',
  PJOK: 'physical_education',
  PAI: 'islamic',
  QH: 'islamic',
  AA: 'islamic',
  FIK: 'islamic',
  SKI: 'islamic',
  BAR: 'islamic',
  PAKR: 'christian',
  PAKT: 'catholic',
  PAH: 'hindu',
  PAB: 'buddhist',
  PAKH: 'confucian',
  BJW: 'local_content',
  SSD: 'local_content',
  KTB: 'local_content',
}

type ScopedUnit = Pick<DataReviewUnit, 'level' | 'usedByLevels' | 'subjectCode'>

/**
 * Whether a portion is inside a Validator's scope, for sorting only
 * (D-701). Null for somebody who has no scope or does not decide: their
 * list keeps the normal order.
 */
export function reviewScope(staff: StaffUser): ((unit: ScopedUnit) => boolean) | null {
  const scopes = grantsFor(staff, 'data_review.decide').map(({ role, levels, fields }) => ({
    levels: ROLE_SCOPES[role].levels ? (levels as string[]) : [],
    fields: ROLE_SCOPES[role].fields ? fields : [],
  }))
  const limited = scopes.every(({ levels, fields }) => levels.length > 0 || fields.length > 0)
  if (scopes.length === 0 || !limited) return null
  return (unit) => {
    if (!unit.level || !unit.subjectCode) return false
    const unitLevels = [unit.level, ...unit.usedByLevels]
    const field = SUBJECT_FIELDS[unit.subjectCode]
    return scopes.some(
      ({ levels, fields }) =>
        (levels.length === 0 || unitLevels.some((level) => levels.includes(level))) &&
        (fields.length === 0 || (field !== undefined && fields.includes(field)))
    )
  }
}
