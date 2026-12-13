import turnstileConfig from '#config/turnstile'
import {
  hintOf,
  integrationChanges,
  currentIntegration,
  readIntegration,
  type TurnstileSettings,
} from './store.js'

/**
 * Where the Turnstile settings come from (D-502, docs/fondasi/
 * settings.md precedence):
 *
 * - `env`: one of `TURNSTILE_ENABLED`, `TURNSTILE_SITE_KEY`,
 *   `TURNSTILE_SECRET_KEY` is set. Env decides; the console shows the
 *   values read-only ("Diatur oleh server").
 * - `console`: env is empty and the console holds values (the switch,
 *   the site key and the secret key, encrypted with the app key).
 * - `none`: neither; Turnstile is off.
 *
 * Turnstile is on only when switched on and both keys are set.
 */
export type TurnstileSource = 'env' | 'console' | 'none'

export type ActiveTurnstile = {
  source: TurnstileSource
  enabled: boolean
  siteKey: string
  secretKey: string
}

/* Test seam: pretend env holds these values (null: env empty). */
let envOverride: { value: TurnstileSettings | null } | null = null

export const turnstileSeams = {
  env(value: TurnstileSettings | null) {
    envOverride = { value }
  },
  restore() {
    envOverride = null
  },
}

function envSettings(): TurnstileSettings | null {
  if (envOverride) return envOverride.value
  const fromEnv = turnstileConfig.env
  if (fromEnv.enabled === undefined && !fromEnv.siteKey && !fromEnv.secretKey) return null
  return {
    enabled: fromEnv.enabled === true,
    siteKey: fromEnv.siteKey,
    secretKey: fromEnv.secretKey,
  }
}

/**
 * The settings in force now. A failed read of the console values throws
 * (fail closed): Turnstile never turns itself off because the database
 * or the app key had a problem; the caller refuses the form instead.
 */
export async function activeTurnstile(): Promise<ActiveTurnstile> {
  const fromEnv = envSettings()
  const source: TurnstileSource = fromEnv ? 'env' : 'none'
  const saved = fromEnv ? null : await readIntegration('turnstile', { failClosed: true })
  const value = fromEnv ?? saved?.value ?? null
  if (!value) return { source, enabled: false, siteKey: '', secretKey: '' }
  return {
    source: fromEnv ? 'env' : 'console',
    enabled: value.enabled && value.siteKey !== '' && value.secretKey !== '',
    siteKey: value.siteKey,
    secretKey: value.secretKey,
  }
}

/**
 * What Konsol › Integrasi shows: the switch and site key, the secret
 * only by its last four; `secretUnreadable` when the stored secret no
 * longer decrypts (or the read failed): forms are refused until it is
 * saved again.
 */
export async function presentTurnstile() {
  const fromEnv = envSettings()
  const saved = await readIntegration('turnstile')
  const shown = fromEnv ?? saved?.value ?? null
  // An unreadable secret keeps forms refused; the page still opens, says
  // so and lets the key be saved again.
  const active = await activeTurnstile().catch(() => null)
  return {
    source: active?.source ?? 'console',
    active: active?.enabled ?? false,
    secretUnreadable: active === null,
    saved: saved !== null,
    values: { enabled: shown?.enabled ?? false, siteKey: shown?.siteKey ?? '' },
    secretKey: hintOf(shown?.secretKey),
  }
}

export type TurnstileInput = { enabled: boolean; siteKey: string; secretKey?: string | null }

/**
 * The change items for the console values; an empty secret keeps the
 * saved one. The change flow logs a secret only as replaced or cleared.
 */
export async function turnstileChanges(input: TurnstileInput) {
  const current = await currentIntegration('turnstile')
  const next: Partial<TurnstileSettings> = { enabled: input.enabled, siteKey: input.siteKey }
  if (input.secretKey) next.secretKey = input.secretKey
  return integrationChanges('turnstile', current, next)
}
