import db from '@adonisjs/lucid/services/db'
import { messageTemplates } from '#configuration/templates/resolver'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { areaUrl } from '#config/hosts'
import EmailConfirmationToken from '#models/email_confirmation_token'
import Invitation from '#models/invitation'
import School from '#models/school'
import SchoolMembership, { type MembershipRole } from '#models/school_membership'
import type StaffUser from '#models/staff_user'
import User from '#models/user'
import InvitationMail from '#mails/invitation_mail'
import { SchoolContext } from '#tenancy/school_context'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { settings } from '#configuration/settings'
import { hashToken, newToken, TOKEN_PATTERN, tokenMatches } from '#accounts/tokens'
import {
  AlreadyMemberError,
  EmailTakenError,
  InvitationEmailMismatchError,
  InvitationUnavailableError,
  PrincipalTakenError,
  UsernameTakenError,
} from '#accounts/errors'
import { formatDateTimeInZone } from '#services/i18n/format'
import { whatsAppUrl } from '#accounts/phone'
import { usernameAvailable } from '#accounts/usernames'

/**
 * Invitations into a school (D-182):
 *
 * - In the school app only the operator invites, and only teachers.
 *   Tim SIGRAK invites any role from the console.
 * - A link is valid for 7 days by default (`accounts.invitation_valid_days`,
 *   global or the school's own). Sending again to the same school, email
 *   and role renews the open row with a new token.
 * - Accepting with the invited email joins that account to the school:
 *   a new account is made, or an existing one (a teacher who signed up
 *   alone, D-459) keeps everything it owns (see `acceptInvitation`).
 *
 * The functions that write run inside the caller's transaction: a
 * tenant transaction of the school (operator) or a staff transaction
 * (console). Mail is queued only after that transaction commits.
 */
export type Inviter = { user: User } | { staff: StaffUser }

/** What to mail once the invitation is saved. */
export type PendingInvitationMail = {
  invitation: Invitation
  token: string
  schoolName: string
  inviterName: string | null
}

function openTransaction(): TransactionClientContract {
  const trx = SchoolContext.current()?.trx
  if (!trx) {
    throw new Error('Invitations are written inside a tenant or staff transaction')
  }
  return trx
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

async function hasActiveRole(
  trx: TransactionClientContract,
  schoolId: number,
  email: string,
  role: MembershipRole
) {
  const row = await trx
    .from('school_memberships as m')
    .join('users as u', 'u.id', 'm.user_id')
    .where('m.school_id', schoolId)
    .where('m.role', role)
    .where('m.status', 'active')
    .whereRaw('lower(u.email) = ?', [email])
    .first()
  return Boolean(row)
}

async function principalTaken(trx: TransactionClientContract, schoolId: number) {
  const row = await trx
    .from('school_memberships')
    .where('school_id', schoolId)
    .where('role', 'principal')
    .where('status', 'active')
    .first()
  return Boolean(row)
}

/**
 * Creates an invitation, or renews the open one for the same school,
 * email and role with a fresh token and expiry.
 */
export async function inviteToSchool(input: {
  school: School
  email: string
  role: MembershipRole
  inviter: Inviter
}): Promise<PendingInvitationMail> {
  const trx = openTransaction()
  const email = normalizeEmail(input.email)

  if (await hasActiveRole(trx, input.school.id, email, input.role)) {
    throw new AlreadyMemberError()
  }
  if (input.role === 'principal' && (await principalTaken(trx, input.school.id))) {
    throw new PrincipalTakenError()
  }

  const open = await Invitation.query()
    .where('school_id', input.school.id)
    .where('channel', 'email')
    .where('email', email)
    .where('role', input.role)
    .whereNull('accepted_at')
    .forUpdate()
    .first()

  return saveInvitation(open, input, { channel: 'email', email, whatsapp: null, name: null })
}

/**
 * A WhatsApp invitation link (D-688): the operator or Tim SIGRAK sends
 * it from their own WhatsApp, so nothing is mailed. Sending again to
 * the same school, number and role renews the open row with a new
 * token. The number is cleared when the link is used, the row is
 * deleted when it is cancelled, and a link never used is deleted
 * `accounts.whatsapp_invitation_retention_days` (7) days after it
 * expired (UU PDP, app/accounts/invitation_retention.ts).
 */
export async function inviteByWhatsApp(input: {
  school: School
  name: string
  whatsapp: string
  role: MembershipRole
  inviter: Inviter
}): Promise<PendingInvitationMail> {
  const trx = openTransaction()
  if (input.role === 'principal' && (await principalTaken(trx, input.school.id))) {
    throw new PrincipalTakenError()
  }
  const open = await Invitation.query()
    .where('school_id', input.school.id)
    .where('channel', 'whatsapp')
    .where('whatsapp', input.whatsapp)
    .where('role', input.role)
    .whereNull('accepted_at')
    .forUpdate()
    .first()

  return saveInvitation(open, input, {
    channel: 'whatsapp',
    email: null,
    whatsapp: input.whatsapp,
    name: input.name,
  })
}

/** Renews the open row with a new token and expiry, or makes a new one. */
async function saveInvitation(
  open: Invitation | null,
  input: { school: School; role: MembershipRole; inviter: Inviter },
  address: {
    channel: 'email' | 'whatsapp'
    email: string | null
    whatsapp: string | null
    name: string | null
  }
): Promise<PendingInvitationMail> {
  const { token, hash } = newToken()
  const now = DateTime.now()
  const validDays = await settings.get<number>('accounts.invitation_valid_days', {
    schoolId: input.school.id,
  })
  const inviterColumns =
    'user' in input.inviter
      ? { invitedBy: input.inviter.user.id, invitedByStaffId: null }
      : { invitedBy: null, invitedByStaffId: input.inviter.staff.id }

  let invitation = open

  if (invitation) {
    invitation.merge({
      tokenHash: hash,
      expiresAt: now.plus({ days: validDays }),
      sentAt: now,
      sendCount: invitation.sendCount + 1,
      ...(address.name === null ? {} : { name: address.name }),
      ...inviterColumns,
    })
    await invitation.save()
  } else {
    invitation = await Invitation.create({
      schoolId: input.school.id,
      ...address,
      role: input.role,
      tokenHash: hash,
      expiresAt: now.plus({ days: validDays }),
      sentAt: now,
      sendCount: 1,
      ...inviterColumns,
    })
  }

  return {
    invitation,
    token,
    schoolName: input.school.name,
    inviterName: 'user' in input.inviter ? input.inviter.user.name : null,
  }
}

/**
 * Sends an open invitation again: a new token (only the hash is kept,
 * so the old link cannot be re-sent) and a new 7-day expiry.
 */
export async function resendInvitation(
  invitation: Invitation,
  inviter: Inviter
): Promise<PendingInvitationMail> {
  if (invitation.acceptedAt) {
    throw new InvitationUnavailableError()
  }
  const school = await School.findOrFail(invitation.schoolId, { client: openTransaction() })
  if (invitation.channel === 'whatsapp') {
    if (invitation.whatsapp === null) throw new InvitationUnavailableError()
    return inviteByWhatsApp({
      school,
      name: invitation.name ?? '',
      whatsapp: invitation.whatsapp,
      role: invitation.role,
      inviter,
    })
  }
  if (invitation.email === null) throw new InvitationUnavailableError()
  return inviteToSchool({ school, email: invitation.email, role: invitation.role, inviter })
}

/**
 * Cancels an open invitation: the row is deleted, so its link stops
 * working at once. An accepted invitation stays as the record.
 */
export async function cancelInvitation(invitation: Invitation) {
  if (invitation.acceptedAt) {
    throw new InvitationUnavailableError()
  }
  await invitation.delete()
}

/** What the page shows once for a WhatsApp invitation or set-password link (D-688). */
export type WhatsAppLink = {
  /** The link itself, for "Salin tautan". */
  url: string
  /** The prefilled Indonesian message (template `whatsapp.school_invitation` or `whatsapp.password_link`). */
  message: string
  /** `https://wa.me/<number>?text=…`, opened in the operator's own WhatsApp. */
  waUrl: string
}

/**
 * A link's end in a WhatsApp message (`{batas_waktu}`): the time in
 * `locale.timezone` with the zone's name (WIB, WITA or WIT), since the
 * message is read outside SIGRAK.
 */
export async function linkExpiryText(expiresAt: DateTime) {
  const timeZone = await settings.get<string>('locale.timezone')
  return formatDateTimeInZone(expiresAt.toJSDate(), timeZone)
}

/**
 * The link and message of a WhatsApp invitation, built after its
 * transaction has committed. The token lives only in this answer
 * (flashed once to the page that made it); the row keeps its hash.
 */
export async function whatsAppInvitationLink(
  pending: PendingInvitationMail
): Promise<WhatsAppLink> {
  const { invitation } = pending
  const url = areaUrl('app', `/undangan/${pending.token}`)
  const writer = await messageTemplates.writerFor(invitation.schoolId)
  const message = writer.whatsAppText('whatsapp.school_invitation', {
    nama: invitation.name,
    nama_sekolah: pending.schoolName,
    peran: writer.t(`accounts.roles.${invitation.role}`).toLowerCase(),
    tautan: url,
    batas_waktu: await linkExpiryText(invitation.expiresAt),
  })
  return { url, message, waUrl: whatsAppUrl(invitation.whatsapp, message)! }
}

/**
 * Queues the invitation mail (worker-default sends it). Call after the
 * transaction that saved the invitation has committed.
 */
export async function mailInvitation(pending: PendingInvitationMail) {
  // Only email invitations are mailed; a WhatsApp one has no address.
  if (pending.invitation.email === null) return
  await mail.sendLater(
    new InvitationMail(
      {
        email: pending.invitation.email,
        schoolName: pending.schoolName,
        role: pending.invitation.role,
        inviterName: pending.inviterName,
        url: areaUrl('app', `/undangan/${pending.token}`),
        expiresAt: pending.invitation.expiresAt,
      },
      await messageTemplates.writerFor(pending.invitation.schoolId)
    )
  )
}

/**
 * The school of the invitation with this token, or null. Opening a link
 * happens before there is a session or a school, so this asks the
 * narrow SECURITY DEFINER function, which answers only with a school id.
 */
async function schoolIdForToken(token: string): Promise<number | null> {
  if (!TOKEN_PATTERN.test(token)) return null
  const result = await db
    .connection(TENANT_CONNECTION)
    .rawQuery('SELECT invitation_school_id(?) AS school_id', [hashToken(token)])
  const schoolId = result.rows[0]?.school_id
  return schoolId === null || schoolId === undefined ? null : Number(schoolId)
}

export type OpenInvitation = {
  invitation: Invitation
  school: School
  /** The account that already uses the invited email, if any. */
  existingUser: User | null
}

/**
 * Reads an open invitation by its token inside a tenant transaction of
 * its school, or null when the link is unknown, used or expired (the
 * controller shows one neutral page for all three, D-182). `lock`
 * holds the row until the transaction ends (acceptance).
 */
async function readOpenInvitation(
  trx: TransactionClientContract,
  token: string,
  lock = false
): Promise<OpenInvitation | null> {
  const query = Invitation.query().where('token_hash', hashToken(token))
  if (lock) query.forUpdate()
  const invitation = await query.first()
  if (!invitation || !tokenMatches(token, invitation.tokenHash) || invitation.state !== 'open') {
    return null
  }
  const school = await School.findOrFail(invitation.schoolId, { client: trx })
  const existingUser =
    invitation.email === null
      ? null
      : await User.query({ client: trx }).whereRaw('lower(email) = ?', [invitation.email]).first()
  return { invitation, school, existingUser }
}

export async function findOpenInvitation(token: string): Promise<OpenInvitation | null> {
  const schoolId = await schoolIdForToken(token)
  if (schoolId === null) return null
  return tenantTransaction((trx) => readOpenInvitation(trx, token), { schoolId, userId: null })
}

export type AcceptedInvitation = {
  user: User
  membership: SchoolMembership
  school: School
  createdAccount: boolean
}

/**
 * Accepts an invitation, as one transaction in the invited school:
 *
 * - `account: { user }`: the signed-in account (or the one that just
 *   proved its password). Its email must be the invited one.
 * - `account: { name, password }`: a new account with the invited email;
 *   refused when that email already has an account.
 *
 * The membership is created, or an ended one for the same school and
 * role is opened again. The email counts as verified (D-183) and the
 * trial starts if it never did.
 *
 * Ownership rule when an existing account joins (D-459, "without
 * losing documents"): nothing the account owns moves or changes owner.
 * Rows it made without a school (school_id NULL: generations, their
 * steps and AI usage, later documents) stay its own and stay visible to
 * it in every school context through the row-level security rule
 * `school_id IS NULL AND user_id = app_user_id()`; other members of the
 * school, the principal included, do not see them. AI keys belong to
 * the person, never to a school (D-012). Work made after joining, under
 * the school's membership, carries the school's id. Copying older work
 * into the school is a separate, explicit action (open question).
 */
export type NewInvitedAccount =
  { name: string; password: string } | { name: string; username: string; password: string }

export async function acceptInvitation(
  token: string,
  account: { user: User } | NewInvitedAccount
): Promise<AcceptedInvitation> {
  const schoolId = await schoolIdForToken(token)
  if (schoolId === null) throw new InvitationUnavailableError()
  const signedIn = 'user' in account ? account.user : null

  return tenantTransaction(
    async (trx) => {
      const open = await readOpenInvitation(trx, token, true)
      if (!open) throw new InvitationUnavailableError()
      const { invitation, school } = open
      const invitedEmail = invitation.channel === 'email' ? invitation.email : null
      if (invitation.channel === 'email' && invitedEmail === null) {
        throw new InvitationUnavailableError()
      }
      const now = DateTime.now()

      let user: User
      let createdAccount = false
      if (signedIn) {
        // An email link joins only the invited email's account; a WhatsApp link has no address to
        // match, so the account that opens it while signed in joins (the token authorizes, D-182).
        if (
          invitedEmail !== null &&
          (signedIn.email === null || normalizeEmail(signedIn.email) !== invitedEmail)
        ) {
          throw new InvitationEmailMismatchError()
        }
        user = await User.findOrFail(signedIn.id, { client: trx })
      } else if (invitedEmail !== null) {
        if (open.existingUser) throw new EmailTakenError()
        const fresh = account as NewInvitedAccount
        user = await User.create(
          { name: fresh.name, email: invitedEmail, password: fresh.password, nip: null },
          { client: trx }
        )
        createdAccount = true
      } else {
        // A WhatsApp link: the person picks a username (D-688).
        const fresh = account as NewInvitedAccount
        if (!('username' in fresh)) throw new InvitationUnavailableError()
        user = await createUsernameUser(trx, {
          name: fresh.name,
          username: fresh.username,
          email: null,
          password: fresh.password,
          passwordChangeRequired: false,
        })
        createdAccount = true
      }

      user.useTransaction(trx)
      if (invitedEmail !== null) {
        // The link reached this mailbox, so it also confirms the email (D-469).
        user.emailVerifiedAt = user.emailVerifiedAt ?? now
      }
      user.trialStartedAt = user.trialStartedAt ?? now
      await user.save()
      if (invitedEmail !== null) {
        await EmailConfirmationToken.query({ client: trx }).where('user_id', user.id).delete()
      }

      if (invitation.role === 'principal' && (await principalTaken(trx, school.id))) {
        throw new PrincipalTakenError()
      }

      let membership = await SchoolMembership.query({ client: trx })
        .where('school_id', school.id)
        .where('user_id', user.id)
        .where('role', invitation.role)
        .forUpdate()
        .first()
      if (membership && membership.status === 'active') {
        // Already a member with this role (e.g. invited twice): the link still counts as used.
      } else if (membership) {
        membership.useTransaction(trx)
        membership.merge({ status: 'active', startedOn: now, endedOn: null })
        await membership.save()
      } else {
        membership = await SchoolMembership.create(
          {
            schoolId: school.id,
            userId: user.id,
            role: invitation.role,
            status: 'active',
            startedOn: now,
          },
          { client: trx }
        )
      }

      // The number and the typed name are personal data that served their purpose (UU PDP):
      // cleared on acceptance; the account's own name lives on users.name.
      invitation.merge({ acceptedAt: now, acceptedUserId: user.id, whatsapp: null, name: null })
      await invitation.save()

      return { user, membership, school, createdAccount }
    },
    { schoolId, userId: signedIn?.id ?? null }
  )
}

/**
 * A new account with a username (D-688), in the caller's transaction:
 * refused with UsernameTakenError when the name is in use (checked
 * first, and again by the unique `lower(username)` index on insert) or
 * EmailTakenError when an optional email already has an account.
 */
export async function createUsernameUser(
  trx: TransactionClientContract,
  input: {
    name: string
    username: string
    email: string | null
    password: string
    passwordChangeRequired: boolean
  }
): Promise<User> {
  if (!(await usernameAvailable(input.username, trx))) throw new UsernameTakenError()
  if (input.email !== null) {
    const taken = await trx
      .from('users')
      .whereRaw('lower(email) = ?', [normalizeEmail(input.email)])
      .first()
    if (taken) throw new EmailTakenError()
  }
  try {
    return await User.create(
      {
        name: input.name,
        username: input.username,
        email: input.email,
        password: input.password,
        passwordChangeRequired: input.passwordChangeRequired,
        nip: null,
      },
      { client: trx }
    )
  } catch (error) {
    const constraint = (error as { constraint?: string }).constraint
    if (constraint === 'users_username_unique') throw new UsernameTakenError()
    if (constraint === 'users_email_unique') throw new EmailTakenError()
    throw error
  }
}
