import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import StaffUser from '#models/staff_user'
import { grantsFor, staffCan } from '#staff/access'
import { ROLE_SCOPES, type StaffRole } from '#staff/roles'
import type { MembershipRole } from '#models/school_membership'
import type { ActiveMembership } from '#tenancy/active_membership'

/**
 * Who may do what in the layer model (§6.1, D-380, D-466).
 *
 * School: the operator changes the school layer and chooses local
 * agreements directly; teachers and the principal propose; the
 * principal is told about choices.
 *
 * Staff: every staff role may propose an area change (`layers.propose`).
 * Approvers hold `layers.approve`: owner, admin, and the roles the draft
 * names, `regional_lead` (Koordinator Wilayah SIGRAK) and `validator`
 * (app/staff/powers.ts, R2-01). Proposing is not limited by area. An
 * approval is (D-482): Koordinator wilayah and Validator with an area
 * scope approve, return, reject or activate only inside it (the
 * region named, or one below it); without an area they reach every
 * area. Admin and owner approve any.
 */
export const SCHOOL_LAYER_EDITOR_ROLES: readonly MembershipRole[] = ['operator']
export const SCHOOL_LAYER_PROPOSER_ROLES: readonly MembershipRole[] = ['teacher', 'principal']

export class LayerAccessDeniedException extends Exception {
  static status = 403
  static code = 'E_LAYER_ACCESS_DENIED'
  static message = 'This role cannot make this layer change.'
}

export function membershipOf(ctx: HttpContext): ActiveMembership {
  if (!ctx.membership) throw new LayerAccessDeniedException()
  return ctx.membership
}

export function canEditSchoolLayer(role: MembershipRole) {
  return SCHOOL_LAYER_EDITOR_ROLES.includes(role)
}

export function canProposeSchoolChange(role: MembershipRole) {
  return SCHOOL_LAYER_PROPOSER_ROLES.includes(role)
}

/**
 * The active membership, when its role may change the school layer.
 */
export function schoolLayerEditor(ctx: HttpContext): ActiveMembership {
  const membership = membershipOf(ctx)
  if (!canEditSchoolLayer(membership.role)) throw new LayerAccessDeniedException()
  return membership
}

export function canApproveAreaChange(staff: StaffUser) {
  return staffCan(staff, 'layers.approve')
}

/** Roles whose approvals are never limited by an area scope (D-482). */
const UNSCOPED_APPROVERS: readonly StaffRole[] = ['owner', 'admin']

/**
 * The region ids an approver is limited to, or null for every area
 * (D-482). Each granting assignment counts: owner and admin, or a
 * Validator without an area, reach everything; otherwise the union of
 * the assignments' regions. A Koordinator wilayah limited to named
 * schools only reaches no area.
 */
export function approvalRegions(staff: StaffUser): number[] | null {
  const regions = new Set<number>()
  for (const assignment of grantsFor(staff, 'layers.approve')) {
    if (UNSCOPED_APPROVERS.includes(assignment.role)) return null
    const rule = ROLE_SCOPES[assignment.role]
    if (rule.area === 'none') return null
    const ids = assignment.regionIds ?? []
    const schools = rule.schools ? (assignment.schoolIds ?? []) : []
    if (rule.area === 'optional' && ids.length === 0 && schools.length === 0) return null
    for (const id of ids) regions.add(Number(id))
  }
  return [...regions]
}

/**
 * Whether the staff member may decide on an area change in this region
 * (a proposal's region, a package's region; null is national). A
 * scoped approver reaches the region when it is one of their regions
 * or lies below one (a scoped province covers its kabupaten/kota and
 * kecamatan); national changes need an unlimited approver.
 */
export async function canApproveInRegion(
  staff: StaffUser,
  regionId: number | null,
  client: Pick<QueryClientContract, 'from'> = db
) {
  if (!canApproveAreaChange(staff)) return false
  const scoped = approvalRegions(staff)
  if (scoped === null) return true
  if (regionId === null || scoped.length === 0) return false
  const row = (await client
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .where('r.id', regionId)
    .select('r.id', 'r.parent_id', 'p.parent_id as grandparent_id')
    .first()) as { id: number; parent_id: number | null; grandparent_id: number | null } | undefined
  if (!row) return false
  return [row.id, row.parent_id, row.grandparent_id].some(
    (id) => id !== null && scoped.includes(Number(id))
  )
}

/**
 * The signed-in staff member, when their role may propose area changes.
 */
export function layerStaff(ctx: HttpContext): StaffUser {
  const staff = ctx.auth.use('staff').getUserOrFail()
  if (!(staff instanceof StaffUser) || !staffCan(staff, 'layers.propose')) {
    throw new LayerAccessDeniedException()
  }
  return staff
}
