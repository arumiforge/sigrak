import type { HttpContext } from '@adonisjs/core/http'
import { backWithFieldError, schoolUser } from '#accounts/http'
import {
  FIRST_PASSWORD_PATH,
  SameAsInitialPasswordError,
  setFirstPassword,
} from '#accounts/first_password'
import { keepSignedIn } from '#accounts/user_sessions'
import { logSystemActivity } from '#accounts/activity_log'
import { firstPasswordValidator } from '#validators/accounts'

/**
 * Ganti kata sandi awal (D-611): the page an account with an initial
 * password sees after signing in, before any other page. Saving is
 * limited per account (`limits.first_password_per_account`) and logged.
 */
export default class FirstPasswordController {
  async show(ctx: HttpContext) {
    const user = schoolUser(ctx)
    if (!user.passwordChangeRequired) return ctx.response.redirect().toPath('/')
    return ctx.inertia.render('auth/first_password', {
      name: user.name,
      username: user.username,
    })
  }

  async update(ctx: HttpContext) {
    const user = schoolUser(ctx)
    if (!user.passwordChangeRequired) return ctx.response.redirect().toPath('/')
    const { password } = await ctx.request.validateUsing(firstPasswordValidator)
    try {
      await setFirstPassword(user, password)
    } catch (error) {
      if (!(error instanceof SameAsInitialPasswordError)) throw error
      return backWithFieldError(
        ctx,
        FIRST_PASSWORD_PATH,
        'password',
        ctx.i18n.t('auth.first_password.same_as_current')
      )
    }
    keepSignedIn(ctx, user)
    // Ids only (never the password): the account replaced its initial password.
    await logSystemActivity('account.first_password', 'user', user.id, {})
    ctx.session.flash('success', ctx.i18n.t('auth.first_password.done'))
    return ctx.response.redirect().toPath('/')
  }
}
