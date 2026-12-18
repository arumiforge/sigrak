import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Invitation from '#models/invitation'
import School, { type SchoolLevel } from '#models/school'
import SchoolMembership from '#models/school_membership'
import {
  cancelInvitation,
  inviteToSchool,
  mailInvitation,
  resendInvitation,
} from '#accounts/invitations'
import { logStaffActivity } from '#accounts/activity_log'
import { authorizeTrialChange, changeSchoolTrial } from '#accounts/console'
import { ChangeRefusedException } from '#configuration/changes'
import { settings } from '#configuration/settings'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'
import { consoleContextOf, contextUsable } from '#configuration/shared/console_context'
import {
  AlreadyMemberError,
  InvitationUnavailableError,
  PrincipalTakenError,
} from '#accounts/errors'
import { backWithFieldError } from '#accounts/http'
import { defaultTrialDays, extendDefaultDays, trialExtendMaxDays } from '#accounts/settings'
import { applySchoolScope, authorizeStaff, schoolScopeOf, withinScope } from '#staff/access'
import { mayViewHistory, parseCompare, resourceHistory } from '#configuration/resource_history'
import { schoolSettingsContext, schoolSettingsTab } from '#configuration/resource_settings'
import {
  activityLang,
  mayViewActivity,
  openTab,
  resourceActivity,
  type TabKey,
} from '#staff/activity/tabs'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { supportSessionHours } from '#help/support_sessions'
import { staffInviteValidator, trialChangeValidator } from '#validators/accounts'
import { betaExtendValidator } from '#validators/early_access'
import { extendBeta } from '#early_access/beta'
import { NoBetaPeriodError } from '#early_access/errors'

const searchValidator = vine.create({ q: vine.string().trim().maxLength(100).optional() })

/**
 * Konsol: schools, their members and invitations, and the school's
 * trial (D-182, D-459, D-469). Abilities: `schools.view` (list and
 * profile, limited to the staff member's area, D-338), `invitations.
 * manage`, `trials.manage` or `trials.extend` (app/staff/powers.ts).
 * After the check, the view pages read school-owned rows as read-only
 * staff (`staffReadTransaction`, SET LOCAL ROLE sigrak_staff_readonly);
 * only changes run as full staff (`staffTransaction`).
 */
export default class SchoolsController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'schools.view')
    const scope = schoolScopeOf(staff, 'schools.view')
    const { q } = await searchValidator.validate(ctx.request.qs())
    // The list follows the console context (RS-77 part b): a Wilayah shows
    // its schools, a Sekolah only itself, Nasional every school in scope.
    const context = await consoleContextOf(ctx)
    // A gone or empty scope lists nothing (D-594), whatever the list scope says.
    const usable = contextUsable(context)

    const schools = usable
      ? await staffReadTransaction(async (trx) => {
          const query = trx
            .from('schools as s')
            .select('s.id', 's.name', 's.npsn', 's.level')
            .select(
              trx.raw(
                `(SELECT (v.value #>> '{}')::int FROM setting_values v WHERE v.key = 'trial.default_days' AND v.level = 'school' AND v.school_id = s.id) AS trial_days`
              )
            )
            .select(
              trx.raw(
                `(SELECT count(*)::int FROM school_memberships m WHERE m.school_id = s.id AND m.status = 'active') AS members`
              )
            )
            .orderBy('s.name', 'asc')
            .limit(100)
          applySchoolScope(query, scope, 's')
          if (context.parsed.kind === 'region') {
            applySchoolScope(
              query,
              {
                all: false,
                areas: [{ regionIds: [context.parsed.id], schoolIds: [], levels: [] }],
              },
              's'
            )
          } else if (context.parsed.kind === 'school') {
            query.where('s.id', context.parsed.id)
          }
          if (q) {
            query.where((where) => {
              where.whereILike('s.name', `%${q}%`).orWhere('s.npsn', q)
            })
          }
          return query
        })
      : []

    return ctx.inertia.render('console/schools', {
      q: q ?? '',
      schools: schools.map(
        (school: {
          id: number
          name: string
          npsn: string | null
          level: SchoolLevel
          trial_days: number | null
          members: number
        }) => ({
          id: school.id,
          name: school.name,
          npsn: school.npsn,
          level: school.level,
          trialDays: school.trial_days,
          members: school.members,
        })
      ),
    })
  }

  /**
   * The school's page (RS-77 part c, D-591): Ringkasan (profile,
   * members, invitations, trial), Pengaturan (read only: the RS-83
   * editor's fields in the school's exact Sekolah context, gated as
   * `/pengaturan`, changed only there), Aktivitas (the log about it) and Riwayat versi (its
   * own configuration's versions). A tab the person may not open is
   * left out; only the open tab's data is loaded.
   */
  async show(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const staff = await authorizeStaff(ctx, 'schools.view', schoolId)
    const ref = { kind: 'school', id: schoolId } as const

    const lang = activityLang(ctx)
    const settingsContext = await schoolSettingsContext(staff, schoolId, lang)
    const tabs: TabKey[] = ['ringkasan']
    if (settingsContext) tabs.push('pengaturan')
    if (mayViewActivity(staff)) tabs.push('aktivitas')
    if (await mayViewHistory(staff, ref)) tabs.push('riwayat-versi')
    const tab = openTab(ctx, tabs)

    const data = await staffReadTransaction(async (trx) => {
      const school = await School.findOrFail(schoolId, { client: trx })
      if (tab !== 'ringkasan') {
        return { school, members: [], invitations: [], invitationValidDays: null }
      }
      const members = await SchoolMembership.query({ client: trx })
        .where('school_id', school.id)
        .preload('user')
        .orderBy('status', 'asc')
        .orderBy('role', 'asc')
        .orderBy('started_on', 'asc')
      const invitations = await Invitation.query()
        .where('school_id', school.id)
        .whereNull('accepted_at')
        .orderBy('sent_at', 'desc')
      // How long this school's invitation links stay valid (RS-87): read in the staff
      // transaction, so the school's own value is visible (row-level security, D-429).
      const invitationValidDays = await settings.get<number>('accounts.invitation_valid_days', {
        schoolId: school.id,
        client: trx,
      })
      return { school, members, invitations, invitationValidDays }
    })

    const header = {
      tab,
      tabs,
      school: {
        id: data.school.id,
        name: data.school.name,
        npsn: data.school.npsn,
        level: data.school.level,
        trialDays: data.school.trialDays,
        trialExtendedUntil: data.school.trialExtendedUntil?.toISO() ?? null,
        // The free beta month (RS-32, D-498).
        betaEndsAt: data.school.betaEndsAt?.toISO() ?? null,
      },
      can: {
        manageInvitations: await withinScope(staff, 'invitations.manage', schoolId),
        manageTrials: await withinScope(staff, 'trials.manage', schoolId),
        extendTrials: await withinScope(staff, 'trials.extend', schoolId),
        // "Lihat sekolah ini": a read-only support session (R2-06, D-341).
        openSchool: await withinScope(staff, 'support_sessions.start', schoolId),
      },
    }
    if (tab === 'pengaturan' && settingsContext) {
      return ctx.inertia.render('console/school', {
        ...header,
        settings: await schoolSettingsTab(staff, settingsContext, lang),
      })
    }
    if (tab === 'aktivitas') {
      return ctx.inertia.render('console/school', {
        ...header,
        activity: await resourceActivity(ctx, staff, ref),
      })
    }
    if (tab === 'riwayat-versi') {
      return ctx.inertia.render('console/school', {
        ...header,
        versions: await resourceHistory(staff, ref, lang.t, parseCompare(ctx.request.qs().banding)),
      })
    }

    return ctx.inertia.render('console/school', {
      ...header,
      defaultTrialDays: await defaultTrialDays(),
      trialExtendMaxDays: await trialExtendMaxDays(),
      extendDefaultDays: await extendDefaultDays(),
      supportSessionHours: await supportSessionHours(),
      // Role the invite form starts with (`console.school.invite_default_role`).
      inviteDefaultRole: await settings.get<'operator' | 'principal' | 'teacher'>(
        'console.school.invite_default_role'
      ),
      invitationValidDays: data.invitationValidDays,
      members: data.members.map((member) => ({
        publicId: member.publicId,
        name: member.user.name,
        // Until the page takes `string | null` (RS-92 frontend step).
        email: member.user.email ?? '',
        role: member.role,
        status: member.status,
        startedOn: member.startedOn.toISODate()!,
      })),
      invitations: data.invitations.map((invitation) => ({
        publicId: invitation.publicId,
        email: invitation.email ?? '',
        role: invitation.role,
        state: invitation.state,
        sentAt: invitation.sentAt.toISO()!,
        expiresAt: invitation.expiresAt.toISO()!,
      })),
    })
  }

  async invite(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const staff = await authorizeStaff(ctx, 'invitations.manage', schoolId)
    const back = `/sekolah/${schoolId}`
    const { email, role } = await ctx.request.validateUsing(staffInviteValidator)

    let pending
    try {
      pending = await staffTransaction(async (trx) => {
        const school = await School.findOrFail(schoolId, { client: trx })
        const invited = await inviteToSchool({ school, email, role, inviter: { staff } })
        await logStaffActivity(
          staff,
          'invitation.create',
          'invitation',
          invited.invitation.publicId,
          { school_id: school.id, email, role },
          trx
        )
        return invited
      })
    } catch (error) {
      if (error instanceof AlreadyMemberError) {
        return backWithFieldError(ctx, back, 'email', ctx.i18n.t('accounts.errors.already_member'))
      }
      if (error instanceof PrincipalTakenError) {
        return backWithFieldError(ctx, back, 'role', ctx.i18n.t('accounts.errors.principal_taken'))
      }
      throw error
    }
    await mailInvitation(pending)
    ctx.session.flash('success', ctx.i18n.t('console.school.invited', { email }))
    return ctx.response.redirect().toPath(back)
  }

  async resend(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'invitations.manage', Number(ctx.params.school))
    const back = `/sekolah/${Number(ctx.params.school)}`
    try {
      const pending = await staffTransaction(async (trx) => {
        const resent = await resendInvitation(await this.#invitation(ctx), { staff })
        await logStaffActivity(
          staff,
          'invitation.resend',
          'invitation',
          resent.invitation.publicId,
          { school_id: Number(ctx.params.school), email: resent.invitation.email },
          trx
        )
        return resent
      })
      await mailInvitation(pending)
      ctx.session.flash(
        'success',
        ctx.i18n.t('console.school.resent', { email: pending.invitation.email })
      )
    } catch (error) {
      if (!(
        error instanceof AlreadyMemberError ||
        error instanceof InvitationUnavailableError ||
        error instanceof PrincipalTakenError
      )) {
        throw error
      }
      ctx.session.flash('error', ctx.i18n.t('accounts.errors.not_resendable'))
    }
    return ctx.response.redirect().toPath(back)
  }

  async cancel(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'invitations.manage', Number(ctx.params.school))
    const email = await staffTransaction(async (trx) => {
      const invitation = await this.#invitation(ctx)
      await cancelInvitation(invitation)
      await logStaffActivity(
        staff,
        'invitation.cancel',
        'invitation',
        invitation.publicId,
        { school_id: invitation.schoolId, email: invitation.email },
        trx
      )
      return invitation.email
    })
    ctx.session.flash('success', ctx.i18n.t('console.school.cancelled', { email }))
    return ctx.response.redirect().toPath(`/sekolah/${Number(ctx.params.school)}`)
  }

  async updateTrial(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const change = await ctx.request.validateUsing(trialChangeValidator)
    const staff = await authorizeTrialChange(ctx, change, { schoolId })
    try {
      await changeSchoolTrial(staff, schoolId, change)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(`/sekolah/${schoolId}`)
    }
    ctx.session.flash('success', ctx.i18n.t('console.trial.saved'))
    return ctx.response.redirect().toPath(`/sekolah/${schoolId}`)
  }

  /**
   * "Tambah hari akses awal" (RS-32, D-498): like "Tambah hari" for the
   * trial, with the same powers and limit (D-481).
   */
  async extendBeta(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const { days } = await ctx.request.validateUsing(betaExtendValidator)
    const staff = await authorizeTrialChange(ctx, { mode: 'extend', days }, { schoolId })
    try {
      await extendBeta(staff, { schoolId }, days)
    } catch (error) {
      if (!(error instanceof NoBetaPeriodError)) throw error
      ctx.session.flash('error', ctx.i18n.t('early_access.beta.none'))
      return ctx.response.redirect().toPath(`/sekolah/${schoolId}`)
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.beta.extended'))
    return ctx.response.redirect().toPath(`/sekolah/${schoolId}`)
  }

  /** An open invitation of the school in the URL, else 404. */
  async #invitation(ctx: HttpContext) {
    return Invitation.query()
      .where('school_id', Number(ctx.params.school))
      .where('public_id', ctx.params.invitation)
      .whereNull('accepted_at')
      .firstOrFail()
  }
}
