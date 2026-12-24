import type { AddedRole, BaseRole } from '#models/school_membership'

/**
 * School role codes (RS-92 part b1; D-682, D-690; design
 * `docs/drafts/school-role-powers.md` §2):
 *
 * - **Base** roles are picked with the role switch; one is active per
 *   request and rights are never merged across them (owner).
 * - **Added** roles are `school_memberships` rows given to an account
 *   with an active teacher row in the same school and ended with it.
 *   They join the teacher role only, and only while their availability
 *   switch is on (§3.5).
 * - **Derived:** Wali kelas comes from `classes.homeroom_teacher_id` in
 *   the current school year; never stored.
 *
 * Kept free of app imports: the feature entries, the profile loader and
 * the tests read these lists.
 */

export const BASE_ROLES = [
  'principal',
  'operator',
  'teacher',
] as const satisfies readonly BaseRole[]

export const ADDED_ROLES = [
  'guru_piket',
  'wakil_kepala',
  'guru_bk',
] as const satisfies readonly AddedRole[]

export type DerivedRole = 'wali_kelas'

/** A role a request can act through: its base role, its added roles, Wali kelas. */
export type SchoolRole = BaseRole | AddedRole | DerivedRole

/** The matrix columns a school may change (b2); principal and operator are locked (§3.2). */
export const EDITABLE_ROLES = [
  'teacher',
  'wali_kelas',
  'guru_piket',
  'wakil_kepala',
  'guru_bk',
] as const satisfies readonly SchoolRole[]

/** The locked columns, shown read-only next to the editable ones. */
export const LOCKED_ROLES = ['principal', 'operator'] as const satisfies readonly SchoolRole[]

export function isBaseRole(role: string): role is BaseRole {
  return (BASE_ROLES as readonly string[]).includes(role)
}

export function isAddedRole(role: string): role is AddedRole {
  return (ADDED_ROLES as readonly string[]).includes(role)
}

/** The availability switch of an added role (§3.5): `features.role_<role>`. */
export function roleSwitchKey(role: AddedRole) {
  return `features.role_${role}`
}

/** The URL name of an added role (`guru-bk`), D-149. */
export function roleSlug(role: AddedRole) {
  return role.replaceAll('_', '-')
}

/** The added role of a URL name, or null. */
export function roleOfSlug(slug: string): AddedRole | null {
  const role = slug.replaceAll('-', '_')
  return isAddedRole(role) ? role : null
}
