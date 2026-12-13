import { settings } from '#configuration/settings'

/**
 * Runtime settings Tim SIGRAK changes in the console. The registry
 * (`app/configuration/registry/`) holds each key's type and default
 * and the settings service resolves the value in force (RS-73, D-557);
 * these readers keep their names for the callers.
 */

/**
 * The most days a trial length or an extension can hold. Technical, not
 * a business range (D-559, D-571): it keeps every end date one Postgres
 * and Luxon can store. Business limits are settings, such as
 * `trial.extend_max_days`.
 */
export const DAYS_TECHNICAL_MAX = 100_000

export const DEFAULT_TRIAL_DAYS_KEY = 'trial.default_days'

export const TRIAL_EXTEND_MAX_KEY = 'trial.extend_max_days'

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

/**
 * The days the console's "Tambah hari" forms start with: the trial form
 * (`trial.extend_default_days`) and the beta period form
 * (`early_access.extend_default_days`, D-498). One stamps query.
 */
export async function extendDefaultDays(): Promise<{ trial: number; beta: number }> {
  const values = await settings.getMany([
    'trial.extend_default_days',
    'early_access.extend_default_days',
  ])
  return {
    trial: values['trial.extend_default_days'] as number,
    beta: values['early_access.extend_default_days'] as number,
  }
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
export const SIGN_IN_LIMITS: Record<SignInLimitKey, { key: string; fallback: number }> = {
  sign_in_per_ip: { key: 'limits.sign_in_per_ip', fallback: 600 },
  exam_sign_in_per_session: { key: 'limits.exam_sign_in_per_session', fallback: 900 },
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
