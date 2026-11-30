import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import School from '#models/school'
import type StaffUser from '#models/staff_user'
import User from '#models/user'
import { logStaffActivity } from '#accounts/activity_log'
import { TRIAL_DAYS_RANGE } from '#accounts/settings'
import { NoBetaPeriodError } from '#early_access/errors'

/**
 * "Tambah hari akses awal" (RS-32, D-498: Tim SIGRAK can extend the
 * free month like a trial). The new end is `days` after the later of
 * today and the current end, so an ended beta month opens again; the
 * trial then starts at the new end (app/accounts/trial.ts). Who may do
 * it is the trial-extension rule (`authorizeTrialChange`, D-481).
 */
export function extendedBetaEnd(current: DateTime | null, days: number, now = DateTime.now()) {
  const from = current && current > now ? current : now
  return from.plus({ days: Math.min(TRIAL_DAYS_RANGE.max, Math.max(1, Math.round(days))) })
}

export async function extendBeta(
  staff: StaffUser,
  target: { schoolId: number } | { userId: number },
  days: number
) {
  return db.transaction(async (trx) => {
    const row =
      'schoolId' in target
        ? await School.query({ client: trx }).where('id', target.schoolId).forUpdate().firstOrFail()
        : await User.query({ client: trx }).where('id', target.userId).forUpdate().firstOrFail()
    if (!row.betaEndsAt) throw new NoBetaPeriodError()
    const before = row.betaEndsAt
    row.useTransaction(trx)
    row.betaEndsAt = extendedBetaEnd(row.betaEndsAt, days)
    await row.save()
    await logStaffActivity(
      staff,
      'early_access.extend',
      'schoolId' in target ? 'school' : 'user',
      row.id,
      { days, from: before.toISO(), to: row.betaEndsAt.toISO() },
      trx
    )
    return row.betaEndsAt
  })
}

/**
 * The free month shown to a signed-in school user (RS-32 banner and
 * Akun): the later of their own beta end and the active school's, while
 * it runs; null otherwise.
 */
export async function betaUntilFor(user: User, schoolId: number | null) {
  const ends: DateTime[] = []
  if (user.betaEndsAt) ends.push(user.betaEndsAt)
  if (schoolId !== null) {
    const school = await School.find(schoolId)
    if (school?.betaEndsAt) ends.push(school.betaEndsAt)
  }
  const latest = ends.reduce<DateTime | null>(
    (found, end) => (!found || end > found ? end : found),
    null
  )
  return latest && latest > DateTime.now() ? latest : null
}
