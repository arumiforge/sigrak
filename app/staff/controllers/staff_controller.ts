import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import StaffUser from '#models/staff_user'
import type StaffRoleAssignment from '#models/staff_role_assignment'
import { backWithFieldError } from '#accounts/http'
import { draftChange } from '#controllers/staff/setting_changes_controller'
import {
  staffScopeInput,
  staffScopeKey,
  staffScopeNamer,
  staffScopeVersionsOf,
} from '#configuration/staff_scopes'
import { escapeLike } from '#configuration/history'
import { historyKindsFor, parseCompare, resourceHistory } from '#configuration/resource_history'
import { mayViewActivity, openTab, resourceActivity, type TabKey } from '#staff/activity/tabs'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import {
  authorizeStaff,
  currentStaff,
  hasRole,
  schoolScopeOf,
  staffCan,
  StaffForbiddenException,
} from '../access.js'
import {
  requiresTwoFactor,
  twoFactorEnabled,
  twoFactorRequired,
  twoFactorRoles,
} from '../two_factor.js'
import {
  createStaff,
  grantRole,
  resendPasswordLink,
  revokeRole,
  setDisabled,
  scopeFieldOptions,
  scopeLevelOptions,
  StaffChangeRefusedException,
  type ScopeInput,
} from '../staff_accounts.js'
import { HIGH_ROLES, ROLE_SCOPES, STAFF_ROLES, isStaffRole, type StaffRole } from '../roles.js'
import {
  createStaffValidator,
  grantRoleValidator,
  scopeChangeValidator,
  scopeSearchValidator,
} from '../validators.js'

/** Why the actor may not propose the scope of an assignment (D-580), as the page shows it. */
type ScopeLock = 'self' | 'owner' | 'high' | 'area' | null

type RegionRow = { id: number; name: string; level: string; regency_kind: string | null }

/** A region as the scope picker shows it: its kind word, name and parent. */
async function regionsById(ids: number[]) {
  if (ids.length === 0) return new Map<number, ReturnType<typeof regionView>>()
  const rows = await db
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .whereIn('r.id', ids)
    .select('r.id', 'r.name', 'r.level', 'r.regency_kind', 'p.name as parent_name')
  return new Map(
    rows.map((row: RegionRow & { parent_name: string | null }) => [Number(row.id), regionView(row)])
  )
}

function regionView(row: RegionRow & { parent_name: string | null }) {
  const kind = row.level === 'regency' ? (row.regency_kind ?? 'kabupaten') : row.level
  return { id: Number(row.id), name: row.name, kind, parentName: row.parent_name }
}

async function schoolsById(ids: number[]) {
  if (ids.length === 0) return new Map<number, { id: number; name: string; npsn: string | null }>()
  const rows = await db.from('schools').whereIn('id', ids).select('id', 'name', 'npsn')
  return new Map(
    rows.map((row: { id: number; name: string; npsn: string | null }) => [
      Number(row.id),
      { id: Number(row.id), name: row.name, npsn: row.npsn },
    ])
  )
}

/** The form field a refused staff change belongs to. */
function refusedField(error: StaffChangeRefusedException) {
  if (error.reason === 'email_taken') return 'email'
  if (error.reason === 'scope_levels') return 'levels'
  if (error.reason === 'scope_fields') return 'fields'
  if (error.reason === 'scope_regions') return 'region_ids'
  if (error.reason === 'scope_schools') return 'school_ids'
  return 'role'
}

/** Refusals that belong to a scope field of the grant form. */
const SCOPE_REFUSALS = new Set<StaffChangeRefusedException['reason']>([
  'scope_levels',
  'scope_fields',
  'scope_regions',
  'scope_schools',
])

const scopeInput = (input: {
  region_ids?: number[]
  school_ids?: number[]
  levels?: string[]
  fields?: string[]
}): ScopeInput => ({
  regionIds: input.region_ids,
  schoolIds: input.school_ids,
  levels: input.levels,
  fields: input.fields,
})

const roleOrder = (role: StaffRole) => STAFF_ROLES.indexOf(role)
const sortAssignments = (assignments: StaffRoleAssignment[]) =>
  [...assignments].sort((a, b) => roleOrder(a.role) - roleOrder(b.role))

/**
 * Konsol: Staf (R2-01). The list and a page per staff member with their
 * roles and scopes (D-338, D-339). Abilities: `staff.view` to look,
 * `staff.manage` to change, `staff.manage_high` for owner and admin
 * (app/staff/staff_accounts.ts holds the guards and the log).
 */
export default class StaffController {
  async index(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.view')
    const staff = await StaffUser.query().preload('roleAssignments').orderBy('name', 'asc')
    const twoFactorRoleList = await twoFactorRoles()

    return ctx.inertia.render('console/staff', {
      staff: staff.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        disabled: member.disabledAt !== null,
        roles: sortAssignments(member.roleAssignments).map((assignment) => assignment.role),
        self: member.id === actor.id,
        // 2FA column (R2-09): on, or off and required (Pemilik, `security.two_factor_roles`).
        twoFactor: {
          enabled: twoFactorEnabled(member),
          required: requiresTwoFactor(member, twoFactorRoleList),
        },
      })),
      grantable: this.#grantable(actor),
      roleScopes: ROLE_SCOPES,
      // The fields and levels a scope may name (`staff.scope_fields`, `staff.scope_levels`, D-580).
      fields: await scopeFieldOptions(),
      // An empty level list means every level (D-619).
      levelOptions: await scopeLevelOptions(),
      can: { manage: staffCan(actor, 'staff.manage') },
    })
  }

  async show(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.view')
    const member = await StaffUser.query()
      .where('id', Number(ctx.params.staff))
      .preload('roleAssignments')
      .firstOrFail()
    const assignments = sortAssignments(member.roleAssignments)
    const regions = await regionsById([...new Set(assignments.flatMap((a) => a.regionIds))])
    const schools = await schoolsById([...new Set(assignments.flatMap((a) => a.schoolIds))])

    const self = member.id === actor.id
    const high = HIGH_ROLES.some((role) => hasRole(member, role))
    const manageHigh = staffCan(actor, 'staff.manage_high')
    const editable = staffCan(actor, 'staff.manage') && !self && (manageHigh || !high)
    // Scopes go through the change flow (D-580): Pemilik, or `access.manage` reaching every school.
    const owner = hasRole(actor, 'owner')
    const mayProposeScopes = owner || staffCan(actor, 'access.manage')
    const scopeLock: ScopeLock = self
      ? 'self'
      : hasRole(member, 'owner') && !owner
        ? 'owner'
        : high && !manageHigh
          ? 'high'
          : !owner && !schoolScopeOf(actor, 'access.manage').all
            ? 'area'
            : null
    // Tabs (RS-77 part c, D-591): Ringkasan, Aktivitas, Riwayat versi (its scope versions).
    const ref = { kind: 'staff', id: member.id } as const
    const tabs: TabKey[] = ['ringkasan']
    if (mayViewActivity(actor)) tabs.push('aktivitas')
    if ((await historyKindsFor(actor, ref)).length > 0) tabs.push('riwayat-versi')
    const tab = openTab(ctx, tabs)
    const header = {
      tab,
      tabs,
      member: {
        id: member.id,
        name: member.name,
        email: member.email,
        disabled: member.disabledAt !== null,
        createdAt: member.createdAt.toISO()!,
      },
      can: { edit: editable, self, scope: mayProposeScopes },
    }
    if (tab === 'aktivitas') {
      return ctx.inertia.render('console/staff_member', {
        ...header,
        activity: await resourceActivity(ctx, actor, { kind: 'staff', id: member.id }),
      })
    }
    if (tab === 'riwayat-versi') {
      return ctx.inertia.render('console/staff_member', {
        ...header,
        versions: await resourceHistory(
          actor,
          ref,
          (key, values) => ctx.i18n.t(key, values),
          parseCompare(ctx.request.qs().banding)
        ),
      })
    }

    const scopeState = await this.#scopeState(member.id, assignments)

    const recent = await db
      .from('staff_activity_logs as l')
      .leftJoin('staff_users as s', 's.id', 'l.staff_user_id')
      .where('l.subject_type', 'staff')
      .where('l.subject_id', String(member.id))
      .orderBy('l.created_at', 'desc')
      .orderBy('l.id', 'desc')
      .limit(10)
      .select('l.id', 'l.action', 'l.changes', 'l.created_at', 's.name as staff_name')

    return ctx.inertia.render('console/staff_member', {
      ...header,
      // 2FA (R2-02): its state and whether the viewer may reset it.
      twoFactor: {
        enabled: twoFactorEnabled(member),
        required: await twoFactorRequired(member),
        canReset:
          staffCan(actor, 'staff.reset_2fa') &&
          !self &&
          member.twoFactorSecret !== null &&
          (manageHigh || !high),
      },
      assignments: assignments.map((assignment) => ({
        role: assignment.role,
        regions: assignment.regionIds.map((id) => regions.get(id)).filter((r) => r !== undefined),
        schools: assignment.schoolIds.map((id) => schools.get(id)).filter((s) => s !== undefined),
        levels: assignment.levels,
        fields: assignment.fields,
        // "Ubah cakupan" (D-580): open when the actor may propose this scope now.
        editable: mayProposeScopes && scopeLock === null,
        lockReason: mayProposeScopes ? scopeLock : null,
        // The open usulan on this scope (one at a time), with names; null when none waits.
        pending: scopeState.pending.get(assignment.role) ?? null,
        scopeVersion: scopeState.versions.get(assignment.role) ?? 0,
      })),
      recent: recent.map(
        (row: {
          id: number
          action: string
          changes: Record<string, unknown>
          created_at: Date
          staff_name: string | null
        }) => ({
          id: Number(row.id),
          action: row.action,
          role: typeof row.changes?.role === 'string' ? row.changes.role : null,
          at: new Date(row.created_at).toISOString(),
          by: row.staff_name,
        })
      ),
      grantable: editable ? this.#grantable(actor).filter((role) => !hasRole(member, role)) : [],
      roleScopes: ROLE_SCOPES,
      // The fields and levels a scope may name (`staff.scope_fields`, `staff.scope_levels`, D-580).
      fields: await scopeFieldOptions(),
      // An empty level list means every level (D-619).
      levelOptions: await scopeLevelOptions(),
    })
  }

  async store(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    const input = await ctx.request.validateUsing(createStaffValidator)
    try {
      const created = await createStaff(actor, {
        name: input.name,
        email: input.email,
        role: input.role,
        scope: scopeInput(input),
      })
      ctx.session.flash('success', ctx.i18n.t('staff.toasts.created', { email: created.email }))
      return ctx.response.redirect().toPath(`/staf/${created.id}`)
    } catch (error) {
      if (error instanceof StaffChangeRefusedException) {
        return backWithFieldError(
          ctx,
          '/staf',
          refusedField(error),
          ctx.i18n.t(`staff.errors.${error.reason}`)
        )
      }
      throw error
    }
  }

  async grant(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    const input = await ctx.request.validateUsing(grantRoleValidator)
    return this.#change(ctx, async (id) => {
      await grantRole(actor, id, input.role, scopeInput(input))
      return ctx.i18n.t('staff.toasts.granted', {
        role: ctx.i18n.t(`staff.roles.${input.role}`),
      })
    })
  }

  /**
   * "Ubah cakupan" drafts a change (D-580) and opens the Ringkasan:
   * Pemilik applies it with a fresh code, anyone else's waits for
   * Pemilik. The change flow checks the right and the guards; a refusal
   * comes back to this page.
   */
  async scope(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'access.manage')
    const role = this.#role(ctx)
    const member = await StaffUser.findOrFail(Number(ctx.params.staff))
    const input = await ctx.request.validateUsing(scopeChangeValidator)
    const change = staffScopeInput(member.id, role, scopeInput(input))
    return draftChange(
      ctx,
      actor,
      [input.base_version === undefined ? change : { ...change, baseVersion: input.base_version }],
      `/staf/${member.id}`
    )
  }

  async revoke(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    const role = this.#role(ctx)
    return this.#change(ctx, async (id) => {
      await revokeRole(actor, id, role)
      return ctx.i18n.t('staff.toasts.revoked', { role: ctx.i18n.t(`staff.roles.${role}`) })
    })
  }

  async disable(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    return this.#change(ctx, async (id) => {
      await setDisabled(actor, id, true)
      return ctx.i18n.t('staff.toasts.disabled')
    })
  }

  async enable(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    return this.#change(ctx, async (id) => {
      await setDisabled(actor, id, false)
      return ctx.i18n.t('staff.toasts.enabled')
    })
  }

  async resendLink(ctx: HttpContext) {
    const actor = await authorizeStaff(ctx, 'staff.manage')
    return this.#change(ctx, async (id) => {
      const target = await StaffUser.findOrFail(id)
      await resendPasswordLink(actor, target)
      return ctx.i18n.t('staff.toasts.link_sent', { email: target.email })
    })
  }

  /**
   * Regions (any level) and schools for the scope picker, as JSON.
   * Reference data and school names only; ability `staff.manage` or
   * `access.manage`.
   */
  async scopeOptions(ctx: HttpContext) {
    // Granting a role (`staff.manage`) and editing a scope (`access.manage`) both pick places (D-578).
    const actor = await currentStaff(ctx)
    if (!staffCan(actor, 'staff.manage') && !staffCan(actor, 'access.manage')) {
      throw new StaffForbiddenException()
    }
    const { wilayah, sekolah } = await ctx.request.validateUsing(scopeSearchValidator, {
      data: ctx.request.qs(),
    })
    const regions = wilayah
      ? await db
          .from('regions as r')
          .leftJoin('regions as p', 'p.id', 'r.parent_id')
          .where('r.status', 'active')
          // Staff scopes stop at the kecamatan (D-492).
          .whereIn('r.level', ['province', 'regency', 'district'])
          .whereILike('r.name', `%${escapeLike(wilayah)}%`)
          .orderByRaw(`array_position(ARRAY['province', 'regency', 'district'], r.level::text)`)
          .orderBy('r.name', 'asc')
          .limit(20)
          .select('r.id', 'r.name', 'r.level', 'r.regency_kind', 'p.name as parent_name')
      : []
    const schools = sekolah
      ? await db
          .from('schools')
          .where((where) =>
            where.whereILike('name', `%${escapeLike(sekolah)}%`).orWhere('npsn', sekolah)
          )
          .orderBy('name', 'asc')
          .limit(20)
          .select('id', 'name', 'npsn')
      : []
    return ctx.response.json({
      regions: regions.map(regionView),
      schools: schools.map((row: { id: number; name: string; npsn: string | null }) => ({
        id: Number(row.id),
        name: row.name,
        npsn: row.npsn,
      })),
    })
  }

  /**
   * The open scope usulan per role of one staff member (its scope with
   * names) and each assignment's scope version, read as staff (the
   * change items are staff-only).
   */
  async #scopeState(staffId: number, assignments: StaffRoleAssignment[]) {
    return staffReadTransaction(async (client) => {
      const keys = assignments.map((assignment) => staffScopeKey(staffId, assignment.role))
      const open = (await client
        .from('setting_change_items')
        .where({ subject_kind: 'staff_scope', is_open: true })
        .whereIn('subject_key', keys)
        .select('subject_key', 'new_value')) as { subject_key: string; new_value: unknown }[]
      const name = await staffScopeNamer(
        client,
        open.map((row) => ({ key: row.subject_key, scope: row.new_value }))
      )
      const versions = await staffScopeVersionsOf(
        client,
        assignments.map((assignment) => ({ staffId, role: assignment.role }))
      )
      const pending = new Map<StaffRole, { scope: NonNullable<ReturnType<typeof name>>['scope'] }>()
      for (const row of open) {
        const view = name({ key: row.subject_key, scope: row.new_value })
        if (view) pending.set(view.role, { scope: view.scope })
      }
      return {
        pending,
        versions: new Map(
          assignments.map((assignment) => [
            assignment.role,
            versions.get(staffScopeKey(staffId, assignment.role))?.version ?? 0,
          ])
        ),
      }
    })
  }

  /** Roles the actor may hand out: every role, high ones only with `staff.manage_high`. */
  #grantable(actor: StaffUser): StaffRole[] {
    if (!staffCan(actor, 'staff.manage')) return []
    const manageHigh = staffCan(actor, 'staff.manage_high')
    return STAFF_ROLES.filter((role) => manageHigh || !HIGH_ROLES.includes(role))
  }

  #role(ctx: HttpContext): StaffRole {
    const role = String(ctx.params.role)
    if (!isStaffRole(role)) ctx.response.abort('Unknown role', 404)
    return role as StaffRole
  }

  /** Runs a change on the staff member in the URL and returns to their page. */
  async #change(ctx: HttpContext, work: (id: number) => Promise<string>) {
    const id = Number(ctx.params.staff)
    const back = `/staf/${id}`
    try {
      ctx.session.flash('success', await work(id))
    } catch (error) {
      if (!(error instanceof StaffChangeRefusedException)) throw error
      const message = ctx.i18n.t(`staff.errors.${error.reason}`)
      // A region, school, level or field refused is the scope field's error (grant); the others a flash.
      if (SCOPE_REFUSALS.has(error.reason)) {
        return backWithFieldError(ctx, back, refusedField(error), message)
      }
      ctx.session.flash('error', message)
    }
    return ctx.response.redirect().toPath(back)
  }
}
