import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { schoolLoginValidator } from '#validators/auth'
import { signInUser } from '#accounts/user_sessions'
import { FIRST_PASSWORD_PATH } from '#accounts/first_password'
import { attemptLogin, backWithError } from '#services/login_attempts'
import { Turnstile, TURNSTILE_FIELD, turnstileProblem } from '#services/turnstile'

/**
 * Sign-in for school users on app.: one field takes an email or a
 * username (D-688).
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
    const problem = await turnstileProblem(ctx, 'app')
    if (problem) {
      ctx.session.flashExcept(['password', '_csrf', TURNSTILE_FIELD])
      ctx.session.flash('inputErrorsBag', { turnstile: [problem] })
      return ctx.response.redirect().toPath('/masuk')
    }
    const { login, password } = await ctx.request.validateUsing(schoolLoginValidator)

    // One neutral answer for an unknown account and a wrong password. Failures are counted
    // per account and IP (D-183, D-479): an account's email and username share one budget;
    // an identifier without an account is counted on its own, as it was typed.
    const known = await User.findForAuth(['email', 'username'], login)
    const result = await attemptLogin(
      ctx,
      'app',
      login,
      'login',
      ctx.i18n.t('auth.failed_login'),
      () => User.verifyCredentials(login, password).catch(() => null),
      known?.id ?? null
    )
    if (!result.ok) {
      return backWithError(ctx, result.field, result.message)
    }

    await signInUser(ctx, result.account)
    // An initial password goes to its change page first (auth middleware, D-611).
    return ctx.response
      .redirect()
      .toPath(result.account.passwordChangeRequired ? FIRST_PASSWORD_PATH : '/kalender')
  }

  async destroy({ auth, inertia, response, session, i18n }: HttpContext) {
    await auth.use('web').logout()
    // Drops the key of encrypted history entries, such as a once-shown password (app/accounts/once_shown.ts).
    inertia.clearHistory()
    session.flash('success', i18n.t('common.toasts.signed_out'))
    return response.redirect().toPath('/masuk')
  }
}
