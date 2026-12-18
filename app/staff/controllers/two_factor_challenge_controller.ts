import type { HttpContext } from '@adonisjs/core/http'
import StaffUser from '#models/staff_user'
import { backWithFieldError } from '#accounts/http'
import { checkCode, clearWrongCodes, twoFactorEnabled } from '../two_factor.js'
import { markSignedIn } from '../staff_sessions.js'
import {
  codeValidator,
  forgetPending,
  pendingSignIn,
  TWO_FACTOR_CHALLENGE_PATH,
} from '../two_factor_session.js'

/**
 * admin. /masuk/kode (R2-02, D-343): the second sign-in step. The
 * password was right; the staff member types the 6-digit code from
 * their authenticator app and is signed in. Without a waiting sign-in
 * (none, expired, or the account changed meanwhile) it goes back to
 * /masuk. A sign-in whose password step came before the account's
 * sessions were ended (a password set through a link, D-678; a 2FA
 * reset, D-482) is dropped too, so the old password cannot finish it.
 * Wrong codes are throttled per account (app/staff/two_factor.ts).
 */
export default class TwoFactorChallengeController {
  async create(ctx: HttpContext) {
    if (!(await this.#pending(ctx))) return this.#restart(ctx)
    return ctx.inertia.render('auth/two_factor_challenge', {})
  }

  async store(ctx: HttpContext) {
    const pending = await this.#pending(ctx)
    if (!pending) return this.#restart(ctx)
    const { staff, at } = pending
    const { code } = await ctx.request.validateUsing(codeValidator)

    const result = await checkCode(staff, code)
    if (!result.ok) {
      const message =
        result.reason === 'blocked'
          ? ctx.i18n.t('two_factor.errors.blocked', { minutes: result.minutes })
          : ctx.i18n.t('two_factor.errors.wrong_code')
      return backWithFieldError(ctx, TWO_FACTOR_CHALLENGE_PATH, 'code', message)
    }

    forgetPending(ctx)
    await clearWrongCodes(staff)
    await ctx.auth.use('staff').login(staff)
    // The session counts from the password step, so a cut-off saved
    // while the code was checked still ends it.
    markSignedIn(ctx, at)
    return ctx.response.redirect().toPath('/')
  }

  /**
   * The staff member waiting for a code and when their password step
   * began, when they still may sign in with one.
   */
  async #pending(ctx: HttpContext) {
    const pending = await pendingSignIn(ctx)
    if (!pending) return null
    const staff = await StaffUser.find(pending.id)
    if (
      !staff ||
      staff.disabledAt ||
      !twoFactorEnabled(staff) ||
      (staff.sessionsValidAfter && pending.at < staff.sessionsValidAfter.toMillis())
    ) {
      forgetPending(ctx)
      return null
    }
    return { staff, at: pending.at }
  }

  #restart(ctx: HttpContext) {
    ctx.session.flash('error', ctx.i18n.t('two_factor.errors.expired'))
    return ctx.response.redirect().toPath('/masuk')
  }
}
