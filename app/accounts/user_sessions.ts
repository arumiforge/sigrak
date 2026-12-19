import { createHmac, timingSafeEqual } from 'node:crypto'
import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
import { settings } from '#configuration/settings'
import type User from '#models/user'

/**
 * Sessions of school accounts on app. (D-612, D-678).
 *
 * - **Absolute limit:** a session remembers when it signed in and ends
 *   `security.session_max_days.app` days later (default 7), however
 *   active it is; the idle limit is the session cookie's own age
 *   (`security.session_minutes.app`, config/session.ts).
 * - **Password changes:** a session keeps a stamp of the password it
 *   signed in with (an HMAC of the stored hash under APP_KEY, so the
 *   hash never sits in the session). Any password change makes the
 *   stamp of every other session stale, and the auth middleware signs
 *   those out; the session that made the change takes the new stamp
 *   (`keepSignedIn`). No column is needed, unlike the staff cut-off
 *   (`staff_users.sessions_valid_after`, app/staff/staff_sessions.ts).
 *
 * A session from before this change has neither value: it takes them on
 * its next request (the sign-in time as that moment).
 */
const SIGNED_IN_KEY = 'user_signed_in_at'
const STAMP_KEY = 'user_password_stamp'

function passwordStamp(user: User): string {
  return createHmac('sha256', env.get('APP_KEY').release())
    .update(`user-password:${user.id}:${user.password}`)
    .digest('base64url')
}

function sameStamp(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/** Signs a school account in on this request and marks the session. */
export async function signInUser(ctx: HttpContext, user: User) {
  await ctx.auth.use('web').login(user)
  ctx.session.put(SIGNED_IN_KEY, Date.now())
  ctx.session.put(STAMP_KEY, passwordStamp(user))
}

/**
 * After this session changed the account's password: it stays signed
 * in with the new stamp, every other session ends on its next request.
 */
export function keepSignedIn(ctx: HttpContext, user: User) {
  ctx.session.put(STAMP_KEY, passwordStamp(user))
}

export type EndedSession = { reason: 'password_changed' } | { reason: 'max_age'; days: number }

/**
 * Why this request's session must end, or null while it is valid.
 * Fills in a missing sign-in time or stamp (sessions from before them).
 */
export async function endedSession(ctx: HttpContext, user: User): Promise<EndedSession | null> {
  const stamp = ctx.session.get(STAMP_KEY) as unknown
  const current = passwordStamp(user)
  if (typeof stamp !== 'string') {
    ctx.session.put(STAMP_KEY, current)
  } else if (!sameStamp(stamp, current)) {
    return { reason: 'password_changed' }
  }

  const signedInAt = ctx.session.get(SIGNED_IN_KEY) as unknown
  if (typeof signedInAt !== 'number') {
    ctx.session.put(SIGNED_IN_KEY, Date.now())
    return null
  }
  const days = await settings.get<number>('security.session_max_days.app')
  if (Date.now() - signedInAt >= days * 24 * 60 * 60 * 1000) {
    return { reason: 'max_age', days }
  }
  return null
}

/**
 * Signs this request's session out when it has ended (`endedSession`),
 * with the reason as the error toast. True when it signed out; the
 * caller then redirects (the auth middleware to /masuk, an invitation
 * link back to itself, D-688).
 */
export async function signOutIfEnded(ctx: HttpContext, user: User): Promise<boolean> {
  const ended = await endedSession(ctx, user)
  if (!ended) return false
  await ctx.auth.use('web').logout()
  // Drops the key of encrypted history entries (app/accounts/once_shown.ts).
  ctx.inertia.clearHistory()
  ctx.session.flash(
    'error',
    ended.reason === 'max_age'
      ? ctx.i18n.t('auth.signed_out_max_age', { days: ended.days })
      : ctx.i18n.t('auth.signed_out_password_changed')
  )
  return true
}
