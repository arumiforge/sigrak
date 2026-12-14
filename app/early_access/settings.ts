import type { EarlyAccessKind } from '#models/early_access_application'
import { featureDefault } from '#configuration/features/entries'
import { featureRegistry } from '#configuration/features/registry'
import { features } from '#configuration/features/service'
import { settings } from '#configuration/settings'

/**
 * Early-access settings (RS-32, D-498; registry `business`, RS-73),
 * changed on Konsol › Pengaturan through the change flow
 * (RS-73 part b):
 *
 * - `features.early_access` (a feature switch since RS-74, D-576; only
 *   its Global target): public sign-up goes through the beta
 *   application. Env `EARLY_ACCESS` wins when set (D-431); with no
 *   value it is on in production and off elsewhere.
 * - `early_access.quota.school` / `early_access.quota.teacher`: how
 *   many schools and individual teachers may hold a beta place
 *   (defaults 20 and 100).
 * - `early_access.invitations_bypass_quota` (D-502): whether an
 *   invitation may go over the quota. Off by default: a link of a full
 *   kind cannot be made and is refused when used.
 * - `early_access.beta_length_months`, `early_access.invitation_valid_days`,
 *   `early_access.setup_link_valid_days`: the free period and how long
 *   the invitation and "Atur kata sandi" links stay valid.
 */
const ENABLED_KEY = 'features.early_access'
const BYPASS_KEY = 'early_access.invitations_bypass_quota'

export const QUOTA_KEYS: Record<EarlyAccessKind, string> = {
  school: 'early_access.quota.school',
  teacher: 'early_access.quota.teacher',
}

export const DEFAULT_QUOTAS: Record<EarlyAccessKind, number> = { school: 20, teacher: 100 }

/** How long the free beta period is, in months (D-498: one full month). */
export async function betaLengthMonths(): Promise<number> {
  return settings.get<number>('early_access.beta_length_months')
}

/** Days an early-access invitation stays valid unless revoked (D-498). */
export async function invitationValidDays(): Promise<number> {
  return settings.get<number>('early_access.invitation_valid_days')
}

/** Days the "Atur kata sandi" link of an approval mail stays valid. */
export async function setupLinkValidDays(): Promise<number> {
  return settings.get<number>('early_access.setup_link_valid_days')
}

/** The value in force while no console value and no env exist. */
export function earlyAccessDefault(): boolean {
  return featureDefault(featureRegistry.get(ENABLED_KEY))
}

export async function earlyAccessEnabled(): Promise<boolean> {
  return features.enabled(ENABLED_KEY)
}

/** True when the server's EARLY_ACCESS env sets the switch: the panel cannot change it then. */
export async function earlyAccessSetByServer(): Promise<boolean> {
  const evaluation = await features.evaluate(ENABLED_KEY)
  return evaluation.source.kind === 'env'
}

export async function invitationsBypassQuota(): Promise<boolean> {
  return settings.get<boolean>(BYPASS_KEY)
}

export async function earlyAccessQuota(kind: EarlyAccessKind): Promise<number> {
  return settings.get<number>(QUOTA_KEYS[kind])
}

export const EARLY_ACCESS_KEYS = { enabled: ENABLED_KEY, bypass: BYPASS_KEY }
