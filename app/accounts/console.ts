import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import School from '#models/school'
import type StaffUser from '#models/staff_user'
import User from '#models/user'
import { logStaffActivity } from '#accounts/activity_log'
import { applySchoolTrialDays } from '#configuration/changes'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { trialExtendMaxDays } from '#accounts/settings'
import { clampDays, extendedSchoolUntil, extendedUserDays, trialOf } from '#accounts/trial'
import type { HttpContext } from '@adonisjs/core/http'
import {
  currentStaff,
  StaffForbiddenException,
  withinScope,
  withinScopeForUser,
} from '#staff/access'

/**
 * Trial changes from the console (D-459), each logged with the staff
 * member and the old and new value.
 */
export type TrialChange = { mode: 'extend' | 'set' | 'clear'; days?: number }

/**
 * A school's trial, for all its teachers:
 *
 * - "Tambah hari" reopens every teacher's trial counted from today,
 *   also trials that ended long ago (D-469): the school's extension end
 *   becomes `days` after the later of today and its current end.
 * - "Atur lama" sets the school's own length, counted from each
 *   teacher's start.
 * - "Ikut bawaan" removes both.
 */
export async function changeSchoolTrial(staff: StaffUser, schoolId: number, change: TrialChange) {
  // One staff transaction: the school's own length (the school level of
  // `trial.default_days`, D-571), the extension and the log together.
  return staffTransaction(async (trx) => {
    const school = await School.query({ client: trx })
      .where('id', schoolId)
      .forUpdate()
      .firstOrFail()
    const before = {
      days: await schoolTrialDays(trx, schoolId),
      extendedUntil: school.trialExtendedUntil?.toISO() ?? null,
    }
    if (change.mode === 'set' && before.days !== clampDays(change.days!)) {
      await applySchoolTrialDays(staff, schoolId, clampDays(change.days!), trx)
    }
    if (change.mode === 'clear' && before.days !== null) {
      await applySchoolTrialDays(staff, schoolId, null, trx)
    }
    if (change.mode === 'extend') {
      school.trialExtendedUntil = extendedSchoolUntil(school.trialExtendedUntil, change.days!)
    } else if (change.mode === 'clear') {
      school.trialExtendedUntil = null
    }
    await school.save()
    await logStaffActivity(
      staff,
      `trial.${change.mode}`,
      'school',
      school.id,
      {
        from: { days: before.days, extended_until: before.extendedUntil },
        to: {
          days: await schoolTrialDays(trx, schoolId),
          extended_until: school.trialExtendedUntil?.toISO() ?? null,
        },
      },
      trx
    )
    return school
  })
}

/** The school's own trial length, or null when it follows the default. */
async function schoolTrialDays(client: TransactionClientContract, schoolId: number) {
  const row = (await client
    .from('setting_values')
    .where({ key: 'trial.default_days', level: 'school', school_id: schoolId })
    .first()) as { value: number } | undefined
  return row ? Number(row.value) : null
}

/**
 * One person's own trial length. "Tambah" gives `days` more from the
 * later of today and the current end, so an ended trial opens again
 * ("can be extended when it ends", D-459). A trial that never started
 * starts now.
 */
export async function changeUserTrial(staff: StaffUser, userId: number, change: TrialChange) {
  const user = await User.findOrFail(userId)
  const status = await trialOf(user, db.connection())

  return db.transaction(async (trx) => {
    user.useTransaction(trx)
    const before = user.trialDays
    if (change.mode !== 'clear' && !user.trialStartedAt) {
      user.trialStartedAt = DateTime.now()
    }
    user.trialDays =
      change.mode === 'clear'
        ? null
        : change.mode === 'extend'
          ? extendedUserDays(status, change.days!)
          : clampDays(change.days!)
    await user.save()
    await logStaffActivity(
      staff,
      `trial.${change.mode}`,
      'user',
      user.id,
      { from: before, to: user.trialDays },
      trx
    )
    return user
  })
}

/**
 * Who may make a trial change: `trials.manage` within scope for any
 * change, or `trials.extend` within scope for "Tambah hari" up to the
 * limit set on the console settings page (D-481). A 403 otherwise.
 */
export async function authorizeTrialChange(
  ctx: HttpContext,
  change: TrialChange,
  target: { schoolId: number } | { userId: number }
) {
  const staff = await currentStaff(ctx)
  const reaches = (ability: 'trials.manage' | 'trials.extend') =>
    'schoolId' in target
      ? withinScope(staff, ability, target.schoolId)
      : withinScopeForUser(staff, ability, target.userId)
  if (await reaches('trials.manage')) return staff
  if (
    change.mode === 'extend' &&
    (change.days ?? 0) <= (await trialExtendMaxDays()) &&
    (await reaches('trials.extend'))
  ) {
    return staff
  }
  throw new StaffForbiddenException()
}
