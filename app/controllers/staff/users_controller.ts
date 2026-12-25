import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import vine from '@vinejs/vine'
import User from '#models/user'
import { authorizeTrialChange, changeUserTrial } from '#accounts/console'
import { extendDefaultDays, trialExtendMaxDays } from '#accounts/settings'
import { trialOf } from '#accounts/trial'
import {
  applyUserScope,
  authorizeStaff,
  authorizeStaffForUser,
  schoolScopeOf,
  staffCan,
  StaffForbiddenException,
  withinScopeForAllMemberships,
} from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { accountResetValidator, trialChangeValidator } from '#validators/accounts'
import { logStaffActivity } from '#accounts/activity_log'
import {
  mailResetNotice,
  resetAccountPassword,
  whatsAppPasswordLink,
} from '#accounts/school_accounts'
import { flashIssuedPassword, flashWhatsAppLink, onceShownProps } from '#accounts/once_shown'
import { betaExtendValidator } from '#validators/early_access'
import { recordStaffReset } from '../../school_roles/events.js'
import { extendBeta } from '#early_access/beta'
import { NoBetaPeriodError } from '#early_access/errors'

const searchValidator = vine.create({ q: vine.string().trim().maxLength(254).optional() })

/**
 * Konsol: find a school user by name, email or username, change their
 * own trial (D-459) and reset their password (D-688). Ability `users.view`; a staff member with an area sees
 * only users with an active membership in a school of that area
 * (D-338), or (D-502) individual teachers whose home school from the
 * beta application lies in it. The list is read as read-only staff (`staffReadTransaction`,
 * D-469), memberships and schools included.
 */
export default class UsersController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'users.view')
    const scope = schoolScopeOf(staff, 'users.view')
    const { q } = await searchValidator.validate(ctx.request.qs())

    const rows = q
      ? await staffReadTransaction(async (trx) => {
          const users = await User.query({ client: trx })
            .where((where) => {
              where
                .whereILike('name', `%${q}%`)
                .orWhereILike('email', `%${q}%`)
                .orWhereILike('username', `%${q}%`)
            })
            .if(!scope.all, (query) => applyUserScope(query, scope))
            .orderBy('name', 'asc')
            .limit(50)
          const found = []
          // One transaction client: the trials are read one after another.
          for (const user of users) {
            const trial = await trialOf(user, trx)
            found.push({
              id: user.id,
              name: user.name,
              // Either may be null: an account has an email, a username or both (D-688).
              email: user.email,
              username: user.username,
              trial: {
                started: trial.endsAt !== null,
                active: trial.active,
                days: trial.days,
                source: trial.source,
                endsAt: trial.endsAt?.toISO() ?? null,
              },
              // The person's own free beta month (RS-32), not a school's.
              betaEndsAt: user.betaEndsAt?.toISO() ?? null,
            })
          }
          return found
        })
      : []

    const can = {
      manageTrials: staffCan(staff, 'trials.manage'),
      extendTrials: staffCan(staff, 'trials.extend'),
      // Password resets of any school account (D-688); the scope of all its schools is checked on submit.
      resetPasswords: staffCan(staff, 'invitations.manage'),
    }
    return ctx.inertia.render('console/users', {
      q: q ?? '',
      users: rows,
      can,
      trialExtendMaxDays: await trialExtendMaxDays(),
      extendDefaultDays: await extendDefaultDays(),
      ...onceShownProps(ctx),
    })
  }

  /**
   * Resets a school account's password (D-688): Tim SIGRAK does it for
   * any account, notably a principal, an operator or an account of
   * several schools, which the operator may not reset. A new initial
   * password shown once, or a set-password link for the staff member's
   * WhatsApp; every session of the account ends. Ability
   * `invitations.manage`, and an area-scoped staff member only for an
   * account whose every active school lies in their area; logged. The
   * principal of each school where the account holds or once held Guru
   * BK sees the reset as done by "Tim SIGRAK" (D-693).
   */
  async resetPassword(ctx: HttpContext) {
    const userId = Number(ctx.params.user)
    const staff = await authorizeStaffForUser(ctx, 'invitations.manage', userId)
    if (!(await withinScopeForAllMemberships(staff, 'invitations.manage', userId))) {
      throw new StaffForbiddenException()
    }
    const { method, whatsapp } = await ctx.request.validateUsing(accountResetValidator)

    const resetAt = DateTime.now()
    const { user, result } = await staffTransaction(async (trx) => {
      const account = await User.query({ client: trx })
        .where('id', userId)
        .forUpdate()
        .firstOrFail()
      const reset = await resetAccountPassword(account, method)
      await recordStaffReset(trx, { userId: account.id, staffId: staff.id })
      await logStaffActivity(staff, 'account.password_reset', 'user', account.id, { method }, trx)
      return { user: account, result: reset }
    })
    await mailResetNotice(user, { by: 'staff' }, resetAt)
    const back = `/pengguna?q=${encodeURIComponent(userSearchKey(user))}`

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
          schoolId: null,
        })),
      })
      ctx.session.flash('success', ctx.i18n.t('accounts.reset.whatsapp_link', { name: user.name }))
    }
    return ctx.response.redirect().toPath(back)
  }

  async updateTrial(ctx: HttpContext) {
    const userId = Number(ctx.params.user)
    const change = await ctx.request.validateUsing(trialChangeValidator)
    const staff = await authorizeTrialChange(ctx, change, { userId })
    const user = await changeUserTrial(staff, userId, change)
    ctx.session.flash('success', ctx.i18n.t('console.trial.saved'))
    return ctx.response.redirect().toPath(`/pengguna?q=${encodeURIComponent(userSearchKey(user))}`)
  }

  /** "Tambah hari akses awal" for an individual teacher (RS-32), with the trial powers (D-481). */
  async extendBeta(ctx: HttpContext) {
    const userId = Number(ctx.params.user)
    const { days } = await ctx.request.validateUsing(betaExtendValidator)
    const staff = await authorizeTrialChange(ctx, { mode: 'extend', days }, { userId })
    const user = await User.findOrFail(userId)
    const back = `/pengguna?q=${encodeURIComponent(userSearchKey(user))}`
    try {
      await extendBeta(staff, { userId }, days)
    } catch (error) {
      if (!(error instanceof NoBetaPeriodError)) throw error
      ctx.session.flash('error', ctx.i18n.t('early_access.beta.none'))
      return ctx.response.redirect().toPath(back)
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.beta.extended'))
    return ctx.response.redirect().toPath(back)
  }
}

/** What finds this one user again on Pengguna: the email, else the username. */
function userSearchKey(user: User) {
  return user.email ?? user.username ?? ''
}
