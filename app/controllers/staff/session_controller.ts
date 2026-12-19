import type { HttpContext } from '@adonisjs/core/http'
import StaffUser from '#models/staff_user'
import { emailLoginValidator } from '#validators/auth'
import { attemptLogin, backWithError } from '#services/login_attempts'
import { Turnstile, TURNSTILE_FIELD, turnstileProblem } from '#services/turnstile'
import { twoFactorEnabled } from '#staff/two_factor'
import { rememberPending, TWO_FACTOR_CHALLENGE_PATH } from '#staff/two_factor_session'
import { markSignedIn } from '#staff/staff_sessions'

/**
 * Sign-in for Tim SIGRAK staff on admin. With 2FA on, a right password
 * leads to the code step (app/staff/controllers/
 * two_factor_challenge_controller.ts, D-343).
 */
export default class SessionController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {
      kind: 'email' as const,
      turnstile: await Turnstile.widget(),
    })
  }

  async store(ctx: HttpContext) {
    // Turnstile first (D-502): a failed check never counts as a wrong password.
    const problem = await turnstileProblem(ctx, 'admin')
    if (problem) {
      ctx.session.flashExcept(['password', '_csrf', TURNSTILE_FIELD])
      ctx.session.flash('inputErrorsBag', { turnstile: [problem] })
      return ctx.response.redirect().toPath('/masuk')
    }
    const { email, password } = await ctx.request.validateUsing(emailLoginValidator)

    // Taken before the password check: a sign-in that read the old
    // password before a cut-off counts as older than it (D-678, D-482).
    const startedAt = Date.now()
    const result = await attemptLogin(ctx, 'admin', email, 'email', ctx.i18n.t('auth.failed'), () =>
      StaffUser.verifyCredentials(email, password).catch(() => null)
    )
    if (!result.ok) {
      return backWithError(ctx, result.field, result.message)
    }
    // A disabled account (R2-01) keeps its password but cannot sign in.
    if (result.account.disabledAt) {
      return backWithError(ctx, 'email', ctx.i18n.t('auth.staff_disabled'))
    }

    // With 2FA on, the password only opens the code step (R2-02, D-343).
    if (twoFactorEnabled(result.account)) {
      rememberPending(ctx, result.account.id, startedAt)
      return ctx.response.redirect().toPath(TWO_FACTOR_CHALLENGE_PATH)
    }

    await ctx.auth.use('staff').login(result.account)
    markSignedIn(ctx, startedAt)
    return ctx.response.redirect().toPath('/')
  }

  async destroy({ auth, inertia, response, session, i18n }: HttpContext) {
    await auth.use('staff').logout()
    // Drops the key of encrypted history entries, such as a once-shown password (app/accounts/once_shown.ts).
    inertia.clearHistory()
    session.flash('success', i18n.t('common.toasts.signed_out'))
    return response.redirect().toPath('/masuk')
  }
}
