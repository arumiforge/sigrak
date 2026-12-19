import db from '@adonisjs/lucid/services/db'
import { messageTemplates } from '#configuration/templates/resolver'
import limiter from '@adonisjs/limiter/services/main'
import mail from '@adonisjs/mail/services/main'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { areaUrl } from '#config/hosts'
import EarlyAccessApplication, { type EarlyAccessKind } from '#models/early_access_application'
import Region from '#models/region'
import type StaffUser from '#models/staff_user'
import User from '#models/user'
import type { SchoolLevel } from '#models/school'
import {
  EarlyAccessApprovedMail,
  EarlyAccessDeclinedMail,
  EarlyAccessReceivedMail,
} from '#mails/early_access_mails'
import { EmailTakenError } from '#accounts/errors'
import { normalizeEmail } from '#accounts/invitations'
import { logStaffActivity, logSystemActivity } from '#accounts/activity_log'
import { SchoolDirectory } from '#regions/school_directory'
import { settings } from '#configuration/settings'
import { ApplicationDecidedError, NpsnTakenError } from '#early_access/errors'
import {
  isOffered,
  requireLevel,
  resolveSchool,
  type SchoolChoice,
} from '#early_access/home_school'
import {
  provisionSchool,
  provisionTeacher,
  quotaUsage,
  type Provisioned,
} from '#early_access/provisioning'

/**
 * The beta waiting list (RS-32, D-498; docs/drafts/early-access.md).
 *
 * - `apply`: a school (its operator) or an individual teacher applies.
 *   One pending application per email and kind; a repeat, or more than
 *   three a hour for one email, changes nothing and gets the same
 *   answer, so the page never tells whether an email applied before.
 * - `approveApplication`: within the quota, makes the account and
 *   starts the free month; mails the set-password or sign-in link.
 * - `declineApplication`: records the decision and the optional reason
 *   and mails them; the applicant may apply again later.
 */
export type ApplicationInput = {
  kind: EarlyAccessKind
  name: string
  email: string
  /** Stored form `+628…` (app/accounts/phone.ts). */
  whatsapp: string
  /** The school's NPSN: the school applying, or where the teacher teaches (D-502). */
  npsn: string
  /** Only for an NPSN the directory does not know. */
  schoolName: string | null
  level: SchoolLevel | null
  regionId: number | null
  message: string | null
}

/**
 * Applications per email, 3 per hour by default
 * (`limits.early_access_applications_per_email`; the per-IP limit is
 * only a flood brake, D-479).
 */
async function applicationsPerEmail() {
  const { requests, window } = await settings.get<{ requests: number; window: number }>(
    'limits.early_access_applications_per_email'
  )
  return limiter.use({ requests, duration: `${window} minutes` })
}

/** Whether a SIGRAK school already has this NPSN. */
export async function npsnTaken(npsn: string) {
  return Boolean(await db.from('schools').where('npsn', npsn).first())
}

/**
 * What a public NPSN lookup shows: directory data only, whether SIGRAK
 * already serves the school and whether early access takes its level
 * (offered levels only, D-618).
 */
export async function lookupNpsn(npsn: string) {
  const entry = await SchoolDirectory.find(npsn)
  if (!entry) return null
  const taken = await db.from('schools').where('npsn', npsn).first()
  return {
    npsn: entry.npsn,
    name: entry.name,
    level: entry.level,
    regionId: entry.regionId,
    regionName: entry.region ? entry.region.name : entry.regencyName,
    districtName: entry.districtName,
    taken: Boolean(taken),
    offered: isOffered(entry.level),
  }
}

/**
 * Saves an application and mails the "received" notice. Throws
 * EmailTakenError (teacher with an account), NpsnTakenError (a school
 * SIGRAK already serves applying as a school) or UnknownRegionError for
 * the form; returns whether the places of this kind are full right now
 * (the result page says so). Both kinds name their school by NPSN, and
 * the region always comes from the school (D-502).
 */
export async function apply(input: ApplicationInput): Promise<{ quotaFull: boolean }> {
  const email = normalizeEmail(input.email)
  const usage = await quotaUsage()
  const quotaFull = usage[input.kind].full

  if (input.kind === 'teacher') {
    const taken = await User.query().whereRaw('lower(email) = ?', [email]).first()
    if (taken) throw new EmailTakenError()
  } else if (await npsnTaken(input.npsn)) {
    // A teacher of a SIGRAK school may still apply alone; a school may not apply twice.
    throw new NpsnTakenError()
  }

  const school = await resolveSchool({
    npsn: input.npsn,
    schoolName: input.schoolName,
    level: input.level,
    regionId: input.regionId,
  })
  const place = {
    schoolName: school.schoolName,
    npsn: school.npsn,
    level: school.level,
    regionId: school.regionId,
    districtId: school.districtId,
    fromDirectory: school.fromDirectory,
  }

  const perEmail = await applicationsPerEmail()
  await perEmail.attempt(`early_access_apply_${email}`, async () => {
    const pending = await EarlyAccessApplication.query()
      .whereRaw('lower(email) = ?', [email])
      .where('kind', input.kind)
      .where('status', 'pending')
      .first()
    if (pending) return

    let application: EarlyAccessApplication
    try {
      application = await db.transaction(async (trx) => {
        const row = await EarlyAccessApplication.create(
          {
            kind: input.kind,
            status: 'pending',
            applicantName: input.name.trim(),
            email,
            whatsapp: input.whatsapp,
            message: input.message,
            ...place,
          },
          { client: trx }
        )
        await logSystemActivity(
          'early_access.apply',
          'beta_application',
          row.id,
          { kind: row.kind, region_id: row.regionId, from_directory: row.fromDirectory },
          trx
        )
        return row
      })
    } catch (error) {
      // Two submits at the same moment: the partial unique index decides.
      if ((error as { code?: string }).code === '23505') return
      throw error
    }

    await mail.sendLater(
      new EarlyAccessReceivedMail(
        {
          email,
          name: application.applicantName!,
          kind: application.kind,
          schoolName: application.schoolName,
          quotaFull,
        },
        await messageTemplates.writerFor(null)
      )
    )
  })

  return { quotaFull }
}

async function lockPending(trx: TransactionClientContract, applicationId: number) {
  const row = await EarlyAccessApplication.query({ client: trx })
    .where('id', applicationId)
    .forUpdate()
    .firstOrFail()
  if (row.status !== 'pending' || !row.email || !row.applicantName) {
    throw new ApplicationDecidedError()
  }
  return row
}

/**
 * Approves a pending application inside the quota (QuotaFullError when
 * full): the school with its operator, or the teacher's account, and
 * the free month; then the mail. The caller has checked the staff
 * member's ability and scope.
 */
export async function approveApplication(staff: StaffUser, application: EarlyAccessApplication) {
  let locked!: EarlyAccessApplication
  const hooks = {
    enforceQuota: true,
    // The applicant may have an account by now (an operator's invitation, an earlier beta).
    allowExistingAccount: true,
    before: async (trx: TransactionClientContract) => {
      locked = await lockPending(trx, application.id)
    },
    after: async (trx: TransactionClientContract, result: Provisioned) => {
      locked.useTransaction(trx)
      locked.merge({
        status: 'approved',
        decidedByStaffId: staff.id,
        decidedAt: DateTime.now(),
        createdSchoolId: result.school?.id ?? null,
        userId: result.user.id,
      })
      await locked.save()
      await logStaffActivity(
        staff,
        'early_access.approve',
        'beta_application',
        locked.id,
        {
          kind: locked.kind,
          school_id: result.school?.id ?? null,
          user_id: result.user.id,
          created_account: result.createdAccount,
          beta_ends_at: result.betaEndsAt.toISO(),
        },
        trx
      )
    },
  }

  const person = {
    name: application.applicantName ?? '',
    email: application.email ?? '',
    password: null,
  }
  let result: Provisioned
  if (application.kind === 'school') {
    const district = application.districtId ? await Region.find(application.districtId) : null
    const entry = application.npsn ? await SchoolDirectory.find(application.npsn) : null
    result = await provisionSchool(
      {
        school: {
          name: application.schoolName ?? '',
          npsn: application.npsn,
          level: requireLevel(application.level),
          regionId: application.regionId!,
          districtId: application.districtId,
          districtName: district?.name ?? null,
          address: entry?.address ?? '',
          fromDirectory: application.fromDirectory,
        },
        person,
      },
      hooks
    )
  } else {
    result = await provisionTeacher(
      { person, homeSchool: homeSchoolOfApplication(application) },
      hooks
    )
  }

  await mail.sendLater(
    new EarlyAccessApprovedMail(
      {
        // Found or made by this address (provisioning.ts), so it is the account's email.
        email: person.email,
        name: locked.applicantName!,
        kind: locked.kind,
        schoolName: locked.schoolName,
        betaEndsAt: result.betaEndsAt,
        setup: result.setup
          ? {
              url: areaUrl('app', `/kata-sandi-baru/${result.setup.token}`),
              expiresAt: result.setup.expiresAt,
            }
          : null,
        signInUrl: areaUrl('app', '/masuk'),
      },
      await messageTemplates.writerFor(null)
    )
  )
  return result
}

/** The teacher's school as the application named it (D-502); null on rows from before. */
function homeSchoolOfApplication(application: EarlyAccessApplication) {
  if (!application.npsn || !application.regionId || !application.schoolName) return null
  return {
    school: {
      npsn: application.npsn,
      schoolName: application.schoolName,
      level: application.level,
      regionId: application.regionId,
      districtId: application.districtId,
      fromDirectory: application.fromDirectory,
    } satisfies SchoolChoice,
    source: 'early_access_application' as const,
  }
}

/** Declines a pending application with an optional reason and mails it. */
export async function declineApplication(
  staff: StaffUser,
  application: EarlyAccessApplication,
  reason: string | null
) {
  const decided = await db.transaction(async (trx) => {
    const row = await lockPending(trx, application.id)
    row.useTransaction(trx)
    row.merge({
      status: 'declined',
      decidedByStaffId: staff.id,
      decidedAt: DateTime.now(),
      declineReason: reason,
    })
    await row.save()
    await logStaffActivity(
      staff,
      'early_access.decline',
      'beta_application',
      row.id,
      { kind: row.kind, with_reason: reason !== null },
      trx
    )
    return row
  })

  await mail.sendLater(
    new EarlyAccessDeclinedMail(
      {
        email: decided.email!,
        name: decided.applicantName!,
        kind: decided.kind,
        schoolName: decided.schoolName,
        reason,
      },
      await messageTemplates.writerFor(null)
    )
  )
  return decided
}
