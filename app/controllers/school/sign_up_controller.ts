import type { HttpContext } from '@adonisjs/core/http'
import { EmailTakenError } from '#accounts/errors'
import { backWithFieldError } from '#accounts/http'
import { signUp } from '#accounts/sign_up'
import { signUpValidator } from '#validators/accounts'
import { Turnstile, turnstileProblem } from '#services/turnstile'
import { backWithErrors } from '#early_access/http'
import { earlyAccessEnabled } from '#early_access/settings'
import { requireFeature } from '#configuration/features/http'
import ApplyController from '#early_access/controllers/apply_controller'
import { signInUser } from '#accounts/user_sessions'

/**
 * Daftar (D-459): a teacher signs up alone and starts the trial. The
 * public "Coba gratis" button on sigrak.com leads here. While early
 * access is on (D-498), the same path is the beta application instead
 * (app/early_access/controllers/apply_controller.ts).
 *
 * The instant sign-up is guarded by the same Turnstile check as /masuk
 * and the beta application (D-504): the console switch and keys,
 * checked on the server before anything else.
 *
 * The switch `features.self_sign_up` (RS-74, D-576) closes the instant
 * sign-up: off, the page answers 404 (the beta application, while
 * early access is on, stays open).
 */
const SWITCH = 'features.self_sign_up'

export default class SignUpController {
  async create(ctx: HttpContext) {
    if (await earlyAccessEnabled()) return new ApplyController().create(ctx)
    await requireFeature(ctx, SWITCH)
    return ctx.inertia.render('auth/sign_up', { turnstile: await Turnstile.widget() })
  }

  async store(ctx: HttpContext) {
    if (await earlyAccessEnabled()) return new ApplyController().store(ctx)
    await requireFeature(ctx, SWITCH)
    const problem = await turnstileProblem(ctx)
    if (problem) return backWithErrors(ctx, '/daftar', { turnstile: problem })
    const data = await ctx.request.validateUsing(signUpValidator)
    try {
      const user = await signUp(data)
      await signInUser(ctx, user)
    } catch (error) {
      if (!(error instanceof EmailTakenError)) throw error
      return backWithFieldError(ctx, '/daftar', 'email', ctx.i18n.t('auth.sign_up.email_taken'))
    }
    ctx.session.flash('success', ctx.i18n.t('auth.sign_up.welcome'))
    return ctx.response.redirect().toPath('/akun')
  }
}
