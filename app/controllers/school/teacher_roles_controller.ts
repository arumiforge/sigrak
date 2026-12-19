import type { HttpContext } from '@adonisjs/core/http'
import type { AddedRole } from '#models/school_membership'
import { requireRole, schoolUser } from '#accounts/http'
import { logSystemActivity } from '#accounts/activity_log'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import {
  giveRole,
  removeRole,
  RoleNotHeldError,
  RoleUnavailableError,
  SelfRoleChangeError,
  type GrantResult,
} from '../../school_roles/grants.js'
import { roleOfSlug } from '../../school_roles/roles.js'
import { giveRoleValidator } from '#validators/school_roles'

const BACK = '/guru'

/**
 * Guru: the operator gives and removes Guru piket, Wakil kepala and
 * Guru BK (RS-92 part b1; D-682, D-691; `app/school_roles/grants.ts`).
 * Operator only, never on their own account; the role's switch must be
 * on to give it. Each change is a school-visible event for the
 * principal's "Perubahan peran" and a staff audit row. Per-account
 * limited (`accountChangesThrottle`).
 */
export default class TeacherRolesController {
  /** `POST /guru/:membership/peran` (body `role`). */
  async give(ctx: HttpContext) {
    const { role } = await ctx.request.validateUsing(giveRoleValidator)
    return change(ctx, role, 'grant')
  }

  /** `POST /guru/:membership/peran/:peran/cabut`. */
  async remove(ctx: HttpContext) {
    const role = roleOfSlug(String(ctx.params.peran))
    if (!role) return ctx.response.notFound()
    return change(ctx, role, 'remove')
  }
}

async function change(ctx: HttpContext, role: AddedRole, action: 'grant' | 'remove') {
  const membership = requireRole(ctx, 'operator')
  const operator = schoolUser(ctx)
  const roleName = ctx.i18n.t(`school_roles.roles.${role}`)

  let result: GrantResult
  try {
    result = await tenantTransaction(async (trx) => {
      const input = {
        schoolId: membership.schoolId,
        teacherMembership: String(ctx.params.membership),
        role,
        actor: { kind: 'operator' as const, userId: operator.id },
      }
      const done = action === 'grant' ? await giveRole(trx, input) : await removeRole(trx, input)
      if (done.changed) {
        await logSystemActivity(
          `school_role.${action}`,
          'user',
          done.userId,
          { school_id: membership.schoolId, by_user_id: operator.id, role },
          trx
        )
      }
      return done
    })
  } catch (error) {
    const key =
      error instanceof SelfRoleChangeError
        ? 'school_roles.errors.self'
        : error instanceof RoleUnavailableError
          ? 'school_roles.errors.unavailable'
          : error instanceof RoleNotHeldError
            ? 'school_roles.errors.not_held'
            : null
    if (!key) throw error
    ctx.session.flash('error', ctx.i18n.t(key, { role: roleName }))
    return ctx.response.redirect().toPath(BACK)
  }

  const flash =
    action === 'remove'
      ? 'school_roles.flash.removed'
      : result.changed
        ? 'school_roles.flash.granted'
        : 'school_roles.flash.already'
  ctx.session.flash('success', ctx.i18n.t(flash, { role: roleName, name: result.name }))
  return ctx.response.redirect().toPath(BACK)
}
