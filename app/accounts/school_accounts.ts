import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import mail from '@adonisjs/mail/services/main'
import logger from '@adonisjs/core/services/logger'
import { randomBytes } from 'node:crypto'
import { areaUrl } from '#config/hosts'
import type Invitation from '#models/invitation'
import type School from '#models/school'
import SchoolMembership, { type MembershipRole } from '#models/school_membership'
import type User from '#models/user'
import { settings } from '#configuration/settings'
import { messageTemplates } from '#configuration/templates/resolver'
import { SchoolContext } from '#tenancy/school_context'
import { ACCOUNT_CREATION_METHODS, type AccountCreationMethod } from '#accounts/creation_methods'
import { generateInitialPassword } from '#accounts/initial_password'
import { createUsernameUser, linkExpiryText, type WhatsAppLink } from '#accounts/invitations'
import { issueResetLink } from '#accounts/password_reset'
import { whatsAppUrl } from '#accounts/phone'
import PasswordResetNoticeMail from '#mails/password_reset_notice_mail'
import {
  CreationMethodNotAllowedError,
  PrincipalTakenError,
  ResetNotAllowedError,
} from '#accounts/errors'

/**
 * School accounts the operator (teachers) or Tim SIGRAK (any role) makes
 * and resets (D-611, D-688):
 *
 * - **Allowed ways:** `accounts.creation_methods` of the school decides
 *   which of the email invitation, WhatsApp link and username with an
 *   initial password the Guru page and the console offer; the server
 *   refuses the others (`assertCreationMethod`).
 * - **Username with an initial password:** the app makes the password
 *   (app/accounts/initial_password.ts); only its hash is stored, the
 *   plain text goes back once to the page that made it and is never
 *   logged. The account must change it at the first sign-in; its
 *   membership is active at once.
 * - **Resets:** a new initial password, or a set-password link sent
 *   from the resetter's own WhatsApp. Either way the old password stops
 *   working and every session of the account ends (its password stamp
 *   changes, app/accounts/user_sessions.ts). The operator resets only an
 *   account whose every active membership is in the operator's school
 *   and holds no principal or operator role; Tim SIGRAK resets any
 *   account from the console. A confirmed email gets a notice of the
 *   reset (`mailResetNotice`).
 *
 * Writes run in the caller's transaction: a tenant transaction of the
 * school (operator) or a staff transaction (console).
 */

function openTransaction(): TransactionClientContract {
  const trx = SchoolContext.current()?.trx
  if (!trx) throw new Error('School accounts are written inside a tenant or staff transaction')
  return trx
}

/** The ways this school allows, in the fixed order (read in the open transaction). */
export async function allowedCreationMethods(schoolId: number): Promise<AccountCreationMethod[]> {
  const value = await settings.get<string[]>('accounts.creation_methods', { schoolId })
  return ACCOUNT_CREATION_METHODS.filter((method) => value.includes(method))
}

export async function assertCreationMethod(schoolId: number, method: AccountCreationMethod) {
  const allowed = await allowedCreationMethods(schoolId)
  if (!allowed.includes(method)) throw new CreationMethodNotAllowedError()
}

/** The way an invitation was made, as `accounts.creation_methods` names it. */
export function creationMethodOf(invitation: Pick<Invitation, 'channel'>): AccountCreationMethod {
  return invitation.channel === 'whatsapp' ? 'whatsapp_link' : 'email_invitation'
}

/** The once-shown result of making or resetting an account with an initial password. */
export type IssuedPassword = {
  name: string
  username: string | null
  email: string | null
  /** Plain text, shown once; never stored or logged. */
  password: string
  loginUrl: string
}

/**
 * A username account with an initial password and an active membership
 * of `role` in `school`. An optional email is saved unconfirmed; the
 * caller mails the confirmation link after commit.
 */
export async function createUsernameAccount(input: {
  school: School
  role: MembershipRole
  name: string
  username: string
  /** Optional; an empty form field arrives as undefined. */
  email?: string | null
}): Promise<{ user: User; membership: SchoolMembership; issued: IssuedPassword }> {
  const trx = openTransaction()
  if (input.role === 'principal') {
    const principal = await trx
      .from('school_memberships')
      .where({ school_id: input.school.id, role: 'principal', status: 'active' })
      .first()
    if (principal) throw new PrincipalTakenError()
  }
  const password = generateInitialPassword()
  const now = DateTime.now()
  const user = await createUsernameUser(trx, {
    name: input.name,
    username: input.username,
    email: input.email ?? null,
    password,
    passwordChangeRequired: true,
  })
  user.useTransaction(trx)
  user.trialStartedAt = now
  await user.save()
  const membership = await SchoolMembership.create(
    {
      schoolId: input.school.id,
      userId: user.id,
      role: input.role,
      status: 'active',
      startedOn: now,
    },
    { client: trx }
  )
  return { user, membership, issued: issuedFor(user, password) }
}

function issuedFor(user: User, password: string): IssuedPassword {
  return {
    name: user.name,
    username: user.username,
    email: user.email,
    password,
    loginUrl: areaUrl('app', '/masuk'),
  }
}

/**
 * Whether the operator of `schoolId` may reset this account (D-688):
 * an active teacher of the school, with no active membership in another
 * school and no principal or operator role. Added roles (Guru piket,
 * Wakil kepala, Guru BK) never block it; a Guru BK's reset is logged for
 * the principal (D-691). Run in a tenant
 * transaction whose user is the account (`tenantTransaction(…, {
 * schoolId, userId: target })`), so row-level security shows the
 * account's memberships in every school and nothing else of them.
 */
export async function operatorMayReset(
  trx: TransactionClientContract,
  schoolId: number,
  userId: number
) {
  const rows = (await trx
    .from('school_memberships')
    .where('user_id', userId)
    .where('status', 'active')
    .select('school_id', 'role')) as { school_id: number; role: MembershipRole }[]
  const isTeacherHere = rows.some(
    (row) => Number(row.school_id) === schoolId && row.role === 'teacher'
  )
  return (
    isTeacherHere &&
    rows.every(
      (row) =>
        Number(row.school_id) === schoolId && row.role !== 'principal' && row.role !== 'operator'
    )
  )
}

export type ResetResult =
  | { kind: 'initial_password'; issued: IssuedPassword }
  | { kind: 'whatsapp_link'; token: string; url: string; expiresAt: DateTime }

/**
 * Resets the account's password in the open transaction. The old
 * password stops working at once (an initial password, or an unknown
 * random one until the WhatsApp link is used), so every session of the
 * account ends on its next request.
 */
export async function resetAccountPassword(
  user: User,
  kind: 'initial_password' | 'whatsapp_link'
): Promise<ResetResult> {
  const trx = openTransaction()
  user.useTransaction(trx)
  if (kind === 'initial_password') {
    const password = generateInitialPassword()
    user.password = password
    user.passwordChangeRequired = true
    await user.save()
    return { kind, issued: issuedFor(user, password) }
  }
  user.password = randomBytes(32).toString('base64url')
  user.passwordChangeRequired = false
  await user.save()
  const link = await issueResetLink(user, trx)
  return { kind, ...link }
}

/** The once-shown WhatsApp set-password link and message, built after the reset has committed. */
export async function whatsAppPasswordLink(input: {
  user: User
  whatsapp: string
  url: string
  expiresAt: DateTime
  schoolId: number | null
}): Promise<WhatsAppLink> {
  const writer = await messageTemplates.writerFor(input.schoolId)
  const message = writer.whatsAppText('whatsapp.password_link', {
    nama: input.user.name,
    tautan: input.url,
    batas_waktu: await linkExpiryText(input.expiresAt),
  })
  return { url: input.url, message, waUrl: whatsAppUrl(input.whatsapp, message)! }
}

/** Who reset a password (D-688): the operator of a school, or Tim SIGRAK from the console. */
export type ResetBy = { by: 'operator'; schoolId: number; schoolName: string } | { by: 'staff' }

/**
 * Queues the notice of a reset (D-183, D-688) to the account's email
 * when it is confirmed: who reset it and when, and whom to contact when
 * it was unexpected; never the new password or link. An unconfirmed
 * address may be mistyped (D-688), so it gets nothing. Call after the
 * reset has committed. True when a mail was queued.
 *
 * The reset has already happened, so a queue that fails is logged
 * (without the address or name) and the caller carries on: the
 * once-shown password or link is still flashed.
 */
export async function mailResetNotice(user: User, resetBy: ResetBy, at: DateTime) {
  if (user.email === null || user.emailVerifiedAt === null) return false
  try {
    await queueResetNotice(user, user.email, resetBy, at)
    return true
  } catch (error) {
    logger.error(
      { userId: user.id, by: resetBy.by, error: error instanceof Error ? error.name : 'unknown' },
      'Password reset notice could not be queued'
    )
    return false
  }
}

async function queueResetNotice(user: User, email: string, resetBy: ResetBy, at: DateTime) {
  const writer = await messageTemplates.writerFor(
    resetBy.by === 'operator' ? resetBy.schoolId : null
  )
  const by =
    resetBy.by === 'operator'
      ? writer.t('configuration.templates.email.by.operator', { school: resetBy.schoolName })
      : writer.t('configuration.templates.email.by.staff')
  await mail.sendLater(
    new PasswordResetNoticeMail(
      { email, name: user.name, by, at: await linkExpiryText(at) },
      writer
    )
  )
}

/** Throws ResetNotAllowedError unless `operatorMayReset`. */
export async function assertOperatorMayReset(
  trx: TransactionClientContract,
  schoolId: number,
  userId: number
) {
  if (!(await operatorMayReset(trx, schoolId, userId))) throw new ResetNotAllowedError()
}
