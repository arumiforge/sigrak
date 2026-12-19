import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { settings } from '#configuration/settings'
import { hashToken } from '#accounts/tokens'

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

/**
 * Username suggestions and checks on a WhatsApp invitation link (D-688,
 * D-479), apart from accepting so typing never uses up the acceptance
 * budget: per link (the token's hash, so the token itself is never a
 * key), `limits.username_check_per_account` a minute like the
 * operator's checks; per IP, `limits.invitation_username_per_ip` a
 * minute as a loose flood brake for a school behind one IP.
 */
export const invitationUsernameThrottle = limiter.define(
  'invitation_username',
  async (ctx: HttpContext) =>
    limiter
      .allowRequests(await settings.get<number>('limits.username_check_per_account'))
      .every('1 minute')
      .usingKey(`invitation_username_${hashToken(String(ctx.params.token))}`)
      .limitExceeded((error) => {
        error.setMessage(ctx.i18n.t('auth.throttle', { minutes: 1 }))
      })
)

export const invitationUsernameIpThrottle = perIp('invitation_username')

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

/**
 * Per-account limits of the account pages (RS-92, D-479): keyed on the
 * signed-in school user or staff member, so a school behind one IP
 * never shares a budget. Each is a setting:
 *
 * - `limits.username_check_per_account` (a count a minute): username
 *   suggestions and availability checks, typed as the operator writes;
 * - `limits.account_changes_per_account` (requests in a window):
 *   making accounts (any way), sending invitations again and resets;
 * - `limits.first_password_per_account` (requests in a window): the
 *   first-sign-in password change, so an initial password cannot be
 *   used to try passwords against the common-password list endlessly.
 */
function accountKey(ctx: HttpContext) {
  const user = ctx.auth.user as { id: number } | undefined
  return user ? `${ctx.auth.authenticatedViaGuard}_${user.id}` : `ip_${ctx.request.ip()}`
}

export const usernameCheckThrottle = limiter.define('username_check', async (ctx: HttpContext) =>
  limiter
    .allowRequests(await settings.get<number>('limits.username_check_per_account'))
    .every('1 minute')
    .usingKey(`username_check_${accountKey(ctx)}`)
    .limitExceeded((error) => {
      error.setMessage(ctx.i18n.t('auth.throttle', { minutes: 1 }))
    })
)

function perAccountWindow(name: string) {
  return limiter.define(name, async (ctx: HttpContext) => {
    const { requests, window } = await settings.get<{ requests: number; window: number }>(
      `limits.${name}_per_account`
    )
    return limiter
      .allowRequests(requests)
      .every(`${window} minutes`)
      .usingKey(`${name}_${accountKey(ctx)}`)
      .limitExceeded((error) => {
        error.setMessage(ctx.i18n.t('auth.throttle', { minutes: window }))
      })
  })
}

export const accountChangesThrottle = perAccountWindow('account_changes')

export const firstPasswordThrottle = perAccountWindow('first_password')
