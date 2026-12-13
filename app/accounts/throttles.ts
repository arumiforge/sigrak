import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { settings } from '#configuration/settings'

/**
 * Loose per-IP limits on the forms that work without a session (D-183):
 * a whole school, or a training of 300 teachers, shares one public IP
 * (D-479), so these are flood brakes, not per-person limits. Sign-in
 * keeps its own limits (start/limiter.ts, app/services/login_attempts.ts).
 * Each count is a setting (`limits.<name>_per_ip`, RS-73), read on every
 * request from the process cache.
 */
function perIp(name: string) {
  return limiter.define(name, async (ctx: HttpContext) =>
    limiter
      .allowRequests(await settings.get<number>(`limits.${name}_per_ip`))
      .every('1 minute')
      .usingKey(`${name}_${ctx.request.ip()}`)
      .limitExceeded((error) => {
        error.setMessage(ctx.i18n.t('auth.throttle', { minutes: 1 }))
      })
  )
}

/** "Lupa kata sandi" requests (D-183 had 5; raised for a shared IP, D-479). */
export const resetLinkThrottle = perIp('reset_link')

/** New password from a reset link. */
export const resetPasswordThrottle = perIp('reset_password')

/**
 * Self sign-up: a training where every teacher signs up at once. Also
 * the early-access application on the same path (RS-32), which adds a
 * per-email limit in its service.
 */
export const signUpThrottle = perIp('sign_up')

/** Accepting an invitation: the operator invites the whole school at once. */
export const invitationThrottle = perIp('invitation_accept')

/** The NPSN lookup on the application and invitation forms (RS-32). */
export const npsnLookupThrottle = perIp('npsn_lookup')

/** Using an early-access invitation (RS-32). */
export const earlyAccessInvitationThrottle = perIp('early_access_invitation')

/** Using a sign-up confirmation link (D-469). */
export const confirmEmailThrottle = perIp('confirm_email')

/**
 * Sending the confirmation link again from Akun: 3 per 10 minutes per
 * account by default (D-469, `limits.resend_confirmation_per_account`),
 * so a mailbox is not flooded.
 */
export const resendConfirmationThrottle = limiter.define(
  'resend_confirmation',
  async (ctx: HttpContext) => {
    const { requests, window } = await settings.get<{ requests: number; window: number }>(
      'limits.resend_confirmation_per_account'
    )
    return limiter
      .allowRequests(requests)
      .every(`${window} minutes`)
      .usingKey(`resend_confirmation_${ctx.auth.use('web').user?.id ?? ctx.request.ip()}`)
      .limitExceeded((error) => {
        error.setMessage(ctx.i18n.t('auth.confirm.resend_throttle', { minutes: window }))
      })
  }
)
