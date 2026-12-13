import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import PasswordResetToken from '#models/password_reset_token'
import School, { type SchoolLevel } from '#models/school'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import type { EarlyAccessKind } from '#models/early_access_application'
import { normalizeEmail } from '#accounts/invitations'
import { newToken } from '#accounts/tokens'
import { EmailTakenError } from '#accounts/errors'
import { newSchoolTransaction } from '#tenancy/tenant_transaction'
import { betaLengthMonths, earlyAccessQuota, setupLinkValidDays } from '#early_access/settings'
import { NpsnTakenError, QuotaFullError } from '#early_access/errors'
import { saveHomeSchool, type SchoolChoice } from '#early_access/home_school'
import type { HomeSchoolSource } from '#models/teacher_home_school'

/**
 * Making the beta account (RS-32, D-498), shared by "Setujui" in the
 * console and by an accepted invitation:
 *
 * - school: the school row, the operator account (or the existing
 *   account with that email, when allowed) and the operator membership,
 *   in one transaction; the school gets the free month.
 * - teacher: the account (or the existing one, when allowed) gets the
 *   free month on itself.
 *
 * An account made without a password (approval) gets a random one and
 * an "Atur kata sandi" link (`early_access.setup_link_valid_days`),
 * which also confirms the email. The quota is checked under one
 * advisory lock, so two approvals at once never pass the limit together.
 */
export type SchoolInput = {
  name: string
  npsn: string | null
  level: SchoolLevel
  regionId: number
  districtId: number | null
  /** The kecamatan name shown while `schools.district` stays (R1-04). */
  districtName: string | null
  address: string
  fromDirectory: boolean
}

export type PersonInput = {
  name: string
  email: string
  /** Null: a random password and a set-password link (approval). */
  password: string | null
}

export type Provisioned = {
  user: User
  school: School | null
  createdAccount: boolean
  /** The set-password link token of a new account made without a password. */
  setup: { token: string; expiresAt: DateTime } | null
  betaStartedAt: DateTime
  betaEndsAt: DateTime
}

type Hooks = {
  /** Runs first in the transaction (lock and check the application or invitation). */
  before?: (trx: TransactionClientContract) => Promise<void>
  /** Runs last in the transaction (mark the application or invitation, log). */
  after?: (trx: TransactionClientContract, result: Provisioned) => Promise<void>
  /**
   * Refuse when the quota is full (approval; an invitation unless the
   * console lets invitations bypass the quota, D-502) or let it pass.
   */
  enforceQuota: boolean
  /** May an account that already uses the email be linked (approval) or not (invitation form). */
  allowExistingAccount: boolean
}

const QUOTA_LOCK = `SELECT pg_advisory_xact_lock(hashtext('early_access_quota'))`

/** How many beta places of each kind are used: schools and individual teachers with a beta period. */
export async function usedPlaces(
  kind: EarlyAccessKind,
  client: QueryClientContract = db.connection()
) {
  const row = (await client
    .from(kind === 'school' ? 'schools' : 'users')
    .whereNotNull('beta_started_at')
    .count('* as count')
    .first()) as { count: string | number }
  return Number(row.count)
}

export async function quotaUsage(client: QueryClientContract = db.connection()) {
  const [schoolUsed, teacherUsed, schoolQuota, teacherQuota] = await Promise.all([
    usedPlaces('school', client),
    usedPlaces('teacher', client),
    earlyAccessQuota('school'),
    earlyAccessQuota('teacher'),
  ])
  return {
    school: { used: schoolUsed, quota: schoolQuota, full: schoolUsed >= schoolQuota },
    teacher: { used: teacherUsed, quota: teacherQuota, full: teacherUsed >= teacherQuota },
  }
}

async function checkQuota(trx: TransactionClientContract, kind: EarlyAccessKind) {
  await trx.rawQuery(QUOTA_LOCK)
  const used = await usedPlaces(kind, trx)
  const quota = await earlyAccessQuota(kind)
  if (used >= quota) throw new QuotaFullError(used, quota)
}

async function accountFor(
  trx: TransactionClientContract,
  person: PersonInput,
  allowExisting: boolean,
  now: DateTime,
  setupDays: number
) {
  const email = normalizeEmail(person.email)
  const existing = await User.query({ client: trx })
    .whereRaw('lower(email) = ?', [email])
    .forUpdate()
    .first()
  if (existing) {
    if (!allowExisting) throw new EmailTakenError()
    existing.useTransaction(trx)
    existing.trialStartedAt = existing.trialStartedAt ?? now
    return { user: existing, created: false, setup: null }
  }

  let user: User
  try {
    user = await User.create(
      {
        name: person.name.trim(),
        email,
        password: person.password ?? newToken().token,
        nip: null,
        trialStartedAt: now,
      },
      { client: trx }
    )
  } catch (error) {
    if ((error as { code?: string }).code === '23505') throw new EmailTakenError()
    throw error
  }

  let setup: Provisioned['setup'] = null
  if (person.password === null) {
    const { token, hash } = newToken()
    const expiresAt = now.plus({ days: setupDays })
    await PasswordResetToken.query({ client: trx }).where('user_id', user.id).delete()
    await PasswordResetToken.create(
      { userId: user.id, tokenHash: hash, expiresAt },
      { client: trx }
    )
    setup = { token, expiresAt }
  }
  return { user, created: true, setup }
}

export async function provisionSchool(
  input: { school: SchoolInput; person: PersonInput },
  hooks: Hooks
): Promise<Provisioned> {
  const now = DateTime.now()
  const [months, setupDays] = await Promise.all([betaLengthMonths(), setupLinkValidDays()])
  const betaEndsAt = now.plus({ months })

  return newSchoolTransaction(
    async (trx) => {
      await hooks.before?.(trx)
      if (hooks.enforceQuota) await checkQuota(trx, 'school')
      else await trx.rawQuery(QUOTA_LOCK)

      if (input.school.npsn) {
        const taken = await trx.from('schools').where('npsn', input.school.npsn).first()
        if (taken) throw new NpsnTakenError()
      }
      const account = await accountFor(
        trx,
        input.person,
        hooks.allowExistingAccount,
        now,
        setupDays
      )
      await account.user.save()

      let school: School
      try {
        school = await School.create(
          {
            name: input.school.name.trim(),
            npsn: input.school.npsn,
            level: input.school.level,
            regionId: input.school.regionId,
            districtId: input.school.districtId,
            district: input.school.districtName,
            address: input.school.address,
            regionSource: input.school.fromDirectory ? 'npsn_directory' : 'staff_manual',
            regionCheckedAt: input.school.fromDirectory ? now : null,
            betaStartedAt: now,
            betaEndsAt,
          },
          { client: trx }
        )
      } catch (error) {
        if ((error as { code?: string }).code === '23505') throw new NpsnTakenError()
        throw error
      }
      return { schoolId: school.id, userId: account.user.id, school, account }
    },
    async (trx, { school, account }) => {
      await SchoolMembership.create(
        {
          schoolId: school.id,
          userId: account.user.id,
          role: 'operator',
          status: 'active',
          startedOn: now,
        },
        { client: trx }
      )
      const result: Provisioned = {
        user: account.user,
        school,
        createdAccount: account.created,
        setup: account.setup,
        betaStartedAt: now,
        betaEndsAt,
      }
      await hooks.after?.(trx, result)
      return result
    }
  )
}

export async function provisionTeacher(
  input: {
    person: PersonInput
    /** The school the teacher teaches at (D-502); null on applications from before. */
    homeSchool: { school: SchoolChoice; source: HomeSchoolSource } | null
  },
  hooks: Hooks
) {
  const now = DateTime.now()
  const [months, setupDays] = await Promise.all([betaLengthMonths(), setupLinkValidDays()])
  const betaEndsAt = now.plus({ months })

  return db.transaction(async (trx) => {
    await hooks.before?.(trx)
    if (hooks.enforceQuota) await checkQuota(trx, 'teacher')
    else await trx.rawQuery(QUOTA_LOCK)

    const account = await accountFor(trx, input.person, hooks.allowExistingAccount, now, setupDays)
    // A second beta period never shortens the first.
    if (!account.user.betaEndsAt || account.user.betaEndsAt < betaEndsAt) {
      account.user.betaStartedAt = account.user.betaStartedAt ?? now
      account.user.betaEndsAt = betaEndsAt
    }
    await account.user.save()
    if (input.homeSchool) {
      await saveHomeSchool(trx, account.user.id, input.homeSchool.school, input.homeSchool.source)
    }

    const result: Provisioned = {
      user: account.user,
      school: null,
      createdAccount: account.created,
      setup: account.setup,
      betaStartedAt: account.user.betaStartedAt ?? now,
      betaEndsAt: account.user.betaEndsAt ?? betaEndsAt,
    }
    await hooks.after?.(trx, result)
    return result
  })
}
