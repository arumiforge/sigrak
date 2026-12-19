import type { HttpContext } from '@adonisjs/core/http'
import { RoleRequiredException } from '#accounts/http'
import { features } from '#configuration/features/service'
import { featureRegistry } from '#configuration/features/registry'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { roleAvailabilityFor } from '../../school_roles/grants.js'
import { defaultScopeOf, isEditableCell, MATRIX_ROLES, POWERS } from '../../school_roles/powers.js'
import { ADDED_ROLES, isAddedRole } from '../../school_roles/roles.js'

/**
 * Sekolah: Peran sekolah (RS-92 part b1; D-690; design §3): the school
 * power matrix, read only in b1. Rows are the code catalogue with the
 * §11.1 defaults; the principal and operator columns and the locked rows
 * are fixed in code; a power whose feature is not shipped or is off
 * shows "Belum tersedia"; an added role whose switch is off shows
 * "Nonaktif". b2 makes the editable cells changeable through the change
 * flow (operator proposes, principal approves). Operator and principal.
 */
export default class SchoolRolesController {
  async index(ctx: HttpContext) {
    const membership = ctx.membership
    if (!membership || !['principal', 'operator'].includes(membership.role)) {
      throw new RoleRequiredException()
    }
    const context = features.of(ctx)
    const { availability, featureOn } = await tenantTransaction(async () => {
      const keys = [...new Set(POWERS.flatMap((power) => (power.feature ? [power.feature] : [])))]
      const on = new Map<string, boolean>()
      for (const key of keys) {
        on.set(key, featureRegistry.has(key) && (await features.enabled(key, context)))
      }
      return { availability: await roleAvailabilityFor(membership.schoolId), featureOn: on }
    })

    const props = {
      roles: MATRIX_ROLES.map((role) => ({
        role,
        kind: isAddedRole(role)
          ? ('added' as const)
          : role === 'wali_kelas'
            ? ('derived' as const)
            : ('base' as const),
        locked: role === 'principal' || role === 'operator',
        // Added roles only: false is "Nonaktif" (the switch is off for this school).
        available: isAddedRole(role) ? availability[role] : true,
      })),
      addedRoles: ADDED_ROLES.map((role) => ({ role, available: availability[role] })),
      powers: POWERS.map((power) => ({
        key: power.key,
        group: power.group,
        scopes: power.scopes,
        locked: Boolean(power.locked),
        // False: "Belum tersedia" (the feature is not shipped yet or is off here).
        available: power.feature === null || Boolean(featureOn.get(power.feature)),
        cells: MATRIX_ROLES.map((role) => ({
          role,
          scope: defaultScopeOf(power, role),
          editable: isEditableCell(power, role),
        })),
      })),
    }
    // The page comes with b1's frontend part (`inertia/pages/school/school_roles.tsx`); the
    // generated page list types it then, and this cast goes.
    return ctx.inertia.render('school/school_roles' as never, props as never)
  }
}
