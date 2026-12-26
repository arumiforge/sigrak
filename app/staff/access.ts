import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import type { ChainableContract } from '@adonisjs/lucid/types/querybuilder'
import StaffUser from '#models/staff_user'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import type StaffRoleAssignment from '#models/staff_role_assignment'
import type { StaffAbility } from './abilities.js'
import { NEVER_WITH_OWNER, powersOfRole, roleHas } from './powers.js'
import { powerMatrix } from './power_matrix.js'
import { ROLE_SCOPES, type ScopeField, type StaffRole } from './roles.js'
import type { SchoolLevel } from '#levels/school_levels'

/**
 * Staff authorisation (D-314, D-338): a staff member may do something
 * when one of their role assignments grants the ability and that
 * assignment's scope covers the thing. Powers come from the Peran
 * matrix (powers.ts, with stored `role_powers` cells, D-578), scopes
 * from data (staff_role_assignments).
 *
 * Every helper reads the assignments loaded on the StaffUser
 * (`roleAssignments`). The staff auth middleware loads them once per
 * request; code outside a request calls `loadStaffAccess` first. A
 * helper on an account without them throws, so a missing load never
 * passes as "no roles".
 */

export class StaffForbiddenException extends Exception {
  static status = 403
  static code = 'E_STAFF_FORBIDDEN'
  static message = 'This staff member may not do this.'
}

/**
 * Loads the roles and scopes of `staff` when they are not loaded yet,
 * and with them the current Peran matrix (one stamp read; the rows only
 * when the matrix changed, power_matrix.ts).
 */
export async function loadStaffAccess(staff: StaffUser) {
  if (!staff.$preloaded.roleAssignments) {
    await powerMatrix.check()
    await staff.load('roleAssignments')
  }
  return staff
}

export function assignmentsOf(staff: StaffUser): StaffRoleAssignment[] {
  const loaded = staff.$preloaded.roleAssignments as StaffRoleAssignment[] | undefined
  if (!loaded) throw new Error('Staff role assignments are not loaded (loadStaffAccess)')
  return loaded
}

export function rolesOf(staff: StaffUser): StaffRole[] {
  return assignmentsOf(staff).map((assignment) => assignment.role)
}

export function hasRole(staff: StaffUser, role: StaffRole) {
  return rolesOf(staff).includes(role)
}

/** Whether the owner role keeps this person from holding `ability` through any role. */
function barredByOwnerRole(staff: StaffUser, ability: StaffAbility) {
  return NEVER_WITH_OWNER.includes(ability) && hasRole(staff, 'owner')
}

/** The assignments of an active staff member that grant `ability`. */
export function grantsFor(staff: StaffUser, ability: StaffAbility) {
  if (staff.disabledAt || barredByOwnerRole(staff, ability)) return []
  return assignmentsOf(staff).filter((assignment) => roleHas(assignment.role, ability))
}

/** Whether any role grants `ability`, whatever its scope. */
export function staffCan(staff: StaffUser, ability: StaffAbility) {
  return grantsFor(staff, ability).length > 0
}

/** Every ability the staff member holds through any role (for menus and pages). */
export function abilitiesOf(staff: StaffUser): StaffAbility[] {
  if (staff.disabledAt) return []
  const all = new Set<StaffAbility>()
  for (const assignment of assignmentsOf(staff)) {
    for (const ability of powersOfRole(assignment.role)) all.add(ability)
  }
  return [...all].filter((ability) => !barredByOwnerRole(staff, ability)).sort()
}

/* ----------------------------------------------------------------------
 * Scopes
 * -------------------------------------------------------------------- */

/**
 * Which schools an ability reaches: every school, or the union of the
 * granting assignments' areas (each optionally limited to levels).
 * `none` is a filter that matches no school.
 */
export type SchoolScope =
  | { all: true }
  | { all: false; areas: { regionIds: number[]; schoolIds: number[]; levels: SchoolLevel[] }[] }

function areaOf(assignment: StaffRoleAssignment) {
  const rule = ROLE_SCOPES[assignment.role]
  const regionIds = rule.area === 'none' ? [] : assignment.regionIds
  const schoolIds = rule.schools ? assignment.schoolIds : []
  const levels = rule.levels ? assignment.levels : []
  const unlimitedArea =
    rule.area === 'none' ||
    (rule.area === 'optional' && regionIds.length === 0 && schoolIds.length === 0)
  const emptyRequired = rule.area === 'required' && regionIds.length === 0 && schoolIds.length === 0
  return { regionIds, schoolIds, levels, unlimitedArea, emptyRequired }
}

export function schoolScopeOf(staff: StaffUser, ability: StaffAbility): SchoolScope {
  const areas: { regionIds: number[]; schoolIds: number[]; levels: SchoolLevel[] }[] = []
  for (const assignment of grantsFor(staff, ability)) {
    const area = areaOf(assignment)
    if (area.emptyRequired) continue
    if (area.unlimitedArea && area.levels.length === 0) return { all: true }
    areas.push(
      area.unlimitedArea
        ? { regionIds: [], schoolIds: [], levels: area.levels }
        : { regionIds: area.regionIds, schoolIds: area.schoolIds, levels: area.levels }
    )
  }
  return { all: false, areas }
}

/**
 * Limits a query on `schools` (under `alias`) to a school scope. A
 * region id matches a school's kabupaten/kota (`region_id`), its
 * kecamatan (`district_id`) or the province above its kabupaten.
 */
export function applySchoolScope<Query extends ChainableContract>(
  query: Query,
  scope: SchoolScope,
  alias = 'schools'
): Query {
  if (scope.all) return query
  if (scope.areas.length === 0) return query.whereRaw('false')
  return query.where((outer: ChainableContract) => {
    for (const area of scope.areas) {
      outer.orWhere((inner: ChainableContract) => {
        const hasArea = area.regionIds.length > 0 || area.schoolIds.length > 0
        if (hasArea) {
          inner.where((place: ChainableContract) => {
            if (area.schoolIds.length > 0) {
              place.orWhereRaw(`${alias}.id = ANY(?::bigint[])`, [area.schoolIds])
            }
            if (area.regionIds.length > 0) {
              place
                .orWhereRaw(`${alias}.region_id = ANY(?::bigint[])`, [area.regionIds])
                .orWhereRaw(`${alias}.district_id = ANY(?::bigint[])`, [area.regionIds])
                .orWhereRaw(
                  `${alias}.region_id IN (SELECT r.id FROM regions r WHERE r.parent_id = ANY(?::bigint[]))`,
                  [area.regionIds]
                )
            }
          })
        }
        if (area.levels.length > 0) {
          inner.whereRaw(`${alias}.level = ANY(?::text[])`, [area.levels])
        }
        if (!hasArea && area.levels.length === 0) inner.whereRaw('true')
      })
    }
  })
}

/**
 * Whether `ability` reaches the school with this id (one query on the
 * owner connection: schools and regions are read only to decide).
 */
export async function withinScope(staff: StaffUser, ability: StaffAbility, schoolId: number) {
  const scope = schoolScopeOf(staff, ability)
  if (scope.all) return true
  if (scope.areas.length === 0) return false
  const query = db.from('schools').where('schools.id', schoolId).select('schools.id')
  applySchoolScope(query, scope)
  return Boolean(await query.first())
}

/**
 * The part of a school scope that a teacher's home school can match
 * (D-502): region areas only, since a home school is not a SIGRAK
 * school yet and named school ids never match it. An area that names
 * only schools drops out; an unlimited area (with or without levels)
 * stays.
 */
export function homeSchoolScopeOf(scope: SchoolScope): SchoolScope {
  if (scope.all) return scope
  return {
    all: false,
    areas: scope.areas
      .filter((area) => area.regionIds.length > 0 || area.schoolIds.length === 0)
      .map((area) => ({ ...area, schoolIds: [] })),
  }
}

/**
 * Limits a query on `users` to the school users a scope reaches: an
 * active membership in a school inside it, or (D-502) a home school
 * from the beta application inside one of its regions. Run it on a
 * read-only staff transaction (memberships have row-level security).
 */
export function applyUserScope<Query extends ChainableContract>(
  query: Query,
  scope: SchoolScope,
  alias = 'users'
): Query {
  if (scope.all) return query
  const homeScope = homeSchoolScopeOf(scope)
  return query.where((outer: ChainableContract) => {
    outer.whereExists((members: ChainableContract) => {
      members
        .from('school_memberships as m')
        .join('schools', 'schools.id', 'm.school_id')
        .whereColumn('m.user_id', `${alias}.id`)
        .where('m.status', 'active')
      applySchoolScope(members, scope)
    })
    if (!homeScope.all && homeScope.areas.length > 0) {
      outer.orWhereExists((home: ChainableContract) => {
        home.from('teacher_home_schools as h').whereColumn('h.user_id', `${alias}.id`)
        applySchoolScope(home, homeScope, 'h')
      })
    }
  })
}

/**
 * Whether `ability` reaches a school user: unlimited scopes reach
 * everyone; an area reaches users with an active membership in a
 * school inside it, and (D-502) teachers whose home school from the
 * beta application lies inside it, so Penjualan of that region can
 * extend an individual teacher's free month or trial.
 */
export async function withinScopeForUser(staff: StaffUser, ability: StaffAbility, userId: number) {
  const scope = schoolScopeOf(staff, ability)
  if (scope.all) return true
  if (scope.areas.length === 0) return false
  // Memberships have row-level security: read them as read-only staff (R3-12).
  return staffReadTransaction(async (trx) => {
    const query = trx.from('users').where('users.id', userId).select('users.id')
    applyUserScope(query, scope)
    return Boolean(await query.first())
  })
}

/**
 * Whether `ability` reaches every active membership of a school user
 * (password resets, D-688): an area-scoped staff member may act on an
 * account only when none of its schools lies outside the area, so a
 * reset never reaches into a school they do not serve. Unlimited scopes
 * reach everyone; an account without an active membership passes (the
 * caller checks `withinScopeForUser` too).
 */
export async function withinScopeForAllMemberships(
  staff: StaffUser,
  ability: StaffAbility,
  userId: number
) {
  const scope = schoolScopeOf(staff, ability)
  if (scope.all) return true
  if (scope.areas.length === 0) return false
  // Memberships have row-level security: read them as read-only staff (R3-12).
  return staffReadTransaction(async (trx) => {
    const outside = await trx
      .from('school_memberships as m')
      .join('schools', 'schools.id', 'm.school_id')
      .where('m.user_id', userId)
      .where('m.status', 'active')
      .whereNot((inside: ChainableContract) => {
        applySchoolScope(inside, scope)
      })
      .select('m.id')
      .first()
    return !outside
  })
}

/** Whether `ability` covers a level (SD/MI) through a role that uses levels. */
export function coversLevel(staff: StaffUser, ability: StaffAbility, level: SchoolLevel) {
  return grantsFor(staff, ability).some((assignment) => {
    const levels = ROLE_SCOPES[assignment.role].levels ? assignment.levels : []
    return levels.length === 0 || levels.includes(level)
  })
}

/** Whether `ability` covers a field (bidang) through a role that uses fields. */
export function coversField(staff: StaffUser, ability: StaffAbility, field: ScopeField) {
  return grantsFor(staff, ability).some((assignment) => {
    const fields = ROLE_SCOPES[assignment.role].fields ? assignment.fields : []
    return fields.length === 0 || fields.includes(field)
  })
}

/**
 * The region ids `ability` is limited to, for targeting (Kabar, R2-05):
 * null when some granting role reaches every region.
 */
export function regionScopeOf(staff: StaffUser, ability: StaffAbility): number[] | null {
  const scope = schoolScopeOf(staff, ability)
  if (scope.all) return null
  if (scope.areas.some((area) => area.regionIds.length === 0 && area.schoolIds.length === 0)) {
    return null
  }
  return [...new Set(scope.areas.flatMap((area) => area.regionIds))]
}

/**
 * The one region rule of settings and switches (D-578): `ability` may
 * set a value or a switch target for this region when a grant of it
 * without a level limit has no area, or names this region or one above
 * it (a kabupaten grant reaches its kecamatan). Named schools never
 * reach a region. Regions are read only to decide.
 */
export async function regionWithinScope(
  staff: StaffUser,
  ability: StaffAbility,
  regionId: number
): Promise<boolean> {
  const named = new Set<number>()
  for (const assignment of grantsFor(staff, ability)) {
    const area = areaOf(assignment)
    if (area.emptyRequired || area.levels.length > 0) continue
    if (area.unlimitedArea) return true
    for (const id of area.regionIds) named.add(Number(id))
  }
  if (named.size === 0) return false
  if (named.has(regionId)) return true
  const row = (await db
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .where('r.id', regionId)
    .select('r.parent_id', 'p.parent_id as grandparent_id')
    .first()) as { parent_id: number | null; grandparent_id: number | null } | undefined
  if (!row) return false
  return [row.parent_id, row.grandparent_id].some((id) => id !== null && named.has(Number(id)))
}

/**
 * Where the console's context picker may go (D-565, admin-panel.md §5):
 * the union of the staff member's role areas, whatever the power.
 * `all` when some role has no area (Pemilik, or an unlimited admin), so
 * Nasional and every region and school are open; level and field limits
 * do not narrow a context, which is a place. Otherwise the named regions
 * (each with the regions below it) and the named schools, in the order
 * of the assignments (the first one is the staff member's home). A role
 * whose required area is empty adds nothing; a disabled account has
 * none.
 */
export type ContextScope = { all: true } | { all: false; regionIds: number[]; schoolIds: number[] }

export function contextScopeOf(staff: StaffUser): ContextScope {
  if (staff.disabledAt) return { all: false, regionIds: [], schoolIds: [] }
  const regionIds: number[] = []
  const schoolIds: number[] = []
  for (const assignment of assignmentsOf(staff)) {
    const area = areaOf(assignment)
    if (area.emptyRequired) continue
    if (area.unlimitedArea) return { all: true }
    for (const id of area.regionIds) if (!regionIds.includes(Number(id))) regionIds.push(Number(id))
    for (const id of area.schoolIds) if (!schoolIds.includes(Number(id))) schoolIds.push(Number(id))
  }
  return { all: false, regionIds, schoolIds }
}

/* ----------------------------------------------------------------------
 * Request helpers
 * -------------------------------------------------------------------- */

/** The signed-in staff member with roles loaded (guard "staff"). */
export async function currentStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = ctx.auth.use('staff').getUserOrFail()
  if (!(staff instanceof StaffUser)) throw new Error('Expected a staff user')
  return loadStaffAccess(staff)
}

/**
 * The signed-in staff member when they hold `ability` (and, with a
 * school id, when that ability's scope covers the school); a 403
 * otherwise. Every console page and action calls this first.
 */
export async function authorizeStaff(
  ctx: HttpContext,
  ability: StaffAbility,
  schoolId?: number
): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!staffCan(staff, ability)) throw new StaffForbiddenException()
  if (schoolId !== undefined && !(await withinScope(staff, ability, schoolId))) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** Like authorizeStaff, for an action on one school user. */
export async function authorizeStaffForUser(
  ctx: HttpContext,
  ability: StaffAbility,
  userId: number
): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!staffCan(staff, ability)) throw new StaffForbiddenException()
  if (!(await withinScopeForUser(staff, ability, userId))) throw new StaffForbiddenException()
  return staff
}
