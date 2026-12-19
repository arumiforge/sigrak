import hash from '@adonisjs/core/services/hash'
import type User from '#models/user'

/**
 * The initial password's first-sign-in change (D-611, D-688). An account
 * the operator or Tim SIGRAK made with a username gets an initial
 * password and `users.password_change_required`; until the person sets
 * their own, the auth middleware sends every app. page except this one
 * and Keluar here.
 */
export const FIRST_PASSWORD_PATH = '/akun/kata-sandi-awal'

/** The only app. routes an account with an initial password may open. */
export const FIRST_PASSWORD_ROUTES: ReadonlySet<string> = new Set([
  'app.account.first_password.show',
  'app.account.first_password.update',
  'app.logout',
])

export class SameAsInitialPasswordError extends Error {}

/**
 * Replaces the initial password and clears the flag. The new one must
 * differ from the initial one (the validator has checked the policy).
 * The caller keeps its own session (`keepSignedIn`); every other
 * session of the account ends, since its password stamp no longer
 * matches (app/accounts/user_sessions.ts, as D-678).
 */
export async function setFirstPassword(user: User, password: string) {
  if (await hash.verify(user.password, password)) {
    throw new SameAsInitialPasswordError()
  }
  user.password = password
  user.passwordChangeRequired = false
  await user.save()
}
