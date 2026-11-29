import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { areaUrl } from '#config/hosts'
import EarlyAccessInvitation from '#models/early_access_invitation'
import type { EarlyAccessKind } from '#models/early_access_application'
import Region from '#models/region'
import type StaffUser from '#models/staff_user'
import { logStaffActivity, logSystemActivity } from '#accounts/activity_log'
import { hashToken, newToken, TOKEN_PATTERN, tokenMatches } from '#accounts/tokens'
import { sendEmailConfirmation } from '#accounts/email_confirmation'
import { SchoolDirectory } from '#regions/school_directory'
import { INVITATION_VALID_DAYS } from '#early_access/settings'
import {
  EarlyAccessInvitationUnavailableError,
  NpsnTakenError,
  UnknownRegionError,
} from '#early_access/errors'
import {
  provisionSchool,
  provisionTeacher,
  type Provisioned,
  type SchoolInput,
} from '#early_access/provisioning'

/**
 * Special early-access invitations (RS-32, D-498): Admin or Penjualan
 * make a link for a school or a teacher, with an optional note. The
 * invitee registers directly, skipping the waiting list.
 *
 * - The link is shown once to the staff member (only its hash is
 *   kept), works once and for 14 days, and can be revoked.
 * - Invitations bypass the quota (the team's choice, documented in
 *   docs/drafts/early-access.md): staff are warned when it is full.
 * - The invitee sets a password on the form; the account gets the free
 *   month at once and the usual confirmation mail (D-469).
 */
export async function createInvitation(
  staff: StaffUser,
  input: { kind: EarlyAccessKind; note: string | null }
) {
  const { token, hash } = newToken()
  const invitation = await db.transaction(async (trx) => {
    const row = await EarlyAccessInvitation.create(
      {
        kind: input.kind,
        note: input.note,
        tokenHash: hash,
        expiresAt: DateTime.now().plus({ days: INVITATION_VALID_DAYS }),
        createdByStaffId: staff.id,
      },
      { client: trx }
    )
    await logStaffActivity(
      staff,
      'early_access.invite',
      'beta_invitation',
      row.id,
      { kind: row.kind, expires_at: row.expiresAt.toISO() },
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
  /** School invitations only. */
  school?: {
    npsn: string | null
    name: string | null
    level: 'sd' | 'mi' | null
    regionId: number | null
  }
}

async function schoolInput(school: NonNullable<InvitationAcceptance['school']>) {
  const entry = school.npsn ? await SchoolDirectory.find(school.npsn) : null
  if (school.npsn && (await db.from('schools').where('npsn', school.npsn).first())) {
    throw new NpsnTakenError()
  }
  if (entry && entry.regionId !== null) {
    const district = entry.districtId ? await Region.find(entry.districtId) : null
    return {
      name: entry.name,
      npsn: entry.npsn,
      level: entry.level,
      regionId: entry.regionId,
      districtId: entry.districtId,
      districtName: district?.name ?? entry.districtName,
      address: entry.address,
      fromDirectory: true,
    } satisfies SchoolInput
  }
  const region = school.regionId ? await Region.find(school.regionId) : null
  if (!region || region.level !== 'regency') throw new UnknownRegionError()
  return {
    name: school.name ?? '',
    npsn: school.npsn,
    level: school.level ?? 'sd',
    regionId: region.id,
    districtId: null,
    districtName: null,
    address: '',
    fromDirectory: false,
  } satisfies SchoolInput
}

/**
 * Uses an invitation: makes the account (and the school), starts the
 * free month and spends the link, in one transaction; then mails the
 * confirmation link. EmailTakenError when the email has an account.
 */
export async function acceptInvitation(
  token: string,
  input: InvitationAcceptance
): Promise<Provisioned> {
  const invitation = await readOpen(token)
  if (!invitation) throw new EarlyAccessInvitationUnavailableError()

  const hooks = {
    enforceQuota: false,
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
          beta_ends_at: result.betaEndsAt.toISO(),
        },
        trx
      )
    },
  }
  const person = { name: input.name, email: input.email, password: input.password }

  const result =
    invitation.kind === 'school'
      ? await provisionSchool(
          { school: await schoolInput(input.school ?? emptySchool), person },
          hooks
        )
      : await provisionTeacher({ person }, hooks)

  // The account works before the link is used (D-469).
  await sendEmailConfirmation(result.user)
  return result
}

const emptySchool = { npsn: null, name: null, level: null, regionId: null }
