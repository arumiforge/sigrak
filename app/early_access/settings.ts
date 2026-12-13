import type StaffUser from '#models/staff_user'
import type { EarlyAccessKind } from '#models/early_access_application'
import { writeSetting } from '#accounts/settings'
import { registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import { defaultOf } from '#configuration/types'

/**
 * Early-access settings (RS-32, D-498; registry `business`, RS-73),
 * changed on Konsol › Pengaturan by `settings.manage`, each change
 * logged:
 *
 * - `features.early_access`: public sign-up goes through the beta
 *   application. Env `EARLY_ACCESS` wins when set (D-431); with no
 *   value it is on in production and off elsewhere.
 * - `early_access.quota.school` / `early_access.quota.teacher`: how
 *   many schools and individual teachers may hold a beta place
 *   (defaults 20 and 100).
 * - `early_access.invitations_bypass_quota` (D-502): whether an
 *   invitation may go over the quota. Off by default: a link of a full
 *   kind cannot be made and is refused when used.
 */
const ENABLED_KEY = 'features.early_access'
const BYPASS_KEY = 'early_access.invitations_bypass_quota'

export const QUOTA_KEYS: Record<EarlyAccessKind, string> = {
  school: 'early_access.quota.school',
  teacher: 'early_access.quota.teacher',
}

export const DEFAULT_QUOTAS: Record<EarlyAccessKind, number> = { school: 20, teacher: 100 }

/** What the console form accepts for a quota (until RS-73 part b, D-570). */
export const QUOTA_RANGE = { min: 0, max: 100000 } as const

/** How long the free month is (D-498: one full month). */
export const BETA_MONTHS = 1

/** Days an early-access invitation stays valid unless revoked (D-498). */
export const INVITATION_VALID_DAYS = 14

/** Days the "Atur kata sandi" link of an approval mail stays valid. */
export const SETUP_LINK_VALID_DAYS = 7

/** The value in force while no console value and no env exist. */
export function earlyAccessDefault(): boolean {
  return defaultOf(registry.get(ENABLED_KEY)) as boolean
}

export async function earlyAccessEnabled(): Promise<boolean> {
  return settings.get<boolean>(ENABLED_KEY)
}

/** True when the server's EARLY_ACCESS env sets the switch: the panel cannot change it then. */
export async function earlyAccessSetByServer(): Promise<boolean> {
  const resolved = await settings.resolve(ENABLED_KEY)
  return resolved.source.kind === 'env'
}

export async function invitationsBypassQuota(): Promise<boolean> {
  return settings.get<boolean>(BYPASS_KEY)
}

export async function setInvitationsBypassQuota(staff: StaffUser, bypass: boolean) {
  await writeSetting(staff, BYPASS_KEY, bypass)
}

export async function earlyAccessQuota(kind: EarlyAccessKind): Promise<number> {
  return settings.get<number>(QUOTA_KEYS[kind])
}

export async function setEarlyAccessEnabled(staff: StaffUser, enabled: boolean) {
  await writeSetting(staff, ENABLED_KEY, enabled)
}

export async function setEarlyAccessQuota(staff: StaffUser, kind: EarlyAccessKind, value: number) {
  await writeSetting(staff, QUOTA_KEYS[kind], value)
}

export const EARLY_ACCESS_SETTING_KEYS = {
  enabled: ENABLED_KEY,
  invitationsBypassQuota: BYPASS_KEY,
  ...QUOTA_KEYS,
}
