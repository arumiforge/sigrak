import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import Invitation from '#models/invitation'
import School from '#models/school'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import {
  cancelInvitation,
  inviteByWhatsApp,
  inviteToSchool,
  mailInvitation,
  resendInvitation,
  whatsAppInvitationLink,
} from '#accounts/invitations'
import {
  AlreadyMemberError,
  CreationMethodNotAllowedError,
  EmailTakenError,
  InvitationUnavailableError,
  ResetNotAllowedError,
  UsernameTakenError,
} from '#accounts/errors'
import { backWithFieldError, requireRole, schoolUser } from '#accounts/http'
import { logSystemActivity } from '#accounts/activity_log'
import { sendEmailConfirmation } from '#accounts/email_confirmation'
import { maskPhone } from '#accounts/phone'
import {
  allowedCreationMethods,
  assertCreationMethod,
  assertOperatorMayReset,
  creationMethodOf,
  createUsernameAccount,
  mailResetNotice,
  resetAccountPassword,
  whatsAppPasswordLink,
} from '#accounts/school_accounts'
import { flashIssuedPassword, flashWhatsAppLink, onceShownProps } from '#accounts/once_shown'
import { usernameAnswer } from '#accounts/username_endpoint'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { addedRolesByUser, roleAvailabilityFor } from '../../school_roles/grants.js'
import { recordRoleEvent } from '../../school_roles/events.js'
import { ADDED_ROLES } from '../../school_roles/roles.js'
import {
  accountResetValidator,
  createUsernameAccountValidator,
  inviteTeacherValidator,
  whatsAppInviteValidator,
} from '#validators/accounts'

const BACK = '/guru'

/**
 * Guru (operator only, D-182, D-688): the school's teachers and open
 * invitations; a teacher account made in one of the ways the school
 * allows (`accounts.creation_methods`): an email invitation, a WhatsApp
 * invitation link, or a username with an initial password; send again,
 * cancel, and reset a teacher's password. Everything runs in a tenant
 * transaction of the operator's school, so a row of another school is
 * never found (404).
 */
export default class TeachersController {
  async index(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')

    const data = await tenantTransaction(async (trx) => {
      const teachers = await SchoolMembership.query({ client: trx })
        .where('school_id', membership.schoolId)
        .where('role', 'teacher')
        .where('status', 'active')
        .preload('user')
        .orderBy('started_on', 'asc')
      // Teachers who are also the principal or an operator here: Tim SIGRAK resets them (D-688).
      const leaders = await trx
        .from('school_memberships')
        .where('school_id', membership.schoolId)
        .where('status', 'active')
        .whereIn('role', ['principal', 'operator'])
        .select('user_id')
      const invitations = await Invitation.query()
        .where('role', 'teacher')
        .whereNull('accepted_at')
        .orderBy('sent_at', 'desc')
      const creationMethods = await allowedCreationMethods(membership.schoolId)
      // Added roles (D-690, D-691): a role whose switch is off shows as "Nonaktif".
      const availability = await roleAvailabilityFor(membership.schoolId)
      const addedRoles = await addedRolesByUser(trx, membership.schoolId, availability)
      return { teachers, leaders, invitations, creationMethods, availability, addedRoles }
    })
    const leaderIds = new Set(data.leaders.map((row: { user_id: number }) => Number(row.user_id)))

    return ctx.inertia.render('accounts/teachers', {
      creationMethods: data.creationMethods,
      // The added roles in the fixed order; only an available one may be given.
      roleChoices: ADDED_ROLES.map((role) => ({ role, available: data.availability[role] })),
      teachers: data.teachers.map((teacher) => ({
        publicId: teacher.publicId,
        name: teacher.user.name,
        email: teacher.user.email,
        username: teacher.user.username,
        startedOn: teacher.startedOn.toISODate()!,
        // From what this school sees; an account that is also a member of another school is
        // refused on submit with `accounts.errors.reset_not_allowed`.
        canReset: !leaderIds.has(teacher.userId),
        // The operator's own account: Tim SIGRAK gives or removes its roles (D-691).
        isSelf: teacher.userId === membership.userId,
        addedRoles: data.addedRoles.get(teacher.userId) ?? [],
      })),
      invitations: data.invitations.map((invitation) => ({
        publicId: invitation.publicId,
        channel: invitation.channel as 'email' | 'whatsapp',
        email: invitation.email,
        name: invitation.name,
        whatsapp: maskPhone(invitation.whatsapp),
        state: invitation.state,
        sentAt: invitation.sentAt.toISO()!,
        expiresAt: invitation.expiresAt.toISO()!,
      })),
      ...onceShownProps(ctx),
    })
  }

  async invite(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const user = schoolUser(ctx)
    const { email } = await ctx.request.validateUsing(inviteTeacherValidator)

    let pending
    try {
      pending = await tenantTransaction(async (trx) => {
        await assertCreationMethod(membership.schoolId, 'email_invitation')
        const school = await School.findOrFail(membership.schoolId, { client: trx })
        return inviteToSchool({ school, email, role: 'teacher', inviter: { user } })
      })
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx)
      if (!(error instanceof AlreadyMemberError)) throw error
      return backWithFieldError(ctx, BACK, 'email', ctx.i18n.t('accounts.errors.already_member'))
    }
    await mailInvitation(pending)
    ctx.session.flash('success', ctx.i18n.t('accounts.teachers.invited', { email }))
    return ctx.response.redirect().toPath(BACK)
  }

  /** A WhatsApp invitation link (D-688): the page shows the wa.me link and message once. */
  async inviteWhatsApp(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const user = schoolUser(ctx)
    const { name, whatsapp } = await ctx.request.validateUsing(whatsAppInviteValidator)

    let pending
    try {
      pending = await tenantTransaction(async (trx) => {
        await assertCreationMethod(membership.schoolId, 'whatsapp_link')
        const school = await School.findOrFail(membership.schoolId, { client: trx })
        return inviteByWhatsApp({ school, name, whatsapp, role: 'teacher', inviter: { user } })
      })
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx)
      throw error
    }
    flashWhatsAppLink(ctx, {
      purpose: 'invitation',
      name,
      ...(await whatsAppInvitationLink(pending)),
    })
    ctx.session.flash('success', ctx.i18n.t('accounts.teachers.whatsapp_ready', { name }))
    return ctx.response.redirect().toPath(BACK)
  }

  /** A username with an initial password (D-688): the page shows the password once. */
  async createAccount(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const operator = schoolUser(ctx)
    const data = await ctx.request.validateUsing(createUsernameAccountValidator)

    let created
    try {
      created = await tenantTransaction(async (trx) => {
        await assertCreationMethod(membership.schoolId, 'username_password')
        const school = await School.findOrFail(membership.schoolId, { client: trx })
        const made = await createUsernameAccount({ school, role: 'teacher', ...data })
        await logSystemActivity(
          'account.create',
          'user',
          made.user.id,
          {
            school_id: school.id,
            by_user_id: operator.id,
            role: 'teacher',
            method: 'username_password',
          },
          trx
        )
        return { ...made, school }
      })
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx)
      if (error instanceof UsernameTakenError) {
        return backWithFieldError(
          ctx,
          BACK,
          'username',
          ctx.i18n.t('accounts.errors.username_taken')
        )
      }
      if (error instanceof EmailTakenError) {
        return backWithFieldError(ctx, BACK, 'email', ctx.i18n.t('accounts.errors.email_taken'))
      }
      throw error
    }
    await sendEmailConfirmation(created.user, {
      by: 'operator',
      schoolId: created.school.id,
      schoolName: created.school.name,
    })
    flashIssuedPassword(ctx, { purpose: 'created', ...created.issued })
    ctx.session.flash('success', ctx.i18n.t('accounts.teachers.created', { name: data.name }))
    return ctx.response.redirect().toPath(BACK)
  }

  async resend(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const user = schoolUser(ctx)
    try {
      const pending = await tenantTransaction(async () => {
        const invitation = await this.#ownInvitation(ctx)
        // The school may have turned this way off since the invitation went out.
        await assertCreationMethod(membership.schoolId, creationMethodOf(invitation))
        return resendInvitation(invitation, { user })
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
          ctx.i18n.t('accounts.teachers.resent', { email: pending.invitation.email })
        )
      }
    } catch (error) {
      if (error instanceof CreationMethodNotAllowedError) return methodRefused(ctx)
      if (!(error instanceof AlreadyMemberError || error instanceof InvitationUnavailableError)) {
        throw error
      }
      ctx.session.flash('error', ctx.i18n.t('accounts.errors.not_resendable'))
    }
    return ctx.response.redirect().toPath(BACK)
  }

  async cancel(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const invitation = await tenantTransaction(async () => {
      const found = await this.#ownInvitation(ctx)
      await cancelInvitation(found)
      return found
    })
    ctx.session.flash(
      'success',
      invitation.channel === 'whatsapp'
        ? ctx.i18n.t('accounts.teachers.cancelled_whatsapp', { name: invitation.name ?? '' })
        : ctx.i18n.t('accounts.teachers.cancelled', { email: invitation.email })
    )
    return ctx.response.redirect().toPath(BACK)
  }

  /**
   * `GET /guru/nama-pengguna` (JSON): `?nama=` suggests a free username
   * for a name; `?nama_pengguna=` checks one. Per-account limited.
   */
  async usernames(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    return ctx.response.json(await usernameAnswer(ctx))
  }

  /**
   * Resets a teacher's password (D-688): a new initial password shown
   * once, or a set-password link for the operator's WhatsApp. Only for
   * an account whose every active membership is in this school and holds
   * no principal or operator role (added roles never block it); every
   * session of the account ends. Logged; the reset of an account that
   * holds or once held Guru BK in this school is also a
   * `bk_password_reset` event for the principal (D-691).
   */
  async resetPassword(ctx: HttpContext) {
    const membership = requireRole(ctx, 'operator')
    const operator = schoolUser(ctx)
    const { method, whatsapp } = await ctx.request.validateUsing(accountResetValidator)

    const target = await tenantTransaction(async (trx) =>
      SchoolMembership.query({ client: trx })
        .where('public_id', ctx.params.membership)
        .where('school_id', membership.schoolId)
        .where('role', 'teacher')
        .where('status', 'active')
        .firstOrFail()
    )

    try {
      // The account's memberships in every school are visible only as that user (D-429), so
      // this one read runs as the target in its own transaction; nothing is written there.
      await tenantTransaction(
        (trx) => assertOperatorMayReset(trx, membership.schoolId, target.userId),
        { schoolId: membership.schoolId, userId: target.userId }
      )
    } catch (error) {
      if (!(error instanceof ResetNotAllowedError)) throw error
      ctx.session.flash('error', ctx.i18n.t('accounts.errors.reset_not_allowed'))
      return ctx.response.redirect().toPath(BACK)
    }

    // The writes run as the operator in the operator's school.
    const resetAt = DateTime.now()
    const { result, user, school } = await tenantTransaction(async (trx) => {
      const account = await User.query({ client: trx })
        .where('id', target.userId)
        .forUpdate()
        .firstOrFail()
      const reset = await resetAccountPassword(account, method)
      // A Guru BK's reset is listed for the principal on Persetujuan (D-691). An ended row
      // counts too: removing the role, resetting and giving it back must not hide the reset.
      const guruBk = await trx
        .from('school_memberships')
        .where({ school_id: membership.schoolId, user_id: account.id, role: 'guru_bk' })
        .select('id')
        .first()
      if (guruBk) {
        await recordRoleEvent(trx, {
          schoolId: membership.schoolId,
          userId: account.id,
          role: 'guru_bk',
          action: 'bk_password_reset',
          actor: { userId: operator.id },
        })
      }
      await logSystemActivity(
        'account.password_reset',
        'user',
        account.id,
        { school_id: membership.schoolId, by_user_id: operator.id, method },
        trx
      )
      const own = await School.findOrFail(membership.schoolId, { client: trx })
      return { result: reset, user: account, school: own }
    })
    await mailResetNotice(
      user,
      { by: 'operator', schoolId: school.id, schoolName: school.name },
      resetAt
    )

    if (result.kind === 'initial_password') {
      flashIssuedPassword(ctx, { purpose: 'reset', ...result.issued })
      ctx.session.flash(
        'success',
        ctx.i18n.t('accounts.reset.initial_password', { name: user.name })
      )
    } else {
      flashWhatsAppLink(ctx, {
        purpose: 'password',
        name: user.name,
        ...(await whatsAppPasswordLink({
          user,
          whatsapp: whatsapp!,
          url: result.url,
          expiresAt: result.expiresAt,
          schoolId: membership.schoolId,
        })),
      })
      ctx.session.flash('success', ctx.i18n.t('accounts.reset.whatsapp_link', { name: user.name }))
    }
    return ctx.response.redirect().toPath(BACK)
  }

  /**
   * An open teacher invitation of the operator's school, else 404.
   */
  async #ownInvitation(ctx: HttpContext) {
    return Invitation.query()
      .where('public_id', ctx.params.invitation)
      .where('role', 'teacher')
      .whereNull('accepted_at')
      .firstOrFail()
  }
}

function methodRefused(ctx: HttpContext) {
  ctx.session.flash('error', ctx.i18n.t('accounts.errors.method_not_allowed'))
  return ctx.response.redirect().toPath(BACK)
}
