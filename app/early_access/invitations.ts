import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { areaUrl } from '#config/hosts'
import EarlyAccessInvitation from '#models/early_access_invitation'
import type { EarlyAccessKind } from '#models/early_access_application'
import Region from '#models/region'
import type StaffUser from '#models/staff_user'
import type { SchoolLevel } from '#models/school'
import { logStaffActivity, logSystemActivity } from '#accounts/activity_log'
import { hashToken, newToken, TOKEN_PATTERN, tokenMatches } from '#accounts/tokens'
import { sendEmailConfirmation } from '#accounts/email_confirmation'
import { SchoolDirectory } from '#regions/school_directory'
import { invitationValidDays, invitationsBypassQuota } from '#early_access/settings'
import {
  EarlyAccessInvitationUnavailableError,
  NpsnTakenError,
  OutsideInvitationRegionError,
  QuotaFullError,
  RegionNotAllowedError,
  UnknownRegionError,
} from '#early_access/errors'
import { requireLevel, resolveSchool, type SchoolChoice } from '#early_access/home_school'
import { insideRegion, mayUseRegion, placeOf, scopeRegion } from '#early_access/places'
import {
  provisionSchool,
  provisionTeacher,
  quotaUsage,
  type Provisioned,
  type SchoolInput,
} from '#early_access/provisioning'

/**
 * Special early-access invitations (RS-32, D-498, D-502): Admin or
 * Penjualan make a link for a school or a teacher, with an optional
 * note. The invitee registers directly, skipping the waiting list.
 *
 * - The link is shown once to the staff member (only its hash is
 *   kept), works once and for 14 days, and can be revoked.
 * - Region (D-502): a link is limited to one region (province,
 *   kabupaten/kota or kecamatan) or valid everywhere (null). Owner and
 *   Admin choose freely; Penjualan and Koordinator wilayah only a
 *   region inside their scope. On use, the invitee's school (the
 *   school itself, or the school a teacher teaches at) must lie inside
 *   that region.
 * - Quota (D-502): by default an invitation cannot go over the quota.
 *   A link of a full kind is not made, and using one is refused while
 *   the kind is full. The console setting
 *   `early_access.invitations_bypass_quota` lets invitations pass the
 *   quota (staff are then only warned).
 * - The invitee sets a password on the form; the account gets the free
 *   month at once and the usual confirmation mail (D-469).
 * - WhatsApp (D-504): staff may note the invitee's number when making
 *   the link (optional; lists show it masked); the invitee gives their
 *   own number on the form (required, same rule as the application),
 *   which replaces it. The number is never logged and is cleared by the
 *   retention job (app/early_access/retention.ts).
 */
export async function createInvitation(
  staff: StaffUser,
  input: {
    kind: EarlyAccessKind
    note: string | null
    regionId: number | null
    whatsapp: string | null
  }
) {
  let regionId: number | null = null
  if (input.regionId !== null) {
    regionId = await scopeRegion(input.regionId)
    if (regionId === null) throw new UnknownRegionError()
  }
  if (!(await mayUseRegion(staff, 'early_access.invite', regionId))) {
    throw new RegionNotAllowedError()
  }
  if (!(await invitationsBypassQuota())) {
    const usage = await quotaUsage()
    if (usage[input.kind].full) {
      throw new QuotaFullError(usage[input.kind].used, usage[input.kind].quota)
    }
  }

  const validDays = await invitationValidDays()
  const { token, hash } = newToken()
  const invitation = await db.transaction(async (trx) => {
    const row = await EarlyAccessInvitation.create(
      {
        kind: input.kind,
        note: input.note,
        regionId,
        whatsapp: input.whatsapp,
        tokenHash: hash,
        expiresAt: DateTime.now().plus({ days: validDays }),
        createdByStaffId: staff.id,
      },
      { client: trx }
    )
    await logStaffActivity(
      staff,
      'early_access.invite',
      'beta_invitation',
      row.id,
      { kind: row.kind, region_id: regionId, expires_at: row.expiresAt.toISO() },
      trx
    )
    return row
  })
  return { invitation, url: invitationUrl(token) }
}

export function invitationUrl(token: string) {
  return areaUrl('app', `/daftar/undangan/${token}`)
}

/** Revokes an open invitation; a used, revoked or expired one stays as it is. */
export async function revokeInvitation(staff: StaffUser, invitation: EarlyAccessInvitation) {
  return db.transaction(async (trx) => {
    const row = await EarlyAccessInvitation.query({ client: trx })
      .where('id', invitation.id)
      .forUpdate()
      .firstOrFail()
    if (row.state !== 'open') throw new EarlyAccessInvitationUnavailableError()
    row.useTransaction(trx)
    row.merge({ revokedAt: DateTime.now(), revokedByStaffId: staff.id })
    await row.save()
    await logStaffActivity(
      staff,
      'early_access.revoke',
      'beta_invitation',
      row.id,
      { kind: row.kind },
      trx
    )
    return row
  })
}

async function readOpen(token: string, client?: TransactionClientContract) {
  if (!TOKEN_PATTERN.test(token)) return null
  const query = EarlyAccessInvitation.query(client ? { client } : undefined).where(
    'token_hash',
    hashToken(token)
  )
  if (client) query.forUpdate()
  const row = await query.first()
  if (!row || !tokenMatches(token, row.tokenHash) || row.state !== 'open') return null
  return row
}

/** The open invitation behind a link, or null (unknown, used, revoked or expired: one answer). */
export function findOpenInvitation(token: string) {
  return readOpen(token)
}

export type InvitationAcceptance = {
  name: string
  email: string
  password: string
  /** The invitee's own WhatsApp number, stored form `+628…` (D-504). */
  whatsapp: string
  /** The school: the school being registered, or the one the teacher teaches at (D-502). */
  school: {
    npsn: string
    name: string | null
    level: SchoolLevel | null
    regionId: number | null
  }
}

function schoolInputOf(choice: SchoolChoice, district: Region | null, address: string) {
  return {
    name: choice.schoolName,
    npsn: choice.npsn,
    level: requireLevel(choice.level),
    regionId: choice.regionId,
    districtId: choice.districtId,
    districtName: district?.name ?? null,
    address,
    fromDirectory: choice.fromDirectory,
  } satisfies SchoolInput
}

/**
 * Uses an invitation: makes the account (and the school), starts the
 * free month and spends the link, in one transaction; then mails the
 * confirmation link. EmailTakenError when the email has an account,
 * OutsideInvitationRegionError when the school lies outside the link's
 * region, QuotaFullError when the kind is full and invitations may not
 * bypass the quota.
 */
export async function acceptInvitation(
  token: string,
  input: InvitationAcceptance
): Promise<Provisioned> {
  const invitation = await readOpen(token)
  if (!invitation) throw new EarlyAccessInvitationUnavailableError()

  if (invitation.kind === 'school') {
    const taken = await db.from('schools').where('npsn', input.school.npsn).first()
    if (taken) throw new NpsnTakenError()
  }
  const choice = await resolveSchool({
    npsn: input.school.npsn,
    schoolName: input.school.name,
    level: input.school.level,
    regionId: input.school.regionId,
  })
  if (!insideRegion(invitation.regionId, await placeOf(choice))) {
    throw new OutsideInvitationRegionError()
  }
  const bypass = await invitationsBypassQuota()

  const hooks = {
    enforceQuota: !bypass,
    allowExistingAccount: false,
    before: async (trx: TransactionClientContract) => {
      if (!(await readOpen(token, trx))) throw new EarlyAccessInvitationUnavailableError()
    },
    after: async (trx: TransactionClientContract, result: Provisioned) => {
      await EarlyAccessInvitation.query({ client: trx })
        .where('id', invitation.id)
        .update({
          accepted_at: DateTime.now().toJSDate(),
          created_school_id: result.school?.id ?? null,
          user_id: result.user.id,
          whatsapp: input.whatsapp,
          updated_at: DateTime.now().toJSDate(),
        })
      await logSystemActivity(
        'early_access.accept',
        'beta_invitation',
        invitation.id,
        {
          kind: invitation.kind,
          school_id: result.school?.id ?? null,
          user_id: result.user.id,
          region_id: invitation.regionId,
          bypass_quota: bypass,
          beta_ends_at: result.betaEndsAt.toISO(),
        },
        trx
      )
    },
  }
  const person = { name: input.name, email: input.email, password: input.password }

  let result: Provisioned
  if (invitation.kind === 'school') {
    const district = choice.districtId ? await Region.find(choice.districtId) : null
    const entry = choice.fromDirectory ? await SchoolDirectory.find(choice.npsn) : null
    result = await provisionSchool(
      { school: schoolInputOf(choice, district, entry?.address ?? ''), person },
      hooks
    )
  } else {
    result = await provisionTeacher(
      { person, homeSchool: { school: choice, source: 'early_access_invitation' } },
      hooks
    )
  }

  // The account works before the link is used (D-469).
  await sendEmailConfirmation(result.user)
  return result
}
