import { randomBytes } from 'node:crypto'
import { messageTemplates } from '#configuration/templates/resolver'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { areaUrl } from '#config/hosts'
import StaffUser from '#models/staff_user'
import StaffRoleAssignment from '#models/staff_role_assignment'
import StaffPasswordToken from '#models/staff_password_token'
import StaffInvitationMail from '#mails/staff_invitation_mail'
import { logStaffActivity, logSystemActivity } from '#accounts/activity_log'
import { mailDelivery, mailerFor } from '#integrations/mail'
import { hashToken, newToken, TOKEN_PATTERN, tokenMatches } from '#accounts/tokens'
import { byEmail } from '#models/email_lookup'
import { settings } from '#configuration/settings'
import { hasRole, loadStaffAccess, staffCan, StaffForbiddenException } from './access.js'
import { otherOwnersWithTwoFactor, twoFactorEnabled } from './two_factor.js'
import { HIGH_ROLES, ROLE_SCOPES, SCOPE_FIELDS, type ScopeField, type StaffRole } from './roles.js'
import { SCHOOL_LEVELS, type SchoolLevel } from '#levels/school_levels'

/**
 * Staff accounts, roles and scopes (R2-01, D-338, D-339). Every change
 * is logged in staff_activity_logs (subject `staff`) in the same
 * transaction. The guards:
 *
 * - nobody changes their own roles, scope or account status;
 * - a scope change goes through the change flow (D-580,
 *   app/configuration/staff_scopes.ts); a grant sets the first scope;
 * - only `staff.manage_high` grants or removes a high role, or changes
 *   the roles or status of someone who holds one;
 * - only Pemilik grants or removes `owner`, or changes anything about
 *   an account that holds it, whatever the matrix says (D-579);
 * - the last active owner cannot lose the role or be disabled.
 */

export type ScopeInput = {
  regionIds?: number[]
  schoolIds?: number[]
  levels?: string[]
  fields?: string[]
}

export class StaffChangeRefusedException extends Exception {
  static status = 422
  static code = 'E_STAFF_CHANGE_REFUSED'

  /** Lang key under `staff.errors.*` the page shows. */
  constructor(
    readonly reason:
      | 'self'
      | 'last_owner'
      | 'high_role'
      | 'email_taken'
      | 'role_held'
      | 'scope_levels'
      | 'scope_fields'
      | 'scope_regions'
      | 'scope_schools'
  ) {
    super(`Staff change refused: ${reason}`)
  }
}

/* ----------------------------------------------------------------------
 * Guards
 * -------------------------------------------------------------------- */

function refuseSelf(actor: StaffUser, target: StaffUser) {
  if (actor.id === target.id) throw new StaffChangeRefusedException('self')
}

/**
 * Changing anything about `target` that touches a high role, or any
 * account that holds one, needs `staff.manage_high`. Granting or
 * removing `owner`, or any change to an account that holds it
 * (roles, scope, status, password link), needs the actor to be Pemilik
 * in code: an edited matrix may hand `staff.manage_high` to another
 * role, never power over a Pemilik (D-579).
 */
function refuseHigh(actor: StaffUser, target: StaffUser, role?: StaffRole) {
  if ((role === 'owner' || hasRole(target, 'owner')) && !hasRole(actor, 'owner')) {
    throw new StaffChangeRefusedException('high_role')
  }
  if (staffCan(actor, 'staff.manage_high')) return
  const touchesHigh =
    (role !== undefined && HIGH_ROLES.includes(role)) ||
    HIGH_ROLES.some((high) => hasRole(target, high))
  if (touchesHigh) throw new StaffChangeRefusedException('high_role')
}

function refuseWithoutManage(actor: StaffUser) {
  if (!staffCan(actor, 'staff.manage')) throw new StaffForbiddenException()
}

/** Active owners other than `exceptId`, counted under a lock. */
async function otherActiveOwners(trx: TransactionClientContract, exceptId: number) {
  const rows = await trx
    .from('staff_role_assignments as a')
    .join('staff_users as u', 'u.id', 'a.staff_user_id')
    .where('a.role', 'owner')
    .whereNull('u.disabled_at')
    .whereNot('u.id', exceptId)
    .select('u.id')
    .forUpdate()
  return rows.length
}

async function refuseLastOwner(trx: TransactionClientContract, target: StaffUser) {
  if (!hasRole(target, 'owner') || target.disabledAt) return
  if ((await otherActiveOwners(trx, target.id)) === 0) {
    throw new StaffChangeRefusedException('last_owner')
  }
  // The last active Pemilik with 2FA stays too (D-578).
  if (twoFactorEnabled(target) && (await otherOwnersWithTwoFactor(trx, target.id)) === 0) {
    throw new StaffChangeRefusedException('last_owner')
  }
}

/* ----------------------------------------------------------------------
 * Scope
 * -------------------------------------------------------------------- */

const uniqueNumbers = (values: number[] | undefined) =>
  [...new Set((values ?? []).filter((value) => Number.isSafeInteger(value) && value > 0))].sort(
    (a, b) => a - b
  )

/**
 * The scope a role keeps: only the parts the role uses, region ids of
 * a province, kabupaten/kota or kecamatan, school ids that exist,
 * levels from `staff.scope_levels` and fields from `staff.scope_fields`
 * (D-580). A level or field taken off those lists stays when the
 * assignment already holds it (`held`), until a change leaves it out;
 * any other level or field is refused (`scope_levels`, `scope_fields`),
 * and so is a missing or village region (`scope_regions`) or a missing
 * school (`scope_schools`): dropping the last one would turn "only X"
 * into "everything".
 */
export async function cleanScope(
  role: StaffRole,
  input: ScopeInput,
  client: QueryClientContract,
  held?: { levels: readonly string[]; fields: readonly string[] }
) {
  const rule = ROLE_SCOPES[role]
  const regionIds = rule.area === 'none' ? [] : uniqueNumbers(input.regionIds)
  const schoolIds = rule.schools ? uniqueNumbers(input.schoolIds) : []
  // A region, school, level or field that cannot be named is refused, never dropped:
  // dropping the last one would turn "only X" into "everything" (D-580).
  if (regionIds.length > 0) {
    // Province, kabupaten/kota or kecamatan; never a village (D-492).
    const found = await client
      .from('regions')
      .whereIn('id', regionIds)
      .whereIn('level', ['province', 'regency', 'district'])
      .select('id')
    if (found.length !== regionIds.length) throw new StaffChangeRefusedException('scope_regions')
  }
  if (schoolIds.length > 0) {
    const found = await client.from('schools').whereIn('id', schoolIds).select('id')
    if (found.length !== schoolIds.length) throw new StaffChangeRefusedException('scope_schools')
  }
  const offered = rule.levels ? await scopeLevelOptions(client) : []
  const levels = rule.levels
    ? (SCHOOL_LEVELS.filter((level) => input.levels?.includes(level)) as SchoolLevel[])
    : []
  if (levels.some((level) => !offered.includes(level) && !held?.levels.includes(level))) {
    throw new StaffChangeRefusedException('scope_levels')
  }
  const listed = rule.fields ? await scopeFieldOptions(client) : []
  const fields = rule.fields
    ? (SCOPE_FIELDS.filter((field) => input.fields?.includes(field)) as ScopeField[])
    : []
  if (fields.some((field) => !listed.includes(field) && !held?.fields.includes(field))) {
    throw new StaffChangeRefusedException('scope_fields')
  }
  return { regionIds, schoolIds, levels, fields }
}

/** The levels a scope may name (`staff.scope_levels`, Pemilik only, D-580), in list order. */
export async function scopeLevelOptions(client?: QueryClientContract): Promise<SchoolLevel[]> {
  const listed = await settings.get<string[]>('staff.scope_levels', client ? { client } : {})
  return SCHOOL_LEVELS.filter((level) => listed.includes(level))
}

/** The fields a scope may name (`staff.scope_fields`, D-580), in code order. */
export async function scopeFieldOptions(client?: QueryClientContract): Promise<ScopeField[]> {
  const listed = await settings.get<string[]>('staff.scope_fields', client ? { client } : {})
  return SCOPE_FIELDS.filter((field) => listed.includes(field))
}

const scopeOf = (assignment: StaffRoleAssignment) => ({
  region_ids: assignment.regionIds,
  school_ids: assignment.schoolIds,
  levels: assignment.levels,
  fields: assignment.fields,
})

/* ----------------------------------------------------------------------
 * Password links
 * -------------------------------------------------------------------- */

/**
 * A new one-time link for `staff` to set a password, replacing an open
 * one; mailed through the queue after the transaction.
 */
async function issuePasswordLink(staff: StaffUser, trx: TransactionClientContract) {
  const { token, hash } = newToken()
  // 7 days by default (`staff.setup_link_valid_days`, Pemilik only).
  const days = await settings.get<number>('staff.setup_link_valid_days', { client: trx })
  const expiresAt = DateTime.now().plus({ days })
  await StaffPasswordToken.query({ client: trx }).where('staff_user_id', staff.id).delete()
  await StaffPasswordToken.create(
    { staffUserId: staff.id, tokenHash: hash, expiresAt },
    { client: trx }
  )
  return { url: areaUrl('admin', `/kata-sandi-baru/${token}`), expiresAt }
}

type PasswordLink = { url: string; expiresAt: DateTime }

async function passwordLinkMail(staff: StaffUser, link: PasswordLink) {
  return new StaffInvitationMail(
    { email: staff.email, name: staff.name, url: link.url, expiresAt: link.expiresAt },
    await messageTemplates.writerFor(null)
  )
}

async function mailPasswordLink(staff: StaffUser, link: PasswordLink) {
  await mail.sendLater(await passwordLinkMail(staff, link))
}

/** The staff member a valid link belongs to, or null. */
export async function findStaffForLink(token: string): Promise<StaffUser | null> {
  if (!TOKEN_PATTERN.test(token)) return null
  const row = await StaffPasswordToken.query()
    .where('token_hash', hashToken(token))
    .where('expires_at', '>', DateTime.now().toSQL()!)
    .preload('staffUser')
    .first()
  if (!row || !tokenMatches(token, row.tokenHash) || row.staffUser.disabledAt) return null
  return row.staffUser
}

/**
 * Sets the password from a link and spends it; null when the link is no
 * longer valid. Every open session of the account ends (D-678), the
 * same way a 2FA reset ends them (D-482, app/staff/staff_sessions.ts);
 * the link page is for guests only, so no signed-in session sets it.
 * Logged as the staff member's own change, without the link.
 */
export async function setPasswordFromLink(token: string, password: string) {
  if (!TOKEN_PATTERN.test(token)) return null
  return db.transaction(async (trx) => {
    const row = await StaffPasswordToken.query({ client: trx })
      .where('token_hash', hashToken(token))
      .forUpdate()
      .first()
    if (!row || !tokenMatches(token, row.tokenHash) || row.expiresAt <= DateTime.now()) {
      return null
    }
    const staff = await StaffUser.findOrFail(row.staffUserId, { client: trx })
    if (staff.disabledAt) return null
    staff.password = password
    await staff.save()
    await row.delete()
    await logStaffActivity(
      staff,
      'staff.password_set',
      'staff',
      staff.id,
      { from: 'link', sessions_ended: true },
      trx
    )
    // The cut-off is the last write, taken inside the transaction. A
    // sign-in counts from when its password check started
    // (staff_sessions.ts), so one that started before the cut-off is
    // dropped; only a sign-in started during the last write and the
    // commit can still read the old password and pass.
    staff.sessionsValidAfter = DateTime.now()
    await staff.save()
    return staff
  })
}

/** A password nobody knows, for an account that sets its own from the link. */
const unusablePassword = () => randomBytes(32).toString('base64url')

/* ----------------------------------------------------------------------
 * Changes
 * -------------------------------------------------------------------- */

/**
 * A new staff account with one first role, and the link to set a
 * password mailed to it.
 */
export async function createStaff(
  actor: StaffUser,
  input: { name: string; email: string; role: StaffRole; scope?: ScopeInput }
) {
  refuseWithoutManage(actor)
  if (HIGH_ROLES.includes(input.role) && !staffCan(actor, 'staff.manage_high')) {
    throw new StaffChangeRefusedException('high_role')
  }
  if (input.role === 'owner' && !hasRole(actor, 'owner')) {
    throw new StaffChangeRefusedException('high_role')
  }
  const { staff, link } = await db.transaction(async (trx) => {
    if (await byEmail(StaffUser, input.email).useTransaction(trx).first()) {
      throw new StaffChangeRefusedException('email_taken')
    }
    const created = await StaffUser.create(
      { name: input.name, email: input.email, password: unusablePassword() },
      { client: trx }
    )
    const scope = await cleanScope(input.role, input.scope ?? {}, trx)
    const assignment = await StaffRoleAssignment.create(
      { staffUserId: created.id, role: input.role, createdByStaffId: actor.id, ...scope },
      { client: trx }
    )
    await logStaffActivity(
      actor,
      'staff.create',
      'staff',
      created.id,
      { name: created.name, email: created.email },
      trx
    )
    await logStaffActivity(
      actor,
      'staff.role_grant',
      'staff',
      created.id,
      { role: input.role, scope: scopeOf(assignment) },
      trx
    )
    return { staff: created, link: await issuePasswordLink(created, trx) }
  })
  await mailPasswordLink(staff, link)
  return staff
}

/** Sends a new set-password link (also how an admin resets a forgotten password). */
export async function resendPasswordLink(actor: StaffUser, target: StaffUser) {
  refuseWithoutManage(actor)
  await loadStaffAccess(target)
  refuseHigh(actor, target)
  if (target.disabledAt) throw new StaffForbiddenException()
  const link = await db.transaction(async (trx) => {
    const issued = await issuePasswordLink(target, trx)
    await logStaffActivity(actor, 'staff.link_resend', 'staff', target.id, {}, trx)
    return issued
  })
  await mailPasswordLink(target, link)
}

/**
 * How `resetPasswordFromServer` handed the link over: mailed, or to be
 * printed once by the command because mail is not set up (`mail_off`)
 * or the mail server refused it (`mail_failed`, with its message).
 */
export type ServerPasswordLink =
  | { delivered: 'mail' }
  | {
      delivered: 'printed'
      reason: 'mail_off' | 'mail_failed'
      error?: string
      url: string
      expiresAt: DateTime
    }

/** Mails a link now (not queued), or says why the command prints it instead. */
async function deliverPasswordLink(
  staff: StaffUser,
  link: PasswordLink
): Promise<ServerPasswordLink> {
  const { sends } = await mailDelivery()
  if (!sends) return { delivered: 'printed', reason: 'mail_off', ...link }
  try {
    const mailer = await mailerFor()
    await mailer.send(await passwordLinkMail(staff, link))
    return { delivered: 'mail' }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { delivered: 'printed', reason: 'mail_failed', error: message.slice(0, 200), ...link }
  }
}

/**
 * A new set-password link from the server (ace `staff:reset-password`,
 * D-677): the way back for a Pemilik who forgot the password when no
 * other Pemilik can sign in. Issued like `resendPasswordLink` (earlier
 * links stop working) and sent now rather than queued, so a failure is
 * known and the command can print the link instead. Logged without a
 * staff member as `staff.link_server`; neither the link nor its token
 * goes into the log. The mail goes out inside the transaction so the
 * log can say how the link was handed over (`delivered`); both SMTP
 * mailers time out within seconds (config/mail.ts, smtpConfigOf), so a
 * stalled mail server ends as `mail_failed` instead of holding the row
 * lock for minutes. Null when the account is disabled, with nothing changed.
 */
export async function resetPasswordFromServer(targetId: number) {
  return db.transaction(async (trx): Promise<ServerPasswordLink | null> => {
    const target = await StaffUser.query({ client: trx })
      .where('id', targetId)
      .forUpdate()
      .firstOrFail()
    if (target.disabledAt) return null
    const link = await issuePasswordLink(target, trx)
    const result = await deliverPasswordLink(target, link)
    await logSystemActivity(
      'staff.link_server',
      'staff',
      target.id,
      { from: 'server', delivered: result.delivered },
      trx
    )
    return result
  })
}

/** The account in a transaction, locked, with its roles. */
async function lockedTarget(trx: TransactionClientContract, targetId: number) {
  const target = await StaffUser.query({ client: trx })
    .where('id', targetId)
    .forUpdate()
    .preload('roleAssignments')
    .firstOrFail()
  return target
}

export async function grantRole(
  actor: StaffUser,
  targetId: number,
  role: StaffRole,
  scopeInput: ScopeInput = {}
) {
  refuseWithoutManage(actor)
  return db.transaction(async (trx) => {
    const target = await lockedTarget(trx, targetId)
    refuseSelf(actor, target)
    refuseHigh(actor, target, role)
    if (hasRole(target, role)) throw new StaffChangeRefusedException('role_held')
    const scope = await cleanScope(role, scopeInput, trx)
    const assignment = await StaffRoleAssignment.create(
      { staffUserId: target.id, role, createdByStaffId: actor.id, ...scope },
      { client: trx }
    )
    await logStaffActivity(
      actor,
      'staff.role_grant',
      'staff',
      target.id,
      { role, scope: scopeOf(assignment) },
      trx
    )
    return assignment
  })
}

export async function revokeRole(actor: StaffUser, targetId: number, role: StaffRole) {
  refuseWithoutManage(actor)
  await db.transaction(async (trx) => {
    const target = await lockedTarget(trx, targetId)
    refuseSelf(actor, target)
    refuseHigh(actor, target, role)
    const assignment = await StaffRoleAssignment.query({ client: trx })
      .where('staff_user_id', target.id)
      .where('role', role)
      .firstOrFail()
    if (role === 'owner') await refuseLastOwner(trx, target)
    await assignment.delete()
    await logStaffActivity(
      actor,
      'staff.role_revoke',
      'staff',
      target.id,
      { role, scope: scopeOf(assignment) },
      trx
    )
  })
}

export async function setDisabled(actor: StaffUser, targetId: number, disabled: boolean) {
  refuseWithoutManage(actor)
  await db.transaction(async (trx) => {
    const target = await lockedTarget(trx, targetId)
    refuseSelf(actor, target)
    refuseHigh(actor, target)
    if (disabled === (target.disabledAt !== null)) return
    if (disabled) await refuseLastOwner(trx, target)
    target.disabledAt = disabled ? DateTime.now() : null
    await target.save()
    if (disabled) {
      await StaffPasswordToken.query({ client: trx }).where('staff_user_id', target.id).delete()
    }
    await logStaffActivity(
      actor,
      disabled ? 'staff.disable' : 'staff.enable',
      'staff',
      target.id,
      {},
      trx
    )
  })
}

/**
 * The first owner account (ace `staff:create-owner`): only while no
 * active owner exists. An existing staff account with the email gets
 * the owner role; otherwise a new account is made with `password`.
 * Logged without a staff member (system change).
 */
export async function createFirstOwner(input: { name: string; email: string; password: string }) {
  return db.transaction(async (trx) => {
    if ((await otherActiveOwners(trx, 0)) > 0) {
      throw new StaffChangeRefusedException('role_held')
    }
    let staff = await byEmail(StaffUser, input.email).useTransaction(trx).first()
    if (staff) {
      staff.useTransaction(trx)
      staff.password = input.password
      staff.disabledAt = null
      await staff.save()
    } else {
      staff = await StaffUser.create(
        { name: input.name, email: input.email, password: input.password },
        { client: trx }
      )
    }
    const held = await StaffRoleAssignment.query({ client: trx })
      .where('staff_user_id', staff.id)
      .where('role', 'owner')
      .first()
    if (!held) {
      await StaffRoleAssignment.create({ staffUserId: staff.id, role: 'owner' }, { client: trx })
    }
    await trx.table('staff_activity_logs').insert({
      staff_user_id: null,
      action: 'staff.owner_bootstrap',
      subject_type: 'staff',
      subject_id: String(staff.id),
      changes: JSON.stringify({ email: staff.email }),
      created_at: new Date(),
    })
    return staff
  })
}
