import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { errors } from '@adonisjs/auth'
import type { Authenticators } from '@adonisjs/auth/types'
import StaffUser from '#models/staff_user'
import User from '#models/user'
import { signOutIfEnded } from '#accounts/user_sessions'
import { FIRST_PASSWORD_PATH, FIRST_PASSWORD_ROUTES } from '#accounts/first_password'
import { loadStaffAccess } from '#staff/access'
import { twoFactorEnabled, twoFactorRequired } from '#staff/two_factor'
import { TWO_FACTOR_ENROL_PATH } from '#staff/two_factor_session'
import { sessionStillValid } from '#staff/staff_sessions'

/**
 * Denies unauthenticated requests and sends them to the login page of
 * the same host. Each host's routes pass exactly one guard.
 *
 * On admin. it also loads the staff member's roles and scopes once for
 * the request (app/staff/access.ts), signs out an account that was
 * disabled while its session was open or whose sessions were ended by a
 * 2FA reset or a password set through a link (D-482, D-678), and sends
 * an owner or admin without 2FA to the enrolment page before any other
 * page (R2-02).
 *
 * On app. it signs out a school session whose password changed since it
 * signed in, or that reached `security.session_max_days.app` (D-612,
 * app/accounts/user_sessions.ts), and sends an account that still has
 * its initial password to the change page before any other page
 * (D-611, app/accounts/first_password.ts).
 *
 * The visit's query never goes along to the login or first-password
 * page: it can hold a pupil's name (`/murid?cari=`), which the web
 * server's log leaves out only for /murid (D-694). config/app.ts
 * forwards queries on every redirect, so these clear it.
 */
export default class AuthMiddleware {
  redirectTo = '/masuk'

  async handle(ctx: HttpContext, next: NextFn, options: { guard: keyof Authenticators }) {
    try {
      await ctx.auth.authenticateUsing([options.guard], { loginRoute: this.redirectTo })
    } catch (error) {
      if (!(error instanceof errors.E_UNAUTHORIZED_ACCESS) || !wantsPage(ctx)) throw error
      // Instead of the library's redirect, which forwards the query and keeps the full
      // address and the input in the session. Sign-in always lands on the area's home.
      // The session may have just expired in a tab that showed pupil data: drop the key of
      // its encrypted history entries, as signOutIfEnded does (app/accounts/once_shown.ts).
      ctx.inertia.clearHistory()
      ctx.session.flash('error', error.getResponseMessage(error, ctx))
      return ctx.response.redirect().clearQs().toPath(this.redirectTo)
    }
    const user = ctx.auth.user
    if (user instanceof StaffUser) {
      if (user.disabledAt) {
        await ctx.auth.use('staff').logout()
        ctx.session.flash('error', ctx.i18n.t('auth.staff_disabled'))
        return ctx.response.redirect().toPath(this.redirectTo)
      }
      if (!sessionStillValid(ctx, user)) {
        await ctx.auth.use('staff').logout()
        ctx.session.flash('error', ctx.i18n.t('auth.staff_signed_out'))
        return ctx.response.redirect().toPath(this.redirectTo)
      }
      await loadStaffAccess(user)
      if (
        !twoFactorEnabled(user) &&
        (await twoFactorRequired(user)) &&
        !ENROLMENT_ROUTES.has(ctx.route?.name ?? '')
      ) {
        return ctx.response.redirect().toPath(TWO_FACTOR_ENROL_PATH)
      }
    } else if (user instanceof User) {
      if (await signOutIfEnded(ctx, user)) {
        return ctx.response.redirect().clearQs().toPath(this.redirectTo)
      }
      if (user.passwordChangeRequired && !FIRST_PASSWORD_ROUTES.has(ctx.route?.name ?? '')) {
        return ctx.response.redirect().clearQs().toPath(FIRST_PASSWORD_PATH)
      }
    }
    return next()
  }
}

/** A page visit, as the auth library tells it apart from a fetch that gets a JSON 401. */
function wantsPage(ctx: HttpContext) {
  const type = ctx.request.accepts(['html', 'application/vnd.api+json', 'json'])
  return type === 'html' || type === null
}

/**
 * The only admin. routes an owner or admin without 2FA may open
 * (D-343): the enrolment page, its form and Keluar.
 */
const ENROLMENT_ROUTES = new Set([
  'admin.two_factor.edit',
  'admin.two_factor.confirm',
  'admin.logout',
])
