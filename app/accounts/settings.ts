import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import AppSetting from '#models/app_setting'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'

/**
 * Runtime settings Tim SIGRAK changes in the console (app_settings).
 * Each key is typed here with its range and the value used when the
 * row is missing.
 */
export const TRIAL_DAYS_RANGE = { min: 1, max: 3650 } as const

/** What a staff member may type for a length or an extension. */
export const TRIAL_INPUT_RANGE = { min: 1, max: 365 } as const

const DEFAULT_TRIAL_DAYS_KEY = 'trial.default_days'

/** D-160: one week, unless the console says otherwise (D-459). */
const FALLBACK_TRIAL_DAYS = 7

const TRIAL_EXTEND_MAX_KEY = 'trial.extend_max_days'

/**
 * Most days one "Tambah hari" from Penjualan or Koordinator wilayah may
 * add (`trials.extend`, internal-roles §3) while the console sets no
 * other limit (D-481).
 */
export const DEFAULT_TRIAL_EXTEND_MAX_DAYS = 14

/** A whole number of days in range, else the fallback. */
function daysOr(value: unknown, range: { min: number; max: number }, fallback: number) {
  const days = typeof value === 'number' ? value : Number(value)
  return Number.isInteger(days) && days >= range.min && days <= range.max ? days : fallback
}

const asTrialDays = (value: unknown) => daysOr(value, TRIAL_DAYS_RANGE, FALLBACK_TRIAL_DAYS)
const asExtendMax = (value: unknown) =>
  daysOr(value, TRIAL_INPUT_RANGE, DEFAULT_TRIAL_EXTEND_MAX_DAYS)

/**
 * The trial length for a teacher whose own account and schools set
 * none.
 */
export async function defaultTrialDays(): Promise<number> {
  const row = await AppSetting.findBy('key', DEFAULT_TRIAL_DAYS_KEY)
  return asTrialDays(row?.value)
}

/** The current "Tambah hari" limit for `trials.extend` (D-481). */
export async function trialExtendMaxDays(): Promise<number> {
  const row = await AppSetting.findBy('key', TRIAL_EXTEND_MAX_KEY)
  return asExtendMax(row?.value)
}

/* ----------------------------------------------------------------------
 * Sign-in limits for schools behind one IP (D-479, D-482)
 * -------------------------------------------------------------------- */

export type SignInLimitKey = 'sign_in_per_ip' | 'exam_sign_in_per_session'

/**
 * The two flood brakes the admin sets on /pengaturan (D-482), with
 * their starting values from D-479: sign-ins per IP per minute on app.
 * and admin. (300 people, each may try twice) and sign-in attempts per
 * open exam session per minute on ujian. (300 pupils, three tries).
 */
export const SIGN_IN_LIMITS: Record<
  SignInLimitKey,
  { key: string; fallback: number; min: number; max: number }
> = {
  sign_in_per_ip: { key: 'limits.sign_in_per_ip', fallback: 600, min: 60, max: 20000 },
  exam_sign_in_per_session: {
    key: 'limits.exam_sign_in_per_session',
    fallback: 900,
    min: 60,
    max: 20000,
  },
}

/** How long a process keeps a limit before reading it again. */
export const SIGN_IN_LIMIT_CACHE_MS = 30_000

const limitCache = new Map<SignInLimitKey, { value: number; until: number }>()

function asLimit(name: SignInLimitKey) {
  const rule = SIGN_IN_LIMITS[name]
  return (value: unknown) => daysOr(value, rule, rule.fallback)
}

/**
 * The current value of a sign-in limit, read by the limiters on every
 * sign-in. Kept in the process for 30 seconds, so a change reaches
 * every web and exam process within half a minute; a database error
 * falls back to the last value or the starting value.
 */
export async function signInLimit(name: SignInLimitKey): Promise<number> {
  const cached = limitCache.get(name)
  if (cached && cached.until > Date.now()) return cached.value
  let value: number
  try {
    const row = await AppSetting.findBy('key', SIGN_IN_LIMITS[name].key)
    value = asLimit(name)(row?.value)
  } catch {
    value = cached?.value ?? SIGN_IN_LIMITS[name].fallback
  }
  limitCache.set(name, { value, until: Date.now() + SIGN_IN_LIMIT_CACHE_MS })
  return value
}

/** Forgets the cached limits of this process (after a change, and in tests). */
export function clearSignInLimitCache() {
  limitCache.clear()
}

/**
 * Writes one setting and its log row (from, to) in one transaction.
 * `read` turns the stored value (or its absence) into the value in
 * force, so the log shows what applied before.
 */
export async function writeSetting<Value extends number | boolean>(
  staff: StaffUser,
  key: string,
  value: Value,
  read: (raw: unknown) => Value
) {
  await db.transaction(async (trx: TransactionClientContract) => {
    const before = await AppSetting.query({ client: trx }).where('key', key).forUpdate().first()
    await trx.rawQuery(
      `INSERT INTO app_settings (key, value, updated_by_staff_id, created_at, updated_at)
       VALUES (?, ?::jsonb, ?, now(), now())
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value, updated_by_staff_id = EXCLUDED.updated_by_staff_id, updated_at = now()`,
      [key, JSON.stringify(value), staff.id]
    )
    await logStaffActivity(
      staff,
      'setting.updated',
      'setting',
      key,
      { from: read(before?.value), to: value },
      trx
    )
  })
}

/**
 * Changes the default trial length and logs who changed it.
 */
export async function setDefaultTrialDays(staff: StaffUser, days: number) {
  await writeSetting(staff, DEFAULT_TRIAL_DAYS_KEY, days, asTrialDays)
}

/**
 * Changes the "Tambah hari" limit and logs who changed it (D-481).
 */
export async function setTrialExtendMaxDays(staff: StaffUser, days: number) {
  await writeSetting(staff, TRIAL_EXTEND_MAX_KEY, days, asExtendMax)
}

/** Changes a sign-in limit and logs who changed it (D-482). */
export async function setSignInLimit(staff: StaffUser, name: SignInLimitKey, value: number) {
  await writeSetting(staff, SIGN_IN_LIMITS[name].key, value, asLimit(name))
  clearSignInLimitCache()
}
