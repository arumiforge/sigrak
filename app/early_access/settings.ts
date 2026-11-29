import app from '@adonisjs/core/services/app'
import AppSetting from '#models/app_setting'
import type StaffUser from '#models/staff_user'
import type { EarlyAccessKind } from '#models/early_access_application'
import { writeSetting } from '#accounts/settings'
import env from '#start/env'

/**
 * Early-access settings in `app_settings` (RS-32, D-498), changed on
 * Konsol › Pengaturan by `settings.manage`, each change logged:
 *
 * - `early_access.enabled`: public sign-up goes through the beta
 *   application. With no row, env `EARLY_ACCESS` decides, else on in
 *   production and off elsewhere.
 * - `early_access.school_quota` / `early_access.teacher_quota`: how
 *   many schools and individual teachers may hold a beta place
 *   (defaults 20 and 100).
 * - `early_access.invitations_bypass_quota` (D-502): whether an
 *   invitation may go over the quota. Off by default: a link of a full
 *   kind cannot be made and is refused when used.
 */
const ENABLED_KEY = 'early_access.enabled'
const BYPASS_KEY = 'early_access.invitations_bypass_quota'

export const QUOTA_KEYS: Record<EarlyAccessKind, string> = {
  school: 'early_access.school_quota',
  teacher: 'early_access.teacher_quota',
}

export const DEFAULT_QUOTAS: Record<EarlyAccessKind, number> = { school: 20, teacher: 100 }

/** What a quota may be set to. */
export const QUOTA_RANGE = { min: 0, max: 100000 } as const

/** How long the free month is (D-498: one full month). */
export const BETA_MONTHS = 1

/** Days an early-access invitation stays valid unless revoked (D-498). */
export const INVITATION_VALID_DAYS = 14

/** Days the "Atur kata sandi" link of an approval mail stays valid. */
export const SETUP_LINK_VALID_DAYS = 7

/** The value in force while no console setting exists. */
export function earlyAccessDefault(): boolean {
  const fromEnv = env.get('EARLY_ACCESS')
  if (fromEnv) return fromEnv === 'on'
  return app.inProduction
}

const asEnabled = (value: unknown) => (typeof value === 'boolean' ? value : earlyAccessDefault())

function asQuota(kind: EarlyAccessKind) {
  return (value: unknown) => {
    const number = typeof value === 'number' ? value : Number(value)
    return Number.isInteger(number) && number >= QUOTA_RANGE.min && number <= QUOTA_RANGE.max
      ? number
      : DEFAULT_QUOTAS[kind]
  }
}

export async function earlyAccessEnabled(): Promise<boolean> {
  const row = await AppSetting.findBy('key', ENABLED_KEY)
  return asEnabled(row?.value)
}

const asBypass = (value: unknown) => value === true

export async function invitationsBypassQuota(): Promise<boolean> {
  const row = await AppSetting.findBy('key', BYPASS_KEY)
  return asBypass(row?.value)
}

export async function setInvitationsBypassQuota(staff: StaffUser, bypass: boolean) {
  await writeSetting(staff, BYPASS_KEY, bypass, asBypass)
}

export async function earlyAccessQuota(kind: EarlyAccessKind): Promise<number> {
  const row = await AppSetting.findBy('key', QUOTA_KEYS[kind])
  return asQuota(kind)(row?.value)
}

export async function setEarlyAccessEnabled(staff: StaffUser, enabled: boolean) {
  await writeSetting(staff, ENABLED_KEY, enabled, asEnabled)
}

export async function setEarlyAccessQuota(staff: StaffUser, kind: EarlyAccessKind, value: number) {
  await writeSetting(staff, QUOTA_KEYS[kind], value, asQuota(kind))
}

export const EARLY_ACCESS_SETTING_KEYS = {
  enabled: ENABLED_KEY,
  invitationsBypassQuota: BYPASS_KEY,
  ...QUOTA_KEYS,
}
