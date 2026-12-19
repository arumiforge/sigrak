import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Invitation from '#models/invitation'
import School, { type SchoolLevel } from '#models/school'
import SchoolMembership from '#models/school_membership'
import {
  cancelInvitation,
  inviteByWhatsApp,
  inviteToSchool,
  mailInvitation,
  resendInvitation,
  whatsAppInvitationLink,
} from '#accounts/invitations'
import {
  allowedCreationMethods,
  assertCreationMethod,
  createUsernameAccount,
  creationMethodOf,
} from '#accounts/school_accounts'
import { flashIssuedPassword, flashWhatsAppLink, onceShownProps } from '#accounts/once_shown'
import { usernameAnswer } from '#accounts/username_endpoint'
import { sendEmailConfirmation } from '#accounts/email_confirmation'
import { maskPhone } from '#accounts/phone'
import { logStaffActivity } from '#accounts/activity_log'
import { authorizeTrialChange, changeSchoolTrial } from '#accounts/console'
import { ChangeRefusedException } from '#configuration/changes'
import { settings } from '#configuration/settings'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'
import { consoleContextOf, contextUsable } from '#configuration/shared/console_context'
import {
  AlreadyMemberError,
  CreationMethodNotAllowedError,
  EmailTakenError,
  InvitationUnavailableError,
  PrincipalTakenError,
  UsernameTakenError,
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
import {
  staffCreateUsernameAccountValidator,
  staffInviteValidator,
  staffWhatsAppInviteValidator,
  trialChangeValidator,
} from '#validators/accounts'
import { betaExtendValidator } from '#validators/early_access'
import { giveRoleValidator } from '#validators/school_roles'
import type { AddedRole } from '#models/school_membership'
import {
  addedRolesByUser,
  giveRole,
  removeRole,
  roleAvailabilityFor,
  RoleNotHeldError,
  RoleUnavailableError,
  type GrantResult,
} from '../../school_roles/grants.js'
import { ADDED_ROLES, BASE_ROLES, roleOfSlug } from '../../school_roles/roles.js'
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
            // People, not rows: an added role is a second row of the same person (D-690).
            .select(
              trx.raw(
                `(SELECT count(DISTINCT m.user_id)::int FROM school_memberships m WHERE m.school_id = s.id AND m.status = 'active') AS members`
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
        return {
          school,
          members: [],
          invitations: [],
          invitationValidDays: null,
          creationMethods: [],
          availability: null,
          addedRoles: new Map(),
        }
      }
      // Added roles join the person's teacher row in the list (D-690).
      const members = await SchoolMembership.query({ client: trx })
        .where('school_id', school.id)
        .whereIn('role', [...BASE_ROLES])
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
      // The ways this school allows (D-688): the console offers only these too.
      const creationMethods = await allowedCreationMethods(school.id)
      const availability = await roleAvailabilityFor(school.id)
      const addedRoles = await addedRolesByUser(trx, school.id, availability)
      return {
        school,
        members,
        invitations,
        invitationValidDays,
        creationMethods,
        availability,
        addedRoles,
      }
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
        // Giving and removing added roles, under the invitations power (D-691).
        manageRoles: await withinScope(staff, 'invitations.manage', schoolId),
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
      creationMethods: data.creationMethods,
      members: data.members.map((member) => ({
        publicId: member.publicId,
        // For the password reset on Pengguna (`/pengguna/:user/atur-ulang-kata-sandi`).
        userId: member.userId,
        name: member.user.name,
        // Either may be null: an account has an email, a username or both (D-688).
        email: member.user.email,
        username: member.user.username,
        role: member.role,
        status: member.status,
        startedOn: member.startedOn.toISODate()!,
        // An active teacher row carries the person's added roles (D-690, D-691).
        addedRoles:
          member.role === 'teacher' && member.status === 'active'
            ? (data.addedRoles.get(member.userId) ?? [])
            : [],
      })),
      // The added roles in the fixed order; only an available one may be given (D-690).
      roleChoices: ADDED_ROLES.map((role) => ({
        role,
        available: data.availability?.[role] ?? false,
      })),
      invitations: data.invitations.map((invitation) => ({
        publicId: invitation.publicId,
        channel: invitation.channel as 'email' | 'whatsapp',
        email: invitation.email,
        name: invitation.name,
        whatsapp: maskPhone(invitation.whatsapp),
        role: invitation.role,
        state: invitation.state,
        sentAt: invitation.sentAt.toISO()!,
        expiresAt: invitation.expiresAt.toISO()!,
      })),
      ...onceShownProps(ctx),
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
        await assertCreationMethod(schoolId, 'email_invitation')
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
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx, back)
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
        const invitation = await this.#invitation(ctx)
        // The school may have turned this way off since the invitation went out.
        await assertCreationMethod(invitation.schoolId, creationMethodOf(invitation))
        const resent = await resendInvitation(invitation, { staff })
        await logStaffActivity(
          staff,
          'invitation.resend',
          'invitation',
          resent.invitation.publicId,
          {
            school_id: Number(ctx.params.school),
            channel: resent.invitation.channel,
            email: resent.invitation.email,
          },
          trx
        )
        return resent
      })
      if (pending.invitation.channel === 'whatsapp') {
        const name = pending.invitation.name ?? ''
        flashWhatsAppLink(ctx, {
          purpose: 'invitation',
          name,
          ...(await whatsAppInvitationLink(pending)),
        })
        ctx.session.flash('success', ctx.i18n.t('accounts.teachers.whatsapp_resent', { name }))
      } else {
        await mailInvitation(pending)
        ctx.session.flash(
          'success',
          ctx.i18n.t('console.school.resent', { email: pending.invitation.email })
        )
      }
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx, back)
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
    const invitation = await staffTransaction(async (trx) => {
      const found = await this.#invitation(ctx)
      await cancelInvitation(found)
      await logStaffActivity(
        staff,
        'invitation.cancel',
        'invitation',
        found.publicId,
        { school_id: found.schoolId, channel: found.channel, email: found.email },
        trx
      )
      return found
    })
    ctx.session.flash(
      'success',
      invitation.channel === 'whatsapp'
        ? ctx.i18n.t('accounts.teachers.cancelled_whatsapp', { name: invitation.name ?? '' })
        : ctx.i18n.t('console.school.cancelled', { email: invitation.email })
    )
    return ctx.response.redirect().toPath(`/sekolah/${Number(ctx.params.school)}`)
  }

  /** A WhatsApp invitation link for any role (D-688); the page shows the wa.me link once. */
  async inviteWhatsApp(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const staff = await authorizeStaff(ctx, 'invitations.manage', schoolId)
    const back = `/sekolah/${schoolId}`
    const { name, whatsapp, role } = await ctx.request.validateUsing(staffWhatsAppInviteValidator)

    let pending
    try {
      pending = await staffTransaction(async (trx) => {
        await assertCreationMethod(schoolId, 'whatsapp_link')
        const school = await School.findOrFail(schoolId, { client: trx })
        const invited = await inviteByWhatsApp({ school, name, whatsapp, role, inviter: { staff } })
        // Never the number in the log (UU PDP).
        await logStaffActivity(
          staff,
          'invitation.create',
          'invitation',
          invited.invitation.publicId,
          { school_id: school.id, channel: 'whatsapp', role },
          trx
        )
        return invited
      })
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx, back)
      if (error instanceof PrincipalTakenError) {
        return backWithFieldError(ctx, back, 'role', ctx.i18n.t('accounts.errors.principal_taken'))
      }
      throw error
    }
    flashWhatsAppLink(ctx, {
      purpose: 'invitation',
      name,
      ...(await whatsAppInvitationLink(pending)),
    })
    ctx.session.flash('success', ctx.i18n.t('accounts.teachers.whatsapp_ready', { name }))
    return ctx.response.redirect().toPath(back)
  }

  /** A username account with an initial password for any role (D-688); shown once. */
  async createAccount(ctx: HttpContext) {
    const schoolId = Number(ctx.params.school)
    const staff = await authorizeStaff(ctx, 'invitations.manage', schoolId)
    const back = `/sekolah/${schoolId}`
    const data = await ctx.request.validateUsing(staffCreateUsernameAccountValidator)

    let created
    try {
      created = await staffTransaction(async (trx) => {
        await assertCreationMethod(schoolId, 'username_password')
        const school = await School.findOrFail(schoolId, { client: trx })
        const made = await createUsernameAccount({
          school,
          role: data.role,
          name: data.name,
          username: data.username,
          email: data.email,
        })
        await logStaffActivity(
          staff,
          'account.create',
          'user',
          made.user.id,
          { school_id: school.id, role: data.role, method: 'username_password' },
          trx
        )
        return { ...made, school }
      })
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx, back)
      if (error instanceof UsernameTakenError) {
        return backWithFieldError(
          ctx,
          back,
          'username',
          ctx.i18n.t('accounts.errors.username_taken')
        )
      }
      if (error instanceof EmailTakenError) {
        return backWithFieldError(ctx, back, 'email', ctx.i18n.t('accounts.errors.email_taken'))
      }
      if (error instanceof PrincipalTakenError) {
        return backWithFieldError(ctx, back, 'role', ctx.i18n.t('accounts.errors.principal_taken'))
      }
      throw error
    }
    await sendEmailConfirmation(created.user, {
      by: 'staff',
      schoolId: created.school.id,
      schoolName: created.school.name,
    })
    flashIssuedPassword(ctx, { purpose: 'created', ...created.issued })
    ctx.session.flash('success', ctx.i18n.t('accounts.teachers.created', { name: data.name }))
    return ctx.response.redirect().toPath(back)
  }

  /** `GET /sekolah/:school/nama-pengguna` (JSON): as the Guru page's endpoint. */
  async usernames(ctx: HttpContext) {
    await authorizeStaff(ctx, 'invitations.manage', Number(ctx.params.school))
    return ctx.response.json(await usernameAnswer(ctx))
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

  /**
   * `POST /sekolah/:school/anggota/:membership/peran` (body `role`): Tim
   * SIGRAK gives an added role to an active teacher of the school (D-691),
   * also to an operator or principal who teaches, at the school's
   * request. Under `invitations.manage` within scope; logged, and an
   * event for the principal's "Perubahan peran".
   */
  async giveRole(ctx: HttpContext) {
    const { role } = await ctx.request.validateUsing(giveRoleValidator)
    return changeRole(ctx, role, 'grant')
  }

  /** `POST /sekolah/:school/anggota/:membership/peran/:peran/cabut`. */
  async removeRole(ctx: HttpContext) {
    const role = roleOfSlug(String(ctx.params.peran))
    if (!role) return ctx.response.notFound()
    return changeRole(ctx, role, 'remove')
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

function methodRefused(ctx: HttpContext, back: string) {
  ctx.session.flash('error', ctx.i18n.t('accounts.errors.method_not_allowed'))
  return ctx.response.redirect().toPath(back)
}

async function changeRole(ctx: HttpContext, role: AddedRole, action: 'grant' | 'remove') {
  const schoolId = Number(ctx.params.school)
  const staff = await authorizeStaff(ctx, 'invitations.manage', schoolId)
  const back = `/sekolah/${schoolId}`
  const roleName = ctx.i18n.t(`school_roles.roles.${role}`)
  let result: GrantResult
  try {
    result = await staffTransaction(
      async (trx) => {
        const input = {
          schoolId,
          teacherMembership: String(ctx.params.membership),
          role,
          actor: { kind: 'staff' as const, staffId: staff.id },
        }
        const done = action === 'grant' ? await giveRole(trx, input) : await removeRole(trx, input)
        if (done.changed) {
          await logStaffActivity(
            staff,
            `school_role.${action}`,
            'user',
            done.userId,
            { school_id: schoolId, role },
            trx
          )
        }
        return done
      },
      { staffId: staff.id }
    )
  } catch (error) {
    const key =
      error instanceof RoleUnavailableError
        ? 'school_roles.errors.unavailable'
        : error instanceof RoleNotHeldError
          ? 'school_roles.errors.not_held'
          : null
    if (!key) throw error
    ctx.session.flash('error', ctx.i18n.t(key, { role: roleName }))
    return ctx.response.redirect().toPath(back)
  }
  const flash =
    action === 'remove'
      ? 'school_roles.flash.removed'
      : result.changed
        ? 'school_roles.flash.granted'
        : 'school_roles.flash.already'
  ctx.session.flash('success', ctx.i18n.t(flash, { role: roleName, name: result.name }))
  return ctx.response.redirect().toPath(back)
}
