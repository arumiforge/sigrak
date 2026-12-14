import type { ChainableContract } from '@adonisjs/lucid/types/querybuilder'
import type StaffUser from '#models/staff_user'
import type { StaffAbility } from '#staff/abilities'
import { grantsFor, staffCan } from '#staff/access'
import { ROLE_SCOPES } from '#staff/roles'

/**
 * Who sees and decides early-access applications (RS-32, D-498), on
 * the pattern of area approvals (D-482, D-486):
 *
 * - Each role follows its own scope rule (D-580): Pemilik reaches every
 *   application; an Admin (or anyone whose scope is optional) with no
 *   area and no schools reaches every application, and one limited to an
 *   area only that area.
 * - Penjualan and Koordinator wilayah reach the applications whose
 *   kabupaten/kota lies in their region scope (the regency itself, its
 *   province, or the kecamatan of the application).
 * - A scope that is only a named list of schools reaches no
 *   application: applicants are not schools yet, and area work stays
 *   with staff responsible for an area (D-486). Such staff also make
 *   no invitations.
 * - Since D-502 a teacher's application carries the region of the
 *   teacher's school, so the same rule covers teachers.
 * - Invitations (D-502) are limited to a region: region-bound staff
 *   make, see and revoke only links inside their scope.
 *
 * Abilities: `early_access.view` (list, detail), `early_access.decide`
 * (approve, decline), `early_access.invite` (make and revoke links).
 */
export type EarlyAccessAbility = Extract<StaffAbility, `early_access.${string}`>

/**
 * Abilities limited by the region scope in the same way: early access
 * and community links (D-504: Koordinator wilayah manages the WhatsApp
 * groups of their regions).
 */
export type RegionBoundAbility = EarlyAccessAbility | 'community_links.manage'

/** The region ids an ability is limited to, or null for every region. */
export function earlyAccessRegions(staff: StaffUser, ability: RegionBoundAbility): number[] | null {
  const regions = new Set<number>()
  for (const assignment of grantsFor(staff, ability)) {
    const rule = ROLE_SCOPES[assignment.role]
    if (rule.area === 'none') return null
    const ids = (assignment.regionIds ?? []).map(Number)
    const schools = rule.schools ? (assignment.schoolIds ?? []) : []
    if (rule.area === 'optional' && ids.length === 0 && schools.length === 0) return null
    for (const id of ids) regions.add(id)
  }
  return [...regions]
}

/** Whether the staff member may use the ability anywhere at all. */
export function canUseEarlyAccess(staff: StaffUser, ability: RegionBoundAbility) {
  if (!staffCan(staff, ability)) return false
  const regions = earlyAccessRegions(staff, ability)
  return regions === null || regions.length > 0
}

/**
 * Limits a query on `early_access_invitations` (under `alias`) to the
 * links the staff member may see and revoke (D-502): every link for
 * unlimited staff; for region-bound staff the links whose region lies
 * inside their scope (never the links valid everywhere).
 */
export function applyInvitationScope<Query extends ChainableContract>(
  query: Query,
  staff: StaffUser,
  alias = 'early_access_invitations'
): Query {
  if (!staffCan(staff, 'early_access.invite')) return query.whereRaw('false')
  const regions = earlyAccessRegions(staff, 'early_access.invite')
  if (regions === null) return query
  if (regions.length === 0) return query.whereRaw('false')
  return query.whereRaw(
    `EXISTS (SELECT 1 FROM regions r LEFT JOIN regions p ON p.id = r.parent_id
              WHERE r.id = ${alias}.region_id
                AND (r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
                     OR p.parent_id = ANY(?::bigint[])))`,
    [regions, regions, regions]
  )
}

/**
 * Limits a query on `early_access_applications` (under `alias`) to the
 * regions an ability reaches.
 */
export function applyApplicationScope<Query extends ChainableContract>(
  query: Query,
  staff: StaffUser,
  ability: EarlyAccessAbility,
  alias = 'early_access_applications'
): Query {
  if (!staffCan(staff, ability)) return query.whereRaw('false')
  const regions = earlyAccessRegions(staff, ability)
  if (regions === null) return query
  if (regions.length === 0) return query.whereRaw('false')
  return query.where((place: ChainableContract) => {
    place
      .whereRaw(`${alias}.region_id = ANY(?::bigint[])`, [regions])
      .orWhereRaw(`${alias}.district_id = ANY(?::bigint[])`, [regions])
      .orWhereRaw(
        `${alias}.region_id IN (SELECT r.id FROM regions r WHERE r.parent_id = ANY(?::bigint[]))`,
        [regions]
      )
  })
}
