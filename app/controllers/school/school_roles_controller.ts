import type { HttpContext } from '@adonisjs/core/http'
import { ChangeRefusedException, summarize } from '#configuration/changes'
import { features } from '#configuration/features/service'
import { featureRegistry } from '#configuration/features/registry'
import {
  addedRolesHeldBy,
  schoolCellRef,
  schoolRolePowerInput,
  schoolRolePowerVersionsOf,
  waitingSchoolCells,
} from '#configuration/school_role_powers'
import {
  memberOf,
  proposerOf,
  putSchoolDraft,
  ROLES_PATH,
  schoolRefusalMessage,
  SUMMARY_PATH,
} from '#controllers/school/school_settings_controller'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { matrixChangesValidator } from '#validators/school_roles'
import { roleAvailabilityFor } from '../../school_roles/grants.js'
import {
  allowsScope,
  defaultScopeOf,
  isEditableCell,
  isEditableRole,
  MATRIX_ROLES,
  POWERS,
  type Scope,
} from '../../school_roles/powers.js'
import { isAddedRole } from '../../school_roles/roles.js'
import { cellKey } from '../../school_roles/school_cells.js'

/**
 * Sekolah: Peran sekolah (RS-92 part b; D-690; design §3): the school
 * power matrix. Rows are the code catalogue; a cell shows the school's
 * own scope, else the code default. The principal and operator columns
 * and the locked rows are fixed in code; a power whose feature is not
 * shipped or is off shows "Belum tersedia"; an added role whose switch
 * is off shows "Nonaktif". Operator and principal.
 *
 * A change goes through the change flow (app/configuration/changes.ts):
 * the page posts its picked cells, they become the member's draft and
 * the Ringkasan opens. The operator's wait for the principal; the
 * principal's apply after the Ringkasan. The operator never changes the
 * column of an added role they hold here.
 */
export default class SchoolRolesController {
  async index(ctx: HttpContext) {
    const member = memberOf(ctx)
    const context = features.of(ctx)
    const { availability, featureOn, versions, waiting, held } = await tenantTransaction(
      async (trx) => {
        const keys = [...new Set(POWERS.flatMap((power) => (power.feature ? [power.feature] : [])))]
        const on = new Map<string, boolean>()
        for (const key of keys) {
          on.set(key, featureRegistry.has(key) && (await features.enabled(key, context)))
        }
        const cells = POWERS.flatMap((power) =>
          MATRIX_ROLES.filter((role) => isEditableCell(power, role)).map((role) => ({
            schoolId: member.schoolId,
            key: cellKey(role, power.key),
          }))
        )
        return {
          availability: await roleAvailabilityFor(member.schoolId),
          featureOn: on,
          versions: await schoolRolePowerVersionsOf(trx, cells),
          waiting: await waitingSchoolCells(trx, member.schoolId),
          held:
            member.role === 'operator'
              ? await addedRolesHeldBy(trx, member.schoolId, member.userId)
              : new Set<string>(),
        }
      },
      { schoolId: member.schoolId, userId: member.userId }
    )

    const blockedOf = (role: string) =>
      !isEditableRole(role) ? ('locked' as const) : held.has(role) ? ('own_role' as const) : null

    return ctx.inertia.render('school/school_roles', {
      roles: MATRIX_ROLES.map((role) => ({
        role,
        kind: isAddedRole(role)
          ? ('added' as const)
          : role === 'wali_kelas'
            ? ('derived' as const)
            : ('base' as const),
        locked: !isEditableRole(role),
        // Added roles only: false is "Nonaktif" (the switch is off for this school).
        available: isAddedRole(role) ? availability[role] : true,
        canChange: blockedOf(role) === null,
        blocked: blockedOf(role),
      })),
      powers: POWERS.map((power) => ({
        key: power.key,
        group: power.group,
        scopes: [...power.scopes],
        locked: Boolean(power.locked),
        // False: "Belum tersedia" (the feature is not shipped yet or is off here).
        available: power.feature === null || Boolean(featureOn.get(power.feature)),
        cells: MATRIX_ROLES.map((role) => {
          const key = cellKey(role, power.key)
          const standard = defaultScopeOf(power, role)
          const editable = isEditableCell(power, role)
          const cell = editable
            ? versions.get(schoolCellRef({ schoolId: member.schoolId, key }))
            : undefined
          const open = editable ? waiting.get(key) : undefined
          return {
            role,
            scope: cell?.scope ?? standard,
            default: standard,
            changed: cell !== undefined && cell.scope !== null,
            editable,
            // Rises over a reset too, so an outdated page is always refused.
            version: cell?.version ?? null,
            waiting: open
              ? {
                  scope: allowsScope(power, open.scope) ? (open.scope as Scope) : null,
                  scheduledFor: open.scheduledFor,
                }
              : null,
          }
        }),
      })),
      can: {
        change: true,
        route: member.role === 'principal' ? ('at_once' as const) : ('approval' as const),
      },
    })
  }

  /** "Tinjau perubahan": checks the picked cells, keeps them as the draft and opens the Ringkasan. */
  async draft(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { changes } = await ctx.request.validateUsing(matrixChangesValidator)
    const inputs = changes.map(({ role, power, scope, version }) =>
      schoolRolePowerInput(member.schoolId, role, power, scope, version ?? 0)
    )
    const back = (message: string) => {
      ctx.session.flash('error', message)
      return ctx.response.redirect().toPath(ROLES_PATH)
    }
    // An outdated page first: its cell may since hold the very scope it asks for.
    const versions = await tenantTransaction(
      (trx) =>
        schoolRolePowerVersionsOf(
          trx,
          inputs.map(({ key }) => ({ schoolId: member.schoolId, key }))
        ),
      { schoolId: member.schoolId, userId: member.userId }
    )
    const outdated = inputs.find(
      ({ key, baseVersion }) =>
        versions.get(schoolCellRef({ schoolId: member.schoolId, key }))?.version !== baseVersion
    )
    if (outdated) {
      return back(
        refusalMessage(ctx, new ChangeRefusedException('changed_meanwhile', outdated.key))
      )
    }
    try {
      const summary = await summarize(proposerOf(member), inputs)
      putSchoolDraft(ctx, member, inputs, summary)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      return back(schoolRefusalMessage(ctx, error, inputs))
    }
    return ctx.response.redirect().toPath(SUMMARY_PATH)
  }
}
