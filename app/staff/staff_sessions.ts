import type { HttpContext } from '@adonisjs/core/http'
import type StaffUser from '#models/staff_user'

/**
 * Ending every open session of a staff member (D-482, D-678). A session
 * remembers when it signed in; resetting the staff member's 2FA, or a
 * password set through a set-password link, sets
 * `staff_users.sessions_valid_after`, and the auth middleware signs out
 * every session that signed in before it. A session from before this
 * change has no sign-in time and counts as older.
 */
const SIGNED_IN_KEY = 'staff_signed_in_at'

/**
 * Call right after `auth.use('staff').login(...)`. `at` is when the
 * sign-in began, taken before the password check: a sign-in that read
 * the old password before a cut-off then counts as older than it,
 * however long the check took.
 */
export function markSignedIn(ctx: HttpContext, at = Date.now()) {
  ctx.session.put(SIGNED_IN_KEY, at)
}

/** Whether this request's session is still valid for the staff member. */
export function sessionStillValid(ctx: HttpContext, staff: StaffUser) {
  if (!staff.sessionsValidAfter) return true
  const signedInAt = ctx.session.get(SIGNED_IN_KEY) as number | undefined
  return typeof signedInAt === 'number' && signedInAt >= staff.sessionsValidAfter.toMillis()
}
