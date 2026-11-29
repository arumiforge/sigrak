import type { ChainableContract } from '@adonisjs/lucid/types/querybuilder'
import type StaffUser from '#models/staff_user'
import type { StaffAbility } from '#staff/abilities'
import { grantsFor, staffCan } from '#staff/access'
import { ROLE_SCOPES, type StaffRole } from '#staff/roles'

/**
 * Who sees and decides early-access applications (RS-32, D-498), on
 * the pattern of area approvals (D-482, D-486):
 *
 * - Owner and Admin reach every application.
 * - Penjualan and Koordinator wilayah reach the applications whose
 *   kabupaten/kota lies in their region scope (the regency itself, its
 *   province, or the kecamatan of the application).
 * - A scope that is only a named list of schools reaches no
 *   application: applicants are not schools yet, and area work stays
 *   with staff responsible for an area (D-486). Such staff also make
 *   no invitations.
 *
 * Abilities: `early_access.view` (list, detail), `early_access.decide`
 * (approve, decline), `early_access.invite` (make and revoke links).
 */
const UNSCOPED_ROLES: readonly StaffRole[] = ['owner', 'admin']

export type EarlyAccessAbility = Extract<StaffAbility, `early_access.${string}`>

/** The region ids an ability is limited to, or null for every region. */
export function earlyAccessRegions(staff: StaffUser, ability: EarlyAccessAbility): number[] | null {
  const regions = new Set<number>()
  for (const assignment of grantsFor(staff, ability)) {
    if (UNSCOPED_ROLES.includes(assignment.role)) return null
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
export function canUseEarlyAccess(staff: StaffUser, ability: EarlyAccessAbility) {
  if (!staffCan(staff, ability)) return false
  const regions = earlyAccessRegions(staff, ability)
  return regions === null || regions.length > 0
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
