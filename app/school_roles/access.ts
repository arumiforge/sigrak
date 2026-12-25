import type { HttpContext } from '@adonisjs/core/http'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import type { AddedRole } from '#models/school_membership'
import { features } from '#configuration/features/service'
import { featureRegistry } from '#configuration/features/registry'
import type { ActiveMembership } from '#tenancy/active_membership'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { ADDED_ROLES, roleSwitchKey, type SchoolRole } from './roles.js'
import { powerEntry, scopeOf, type Scope } from './powers.js'
import { cellKey, schoolCells, type SchoolCells } from './school_cells.js'

/**
 * School permission checks (RS-92 part b1; D-690; design §3.6):
 *
 * ```
 * schoolCan(ctx, power, target?) =
 *   the power's feature is on for the school and user
 *   ∧ some effective role's scope covers the target
 * ```
 *
 * Effective roles of a request: the active base role; when that is the
 * teacher role, also the user's active added roles in that school whose
 * availability switch is on, and Wali kelas when they hold a class of
 * the current school year there. Added roles join the teacher role only;
 * rights are never merged across base roles (owner) or schools (D-398).
 *
 * A cell is the school's stored scope, else the code default
 * (`scopeOf`); the stored ones come from a stamp-checked cache per
 * school (`school_cells.ts`), read once per request. Existing `requireRole` checks
 * stay for the locked operator and principal actions; new code uses
 * `requirePower` (`app/accounts/http.ts`).
 */

const ZONE = 'Asia/Jakarta'

/** What a check is about; leave it out for an action without pupil data. */
export interface PowerTarget {
  /** Counts only, no names. */
  aggregate?: boolean
  /** The class the pupil or list belongs to. */
  classId?: number
  /**
   * `YYYY-MM-DD`, the date the action reads or writes. Left out, `today`,
   * `own_class` and `all` refuse, unless the catalogue marks the power
   * `undated`.
   */
  date?: string
  /**
   * The school's backdating limit in days for `all` and `own_class`;
   * unknown limits allow today only.
   */
  backdatingDays?: number
  /**
   * True only when the caller has checked that this user is the one
   * responsible for the pupil (the Guru BK who handles the case, D-522);
   * left out, `handled_pupils` refuses.
   */
  responsible?: boolean
}

/** The roles and classes a request acts through, read once per request. */
export interface EffectiveRoles {
  roles: ReadonlySet<SchoolRole>
  /** The classes the user is Wali kelas of in the current school year. */
  homeroomClassIds: ReadonlySet<number>
  /** Added roles the user holds here whose switch is off ("Nonaktif"): no rights. */
  inactiveAddedRoles: readonly AddedRole[]
}

const memo = new WeakMap<object, Promise<EffectiveRoles>>()
const cellsMemo = new WeakMap<object, Promise<SchoolCells>>()

function today() {
  return DateTime.now().setZone(ZONE).toISODate()!
}

/**
 * The effective roles of a membership, read in `client` (an open tenant
 * transaction of that school) or in a new one.
 */
export async function effectiveRoles(
  membership: Pick<ActiveMembership, 'schoolId' | 'userId' | 'role'>,
  client?: QueryClientContract
): Promise<EffectiveRoles> {
  const roles = new Set<SchoolRole>([membership.role])
  if (membership.role !== 'teacher') {
    return { roles, homeroomClassIds: new Set(), inactiveAddedRoles: [] }
  }
  const read = async (trx: QueryClientContract) => {
    const added = (await trx
      .from('school_memberships')
      .where('school_id', membership.schoolId)
      .where('user_id', membership.userId)
      .where('status', 'active')
      .whereIn('role', [...ADDED_ROLES])
      .select('role')) as { role: AddedRole }[]
    const date = today()
    const homeroom = (await trx
      .from('classes as c')
      .join('academic_years as y', 'y.id', 'c.academic_year_id')
      .where('c.school_id', membership.schoolId)
      .where('c.homeroom_teacher_id', membership.userId)
      .where('y.starts_on', '<=', date)
      .where('y.ends_on', '>=', date)
      .select('c.id')) as { id: number | string }[]
    const inactive: AddedRole[] = []
    for (const { role } of added) {
      const on = await features.enabled(roleSwitchKey(role), {
        schoolId: membership.schoolId,
        userId: membership.userId,
      })
      if (on) roles.add(role)
      else inactive.push(role)
    }
    if (homeroom.length > 0) roles.add('wali_kelas')
    return {
      roles,
      homeroomClassIds: new Set(homeroom.map((row) => Number(row.id))),
      inactiveAddedRoles: inactive,
    }
  }
  if (client) return read(client)
  return tenantTransaction(read, { schoolId: membership.schoolId, userId: membership.userId })
}

/** The request's effective roles, read once per request; none without a membership. */
export function effectiveRolesOf(ctx: HttpContext): Promise<EffectiveRoles> {
  const membership = ctx.membership
  if (!membership) {
    return Promise.resolve({
      roles: new Set(),
      homeroomClassIds: new Set(),
      inactiveAddedRoles: [],
    })
  }
  let found = memo.get(ctx)
  if (!found) {
    found = effectiveRoles(membership)
    memo.set(ctx, found)
  }
  return found
}

/** The active school's stored matrix cells, checked against their stamp once per request. */
function schoolCellsOf(ctx: HttpContext, membership: ActiveMembership): Promise<SchoolCells> {
  let found = cellsMemo.get(ctx)
  if (!found) {
    found = schoolCells.of(membership.schoolId, membership.userId)
    cellsMemo.set(ctx, found)
  }
  return found
}

function daysBetween(from: string, to: string) {
  return Math.round(
    DateTime.fromISO(to, { zone: ZONE }).diff(DateTime.fromISO(from, { zone: ZONE }), 'days').days
  )
}

/** Whether `date` is not after today and within `limit` days back (unknown limit: today only). */
function withinLimit(date: string, limit: number | undefined, now: string) {
  if (date > now) return false
  return daysBetween(date, now) <= (limit ?? 0)
}

/**
 * Whether one cell's scope covers the target (design §3.6). The scopes
 * with a date limit (`today`, `own_class`, `all`) refuse a target
 * without a date; `undated` comes from the power's catalogue entry and
 * lifts only that, never the class or a date that is given.
 */
export function covers(
  scope: Scope,
  target: PowerTarget | undefined,
  homeroomClassIds: ReadonlySet<number>,
  now = today(),
  undated = false
): boolean {
  const t = target ?? {}
  const limited = (allows: (date: string) => boolean) =>
    t.date === undefined ? undated : allows(t.date)
  switch (scope) {
    case 'none':
      return false
    case 'yes':
      return true
    case 'numbers':
      return t.aggregate === true
    case 'today':
      return limited((date) => date === now)
    case 'own_class':
      return (
        t.classId !== undefined &&
        homeroomClassIds.has(t.classId) &&
        limited((date) => withinLimit(date, t.backdatingDays, now))
      )
    case 'handled_pupils':
      return t.responsible === true && (t.date === undefined || t.date <= now)
    case 'all':
      return limited((date) => withinLimit(date, t.backdatingDays, now))
    case 'all_any_date':
      return t.date === undefined || t.date <= now
  }
}

/**
 * Whether the request may use `power` on `target`. A power whose feature
 * is not a registered switch yet is not shipped and is refused.
 */
export async function schoolCan(ctx: HttpContext, power: string, target?: PowerTarget) {
  const entry = powerEntry(power)
  const membership = ctx.membership
  if (!membership) return false
  if (entry.feature !== null) {
    if (!featureRegistry.has(entry.feature)) return false
    if (!(await features.enabled(entry.feature, features.of(ctx)))) return false
  }
  const { roles, homeroomClassIds } = await effectiveRolesOf(ctx)
  const cells = await schoolCellsOf(ctx, membership)
  const now = today()
  for (const role of roles) {
    const scope = scopeOf(entry, role, cells.get(cellKey(role, power)))
    if (covers(scope, target, homeroomClassIds, now, entry.undated)) return true
  }
  return false
}
