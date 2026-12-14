import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { rolePowerInput, type RolePowerChangeInput } from '#configuration/role_powers'
import { draftChange } from '#controllers/staff/setting_changes_controller'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { ABILITY_GROUPS, STAFF_ABILITIES, isStaffAbility } from '../abilities.js'
import { authorizeStaff, rolesOf, schoolScopeOf } from '../access.js'
import { POWERS, defaultHas, roleHas } from '../powers.js'
import { ROLE_SCOPES, STAFF_ROLES, isStaffRole, type StaffRole } from '../roles.js'

/**
 * Konsol: Peran (D-314, D-578). The matrix of roles and abilities: the
 * code matrix of powers.ts with the stored `role_powers` cells over it.
 * Every staff member sees it (`access.view`); staff with
 * `access.manage` tick cells and send them through the change flow
 * (Ringkasan, then Pemilik's approval unless Pemilik sends it). The
 * Pemilik column is fixed, and a non-Pemilik never changes a role they
 * hold (§13.3 safeguards; the change flow checks both again).
 */

const PAGE_PATH = '/peran'

const updateValidator = vine.compile(
  vine.object({
    changes: vine
      .array(
        vine.object({
          role: vine.string().trim().maxLength(40),
          ability: vine.string().trim().maxLength(80),
          granted: vine.boolean(),
        })
      )
      .minLength(1)
      .maxLength(STAFF_ROLES.length * STAFF_ABILITIES.length),
  })
)

type OpenCell = { key: string; value: boolean; requestId: number }

/** Open role-power items: cell key → the proposed value, and the requests holding them. */
async function openCells() {
  const rows = (await staffReadTransaction((trx) =>
    trx
      .from('setting_change_items')
      .where({ subject_kind: 'role_power', is_open: true })
      .select('subject_key', 'new_value', 'change_request_id')
  )) as { subject_key: string; new_value: unknown; change_request_id: number }[]
  const cells = new Map<string, OpenCell>()
  for (const row of rows) {
    const value = typeof row.new_value === 'string' ? JSON.parse(row.new_value) : row.new_value
    cells.set(row.subject_key, {
      key: row.subject_key,
      value: value === true,
      requestId: row.change_request_id,
    })
  }
  return { cells, requests: new Set(rows.map((row) => row.change_request_id)).size }
}

function scoped(role: StaffRole) {
  const rule = ROLE_SCOPES[role]
  return rule.area !== 'none' || Boolean(rule.levels) || Boolean(rule.fields)
}

function granted(role: StaffRole, ability: (typeof STAFF_ABILITIES)[number]) {
  return role === 'owner' ? POWERS.owner.includes(ability) : roleHas(role, ability)
}

export default class AccessMatrixController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'access.view')
    const ownRoles = rolesOf(staff)
    const owner = ownRoles.includes('owner')
    // A non-Pemilik's access.manage must reach every school (D-578); an
    // area-limited grant sees the page read-only.
    const manage = owner || schoolScopeOf(staff, 'access.manage').all
    const open = await openCells()
    let differsFromDefault = 0
    for (const role of STAFF_ROLES) {
      if (role === 'owner') continue
      for (const ability of STAFF_ABILITIES) {
        if (roleHas(role, ability) !== defaultHas(role, ability)) differsFromDefault++
      }
    }
    return ctx.inertia.render('console/access_matrix', {
      roles: STAFF_ROLES.map((role) => {
        const lockReason =
          role === 'owner'
            ? ('owner' as const)
            : !owner && ownRoles.includes(role)
              ? ('own' as const)
              : null
        return {
          role,
          scoped: scoped(role),
          scope: ROLE_SCOPES[role],
          editable: manage && lockReason === null,
          lockReason,
        }
      }),
      groups: Object.entries(ABILITY_GROUPS).map(([group, abilities]) => ({
        group,
        abilities: abilities.map((ability) => ({
          ability,
          cells: Object.fromEntries(
            STAFF_ROLES.map((role) => {
              const pending = role === 'owner' ? undefined : open.cells.get(`${role}:${ability}`)
              return [
                role,
                {
                  granted: granted(role, ability),
                  default: defaultHas(role, ability),
                  pending: pending !== undefined,
                  ...(pending ? { pendingValue: pending.value } : {}),
                },
              ]
            })
          ),
        })),
      })),
      ownRoles,
      can: { manage, owner },
      pendingCount: open.requests,
      differsFromDefault,
    })
  }

  /**
   * The ticked cells as a draft for the Ringkasan. An unknown role or
   * ability, the Pemilik column, a role the sender holds and an
   * unticked `access.view` are refused there by the change flow.
   */
  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'access.manage')
    const { changes } = await ctx.request.validateUsing(updateValidator)
    const inputs: RolePowerChangeInput[] = changes.map((change) => {
      if (isStaffRole(change.role) && isStaffAbility(change.ability)) {
        return rolePowerInput(change.role, change.ability, change.granted)
      }
      // Kept as sent so the change flow names it `unknown_setting`.
      return {
        subject: 'role_power',
        key: `${change.role}:${change.ability}`,
        role: change.role as StaffRole,
        ability: change.ability as (typeof STAFF_ABILITIES)[number],
        granted: change.granted,
      }
    })
    return draftChange(ctx, staff, inputs, PAGE_PATH)
  }

  /**
   * "Kembalikan ke matriks awal": every cell that differs from the code
   * matrix goes back to it, as one draft for the Ringkasan. Cells with an
   * open usulan stay out; a non-Pemilik skips the roles they hold, and
   * hears how many cells were skipped.
   */
  async reset(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'access.manage')
    const ownRoles = rolesOf(staff)
    const owner = ownRoles.includes('owner')
    const open = await openCells()
    const inputs: RolePowerChangeInput[] = []
    let skipped = 0
    for (const role of STAFF_ROLES) {
      if (role === 'owner') continue
      for (const ability of STAFF_ABILITIES) {
        const initial = defaultHas(role, ability)
        if (roleHas(role, ability) === initial) continue
        if (open.cells.has(`${role}:${ability}`)) continue
        if (!owner && ownRoles.includes(role)) {
          skipped++
          continue
        }
        inputs.push(rolePowerInput(role, ability, initial))
      }
    }
    if (inputs.length === 0) {
      ctx.session.flash(
        'error',
        skipped > 0
          ? ctx.i18n.t('console.access_matrix.reset.only_own', { count: skipped })
          : ctx.i18n.t('console.access_matrix.reset.nothing')
      )
      return ctx.response.redirect().toPath(PAGE_PATH)
    }
    if (skipped > 0) {
      ctx.session.flash(
        'success',
        ctx.i18n.t('console.access_matrix.reset.skipped', { count: skipped })
      )
    }
    return draftChange(ctx, staff, inputs, PAGE_PATH)
  }
}
