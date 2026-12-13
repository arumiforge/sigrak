import { createHash } from 'node:crypto'
import type { ChangeInput } from '#configuration/changes'
import { LEGACY_FIELDS } from '#configuration/legacy_integrations'
import { registry } from '#configuration/registry'
import { SecretUnreadableError, settings } from '#configuration/settings'
import { defaultOf, hasSecret, lastFourOf, type SettingValue } from '#configuration/types'

/**
 * Integration settings set in the console instead of env (D-431,
 * Fondasi F-005). Core secrets (database, APP_KEY, backup keys) stay in
 * env and never come here.
 *
 * Since RS-73 part c each field is a registry entry (`mail.smtp.host`,
 * `mail.smtp.password`, …; app/configuration/registry/integrations.ts)
 * read through the settings service: plain fields with `settings.get`,
 * secrets and the key lists holding one with `settings.getSecret`,
 * which decrypts inside a staff transaction. A change is a set of
 * `ChangeInput`s that goes through the change flow (Ringkasan
 * perubahan, Pemilik's code or Persetujuan) and is logged there, a
 * secret only as "replaced" or "cleared". Pages get the values through
 * each integration's `present` function: plain fields in full, secrets
 * only as their last four characters.
 */

export type MailSecurity = 'starttls' | 'tls'

/** SMTP for transactional mail (D-110, D-431); used only while MAIL_MAILER is empty in env. */
export type MailSettings = {
  host: string
  port: number
  security: MailSecurity
  username: string
  password: string
  fromAddress: string
  fromName: string
}

/** One of the owner's OpenAI-compatible keys for the chatbot (D-393, F-019). */
export type ChatbotKey = { id: string; label: string; secret: string; addedAt: string }

export type ChatbotSettings = {
  baseUrl: string
  model: string
  /** Tried in order, with failover (F-019). */
  keys: ChatbotKey[]
}

/** S3-compatible storage (R2, D-400) for files without personal data (app/services/storage). */
export type StorageSettings = {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
}

/** Providers Tim SIGRAK keeps test keys for (D-482). */
export const AI_TEST_PROVIDERS = ['gemini', 'openai_compatible', 'anthropic'] as const
export type AiTestProvider = (typeof AI_TEST_PROVIDERS)[number]

/** One of Tim SIGRAK's test keys; `baseUrl` only for OpenAI-compatible providers. */
export type AiTestKey = {
  id: string
  provider: AiTestProvider
  label: string
  secret: string
  baseUrl: string | null
  addedAt: string
}

/**
 * Tim SIGRAK's own test keys, several per provider (D-482), for the
 * console test buttons (D-315); never used for a teacher's generation.
 * The single `geminiKey` of R2-03 became the first Gemini key when the
 * values were copied into `ai.team_keys` (part c).
 */
export type AiTeamKeySettings = { keys: AiTestKey[] }

/** Cloudflare Turnstile on public forms and sign-in (D-502, app/integrations/turnstile.ts). */
export type TurnstileSettings = {
  enabled: boolean
  siteKey: string
  secretKey: string
}

export type IntegrationPayloads = {
  mail: MailSettings
  chatbot: ChatbotSettings
  storage: StorageSettings
  ai_team_key: AiTeamKeySettings
  turnstile: TurnstileSettings
}

export type IntegrationKey = keyof IntegrationPayloads

export const INTEGRATION_KEYS: IntegrationKey[] = [
  'mail',
  'chatbot',
  'storage',
  'ai_team_key',
  'turnstile',
]

/** Shown instead of a secret: whether it is set and its last four characters. */
export type SecretHint = { set: boolean; last4: string | null }

export function hintOf(secret: string | null | undefined): SecretHint {
  if (!secret) return { set: false, last4: null }
  return { set: true, last4: lastFourOf(secret) }
}

/** The registry key of each field, per integration. */
export const INTEGRATION_FIELDS = LEGACY_FIELDS as {
  [K in IntegrationKey]: Record<keyof IntegrationPayloads[K] & string, string>
}

const GLOBAL = { level: 'global' } as const

/** A field as stored (a test key's missing base URL is empty text). */
function toStored(key: string, value: unknown): SettingValue {
  if (key === 'ai.team_keys' && Array.isArray(value)) {
    return (value as AiTestKey[]).map((item) => ({ ...item, baseUrl: item.baseUrl ?? '' }))
  }
  return value as SettingValue
}

function fromStored(key: string, value: SettingValue): unknown {
  if (key === 'ai.team_keys' && Array.isArray(value)) {
    return (value as unknown as AiTestKey[]).map((item) => ({
      ...item,
      baseUrl: item.baseUrl || null,
    }))
  }
  return value
}

export interface SavedIntegration<K extends IntegrationKey> {
  /** Every field, the default where none is stored. */
  value: IntegrationPayloads[K]
  /** Fields with a stored value. */
  stored: (keyof IntegrationPayloads[K] & string)[]
  /** Changes whenever a value does (for reusing a mailer or a disk). */
  stamp: string
}

/** `failClosed` and `fresh` of the settings service (`SettingContext`). */
type ReadOptions = { failClosed?: boolean; fresh?: boolean }

/**
 * The values of an integration, or null when the console holds none.
 * Secrets are decrypted (staff role); never hand the result to a page.
 * `failClosed`: a failed read throws (no silent fallback to defaults).
 */
export async function readIntegration<K extends IntegrationKey>(
  key: K,
  options: ReadOptions = {}
): Promise<SavedIntegration<K> | null> {
  const value: Record<string, unknown> = {}
  const stored: string[] = []
  for (const [field, settingKey] of Object.entries(INTEGRATION_FIELDS[key])) {
    const entry = registry.get(settingKey as string)
    let resolved
    try {
      resolved = hasSecret(entry.type)
        ? await settings.getSecret(entry.key, options)
        : await settings.resolve(entry.key, options)
    } catch (error) {
      // Building a change: a single secret that no longer decrypts reads as
      // empty but stored, so it can be saved again or cleared. A key list
      // never does: a change built on part of it would drop the rest.
      if (!(
        options.fresh &&
        error instanceof SecretUnreadableError &&
        entry.type.kind === 'secret'
      )) {
        throw error
      }
      value[field] = fromStored(entry.key, defaultOf(entry))
      stored.push(field)
      continue
    }
    value[field] = fromStored(entry.key, resolved.value)
    if (resolved.source.kind === 'value') stored.push(field)
  }
  if (stored.length === 0) return null
  const stamp = createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)
  return { value: value as IntegrationPayloads[K], stored: stored as never, stamp }
}

/** The values in force, defaults where none is stored. */
export async function integrationValues<K extends IntegrationKey>(
  key: K,
  options: ReadOptions = {}
) {
  const saved = await readIntegration(key, options)
  if (saved) return saved.value
  const value: Record<string, unknown> = {}
  for (const [field, settingKey] of Object.entries(INTEGRATION_FIELDS[key])) {
    value[field] = fromStored(settingKey as string, defaultOf(registry.get(settingKey as string)))
  }
  return value as IntegrationPayloads[K]
}

/**
 * The values in force read from the database, past the process cache,
 * for building a change: a key list or payload taken from a cache
 * another web process has outdated would overwrite the newer value.
 * A failed or undecryptable read throws.
 */
export function currentIntegration<K extends IntegrationKey>(key: K) {
  return integrationValues(key, { fresh: true })
}

/**
 * The change items that turn `current` into `next`, one per field that
 * differs. A field set back to its default is cleared, so the default
 * (or a later new default) applies; an empty secret clears too.
 */
export function integrationChanges<K extends IntegrationKey>(
  key: K,
  current: IntegrationPayloads[K],
  next: Partial<IntegrationPayloads[K]>
): ChangeInput[] {
  const inputs: ChangeInput[] = []
  const fields = INTEGRATION_FIELDS[key] as Record<string, string>
  for (const [field, raw] of Object.entries(next)) {
    const settingKey = fields[field]
    if (!settingKey || raw === undefined) continue
    const before = toStored(settingKey, (current as Record<string, unknown>)[field])
    const after = toStored(settingKey, raw)
    if (JSON.stringify(before) === JSON.stringify(after)) continue
    const fallback = defaultOf(registry.get(settingKey))
    inputs.push(
      JSON.stringify(after) === JSON.stringify(fallback)
        ? { key: settingKey, target: GLOBAL, clear: true }
        : { key: settingKey, target: GLOBAL, value: after }
    )
  }
  return inputs
}

/** "Hapus pengaturan": clear items for every stored field (env or the defaults apply again). */
export async function clearIntegrationChanges(key: IntegrationKey): Promise<ChangeInput[]> {
  const saved = await readIntegration(key, { fresh: true })
  if (!saved) return []
  const fields = INTEGRATION_FIELDS[key] as Record<string, string>
  return saved.stored.map((field) => ({ key: fields[field], target: GLOBAL, clear: true }))
}
