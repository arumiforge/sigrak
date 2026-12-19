import db from '@adonisjs/lucid/services/db'
import { messageTemplates } from '#configuration/templates/resolver'
import limiter from '@adonisjs/limiter/services/main'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { areaUrl } from '#config/hosts'
import PasswordResetToken from '#models/password_reset_token'
import User from '#models/user'
import PasswordResetMail from '#mails/password_reset_mail'
import { hashToken, newToken, TOKEN_PATTERN, tokenMatches } from '#accounts/tokens'
import { normalizeEmail } from '#accounts/invitations'
import { spendConfirmationLinks } from '#accounts/email_confirmation'
import { settings } from '#configuration/settings'

/**
 * "Lupa kata sandi" for school users (D-183). The request gets the same
 * answer whether or not the email has an account, and whether or not a
 * mail went out (see mayMailReset). An account without an email is
 * reset by the operator or Tim SIGRAK instead (D-688). A link works once,
 * for 60 minutes by default (`accounts.password_reset_valid_minutes`);
 * asking again replaces the open link. Using a link
 * also marks the email as verified, since only its reader has it.
 */
/**
 * Reset mails per account: the per-IP limit is loose because schools
 * share one IP (D-479), so a mailbox is protected here. Requests over
 * the limit get the same neutral answer and send nothing. 3 per 15
 * minutes by default (`limits.reset_mails_per_account`, Pemilik only).
 */
async function resetMails() {
  const { requests, window } = await settings.get<{ requests: number; window: number }>(
    'limits.reset_mails_per_account'
  )
  return limiter.use({ requests, duration: `${window} minutes` })
}

export async function requestPasswordReset(email: string) {
  const user = await User.query()
    .whereRaw('lower(email) = ?', [normalizeEmail(email)])
    .first()
  if (!user || !mayMailReset(user)) return

  const limit = await resetMails()
  await limit.attempt(`reset_mail_${user.id}`, () => sendResetLink(user))
}

/**
 * Whether a reset link may go to the account's email. A username
 * account's email is optional and typed by whoever made the account
 * (D-688), so it gets links only once confirmed; an account without a
 * username signed up or was invited with that email, and its reset
 * link is also how an unconfirmed address gets confirmed (D-469).
 */
function mayMailReset(user: User): user is User & { email: string } {
  if (user.email === null) return false
  return user.emailVerifiedAt !== null || user.username === null
}

/**
 * A new reset link for the account (only its hash is stored), replacing
 * any open one. Written in `client`'s transaction when given (an
 * operator or console reset), else in its own.
 */
export async function issueResetLink(
  user: User,
  client?: TransactionClientContract
): Promise<{ token: string; url: string; expiresAt: DateTime }> {
  const { token, hash } = newToken()
  const minutes = await settings.get<number>('accounts.password_reset_valid_minutes')
  const expiresAt = DateTime.now().plus({ minutes })
  const write = async (trx: TransactionClientContract) => {
    await PasswordResetToken.query({ client: trx }).where('user_id', user.id).delete()
    await PasswordResetToken.create(
      { userId: user.id, tokenHash: hash, expiresAt },
      { client: trx }
    )
  }
  if (client) await write(client)
  else await db.transaction(write)
  return { token, url: areaUrl('app', `/kata-sandi-baru/${token}`), expiresAt }
}

async function sendResetLink(user: User & { email: string }) {
  const { url, expiresAt } = await issueResetLink(user)

  await mail.sendLater(
    new PasswordResetMail(
      {
        email: user.email,
        name: user.name,
        url,
        expiresAt,
      },
      await messageTemplates.writerFor(null)
    )
  )
}

/**
 * The user a valid reset link belongs to, or null (unknown, used or
 * expired: one neutral answer).
 */
export async function findResetUser(token: string): Promise<User | null> {
  if (!TOKEN_PATTERN.test(token)) return null
  const row = await PasswordResetToken.query()
    .where('token_hash', hashToken(token))
    .where('expires_at', '>', DateTime.now().toSQL()!)
    .preload('user')
    .first()
  return row && tokenMatches(token, row.tokenHash) ? row.user : null
}

/**
 * Sets the new password and spends the link. Returns the user, or null
 * when the link is no longer valid.
 */
export async function resetPassword(token: string, password: string): Promise<User | null> {
  if (!TOKEN_PATTERN.test(token)) return null
  return db.transaction(async (trx) => {
    const row = await PasswordResetToken.query({ client: trx })
      .where('token_hash', hashToken(token))
      .forUpdate()
      .first()
    if (!row || !tokenMatches(token, row.tokenHash) || row.expiresAt <= DateTime.now()) {
      return null
    }
    const user = await User.findOrFail(row.userId, { client: trx })
    user.password = password
    // The person chose this password: no first-sign-in change (D-611).
    user.passwordChangeRequired = false
    // A mailed link confirms the email (D-469). A username account's link reaches it by mail only
    // once its email is confirmed (mayMailReset); otherwise it came through WhatsApp (D-688).
    if (user.username === null) user.emailVerifiedAt = user.emailVerifiedAt ?? DateTime.now()
    await user.save()
    await row.delete()
    if (user.emailVerifiedAt) await spendConfirmationLinks(user.id, trx)
    return user
  })
}
