import type StaffUser from '#models/staff_user'
import { settings } from '#configuration/settings'

/**
 * Runtime settings Tim SIGRAK changes in the console. The registry
 * (`app/configuration/registry/`) holds each key's type and default
 * and the settings service resolves the value in force (RS-73, D-557);
 * these readers keep their names for the callers.
 */

/** Clamp for trial dates (removed with the other ranges in RS-73 part b, D-570). */
export const TRIAL_DAYS_RANGE = { min: 1, max: 3650 } as const

/** What a staff member may type for a length or an extension (form bounds until RS-73 part b, D-570). */
export const TRIAL_INPUT_RANGE = { min: 1, max: 365 } as const

const DEFAULT_TRIAL_DAYS_KEY = 'trial.default_days'

const TRIAL_EXTEND_MAX_KEY = 'trial.extend_max_days'

/**
 * Most days one "Tambah hari" from Penjualan or Koordinator wilayah may
 * add (`trials.extend`, internal-roles §3) while the console sets no
 * other limit (D-481); the registry default.
 */
export const DEFAULT_TRIAL_EXTEND_MAX_DAYS = 14

/**
 * The trial length for a teacher whose own account and schools set
 * none.
 */
export async function defaultTrialDays(): Promise<number> {
  return settings.get<number>(DEFAULT_TRIAL_DAYS_KEY)
}

/** The current "Tambah hari" limit for `trials.extend` (D-481). */
export async function trialExtendMaxDays(): Promise<number> {
  return settings.get<number>(TRIAL_EXTEND_MAX_KEY)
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
  // min and max are the console form's bounds until RS-73 part b drops them (D-570).
  sign_in_per_ip: { key: 'limits.sign_in_per_ip', fallback: 600, min: 60, max: 20000 },
  exam_sign_in_per_session: {
    key: 'limits.exam_sign_in_per_session',
    fallback: 900,
    min: 60,
    max: 20000,
  },
}

/**
 * The current value of a sign-in limit, read by the limiters on every
 * sign-in. A process reuses it for 30 seconds (the entry's `cacheTtl`),
 * so a change reaches every web and exam process within half a minute;
 * a database error falls back to the last value or the starting value.
 */
export async function signInLimit(name: SignInLimitKey): Promise<number> {
  return settings.get<number>(SIGN_IN_LIMITS[name].key)
}

/** Forgets the cached settings of this process (after a change, and in tests). */
export function clearSignInLimitCache() {
  settings.clearCache()
}

/**
 * Writes one global setting and its log row (from, to) in one staff
 * transaction (interim path until the change flow, RS-73 part b).
 */
export async function writeSetting(staff: StaffUser, key: string, value: number | boolean) {
  await settings.setGlobal(staff, key, value)
}

/**
 * Changes the default trial length and logs who changed it.
 */
export async function setDefaultTrialDays(staff: StaffUser, days: number) {
  await writeSetting(staff, DEFAULT_TRIAL_DAYS_KEY, days)
}

/**
 * Changes the "Tambah hari" limit and logs who changed it (D-481).
 */
export async function setTrialExtendMaxDays(staff: StaffUser, days: number) {
  await writeSetting(staff, TRIAL_EXTEND_MAX_KEY, days)
}

/** Changes a sign-in limit and logs who changed it (D-482). */
export async function setSignInLimit(staff: StaffUser, name: SignInLimitKey, value: number) {
  await writeSetting(staff, SIGN_IN_LIMITS[name].key, value)
}
