import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import type { AiConfig, PurposeSettings } from '#config/ai'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import { applyFromServer, type ChangeInput } from '#configuration/changes'
import { purposeModelsKey, purposeTimeoutKey } from '#configuration/registry/ai'
import { settings as configuration } from '#configuration/settings'
import { SchoolContext } from '#tenancy/school_context'
import { AIError, type AIErrorClass } from '#services/ai/contracts'
import { aiProviders } from '#services/ai/providers'
import {
  AI_TEST_PROVIDERS,
  hintOf,
  integrationChanges,
  currentIntegration,
  integrationValues,
  type AiTestKey,
  type AiTestProvider,
} from './store.js'

/**
 * The AI model per purpose (D-315): the purposes and their starting
 * values are code (config/ai.ts); the owner sets the active model and
 * an ordered fallback list per purpose in the console, stored as the
 * setting `ai.purpose.<purpose>.models` (RS-73 part c) and changed
 * through Ringkasan perubahan like any setting. A list may be as long
 * as the owner wants (D-572). The gateway reads the choice on every
 * step, so a change applies to the next step without a deploy. The test
 * button calls a model with Tim SIGRAK's own key, never a teacher's
 * (ai-provider-engine.md, Keys).
 */

/** Vendor model ids: letters, digits and `.-_/:` (e.g. `gemini-3.8-flash`). */
export const MODEL_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/:]{0,79}$/

const settings = () => app.config.get<AiConfig>('ai')

function purposeSettings(): Record<string, PurposeSettings> {
  return settings().purposes as Record<string, PurposeSettings>
}

/** The purposes templates may name, in config order. */
export function aiPurposes(): string[] {
  return Object.keys(purposeSettings())
}

export function isPurpose(purpose: string) {
  return Object.hasOwn(purposeSettings(), purpose)
}

export function startingModels(purpose: string): string[] {
  const found = purposeSettings()[purpose]
  if (!found) throw new Error(`Unknown AI purpose "${purpose}"`)
  return [...found.models]
}

/**
 * The models of a purpose in the order the gateway walks them (a daily
 * quota spent on every key, or `model_unavailable`; D-684): the console's
 * choice, or the starting value.
 */
export async function purposeModels(purpose: string): Promise<string[]> {
  const starting = startingModels(purpose)
  const models = await configuration.get<string[]>(purposeModelsKey(purpose))
  return Array.isArray(models) && models.length > 0 ? [...models] : starting
}

/** The models and timeout of a purpose for the gateway, both from the settings. */
export async function resolvePurpose(purpose: string): Promise<PurposeSettings | null> {
  if (!isPurpose(purpose)) return null
  const modelsKey = purposeModelsKey(purpose)
  const timeoutKey = purposeTimeoutKey(purpose)
  const values = await configuration.getMany([modelsKey, timeoutKey])
  const models = values[modelsKey] as string[]
  return {
    models: Array.isArray(models) && models.length > 0 ? [...models] : startingModels(purpose),
    timeoutMs: Math.round((values[timeoutKey] as number) * 1000),
  }
}

/** Trims, drops empty rows and repeats, keeping the first place of each model. */
export function normaliseModels(models: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of models) {
    const model = raw.trim()
    if (!model || seen.has(model)) continue
    seen.add(model)
    out.push(model)
  }
  return out
}

export class InvalidModelListException extends Error {
  constructor() {
    super('A purpose needs at least one valid model name')
    this.name = 'InvalidModelListException'
  }
}

/**
 * The change items that set the active model and fallbacks of a
 * purpose (none when nothing changes). Setting the starting value again
 * clears the stored value, so a later change of the config default
 * applies.
 */
export async function purposeModelChanges(
  purpose: string,
  input: string[]
): Promise<ChangeInput[]> {
  const models = normaliseModels(input)
  if (models.length === 0 || !models.every((model) => MODEL_NAME_PATTERN.test(model))) {
    throw new InvalidModelListException()
  }
  const key = purposeModelsKey(purpose)
  // Read past the cache: the change is built on the value in the database.
  const resolved = await configuration.resolve<string[]>(key, { fresh: true })
  if (JSON.stringify(resolved.value) === JSON.stringify(models)) return []
  const target = { level: 'global' } as const
  if (JSON.stringify(models) === JSON.stringify(startingModels(purpose))) {
    return resolved.source.kind === 'value' ? [{ key, target, clear: true }] : []
  }
  return [{ key, target, value: models }]
}

/** Back to the starting value of config/ai.ts. */
export async function purposeModelReset(purpose: string) {
  return purposeModelChanges(purpose, startingModels(purpose))
}

/**
 * Seeders and server commands only (never a request): applies the
 * models directly through the change flow. Returns whether anything
 * changed.
 */
export async function setPurposeModels(staff: StaffUser, purpose: string, models: string[]) {
  const inputs = await purposeModelChanges(purpose, models)
  if (inputs.length > 0) await applyFromServer(staff, inputs)
  return inputs.length > 0
}

/** When each purpose's stored list was last changed. */
async function storedSince(): Promise<Map<string, string>> {
  const client = SchoolContext.current()?.trx ?? db.connection()
  const rows = (await client
    .from('setting_values')
    .where('level', 'global')
    .whereIn('key', aiPurposes().map(purposeModelsKey))
    .whereNotNull('value')
    .select('key', 'updated_at')) as { key: string; updated_at: Date | string }[]
  return new Map(rows.map((row) => [row.key, new Date(row.updated_at).toISOString()]))
}

/** What the console page lists per purpose. */
export async function presentPurposes() {
  const since = await storedSince()
  return Promise.all(
    aiPurposes().map(async (purpose) => {
      const resolved = await configuration.resolve<string[]>(purposeModelsKey(purpose))
      const starting = startingModels(purpose)
      return {
        purpose,
        models: resolved.value.length > 0 ? [...resolved.value] : starting,
        starting,
        custom: resolved.source.kind === 'value',
        timeoutSeconds: await configuration.get<number>(purposeTimeoutKey(purpose)),
        updatedAt: since.get(purposeModelsKey(purpose)) ?? null,
      }
    })
  )
}

/* ----------------------------------------------------------------------
 * Tim SIGRAK's test keys (D-482: several per provider)
 * -------------------------------------------------------------------- */

/** Keys per provider. */
export const TEAM_KEYS_PER_PROVIDER = 10

/**
 * Providers SIGRAK has an adapter for (app/services/ai/providers.ts):
 * only their keys and models can be tested. OpenAI-compatible and
 * Anthropic keys are kept for when their adapters come.
 */
export const TESTABLE_PROVIDERS: readonly AiTestProvider[] = ['gemini']

export function isTestable(provider: AiTestProvider) {
  return TESTABLE_PROVIDERS.includes(provider)
}

/** The saved keys (`ai.team_keys`), decrypted; never hand them to a page. */
async function savedTeamKeys(): Promise<AiTestKey[]> {
  const value = await integrationValues('ai_team_key')
  return value.keys
}

/** The integrations page: keys grouped by provider, secrets as their last four characters. */
export async function presentTeamKeys() {
  const keys = await savedTeamKeys()
  return AI_TEST_PROVIDERS.map((provider) => ({
    provider,
    testable: isTestable(provider),
    keys: keys
      .filter((key) => key.provider === provider)
      .map((key) => ({
        id: key.id,
        label: key.label,
        baseUrl: key.baseUrl,
        addedAt: key.addedAt,
        ...hintOf(key.secret),
      })),
  }))
}

/** How many keys the model test button can use (the testable providers' keys). */
export async function testableKeyCount() {
  const keys = await savedTeamKeys()
  return keys.filter((key) => isTestable(key.provider)).length
}

export type AddTeamKeyOutcome =
  { outcome: 'added'; inputs: ChangeInput[] } | { outcome: 'duplicate' | 'full' }

/**
 * The change items that add a test key at the end of its provider's
 * list (the whole new list); the same key twice is refused.
 */
export async function teamKeyAdded(input: {
  provider: AiTestProvider
  label: string
  secret: string
  baseUrl: string | null
}): Promise<AddTeamKeyOutcome> {
  const current = await currentIntegration('ai_team_key')
  const keys = current.keys
  if (keys.some((key) => key.secret === input.secret)) return { outcome: 'duplicate' }
  if (keys.filter((key) => key.provider === input.provider).length >= TEAM_KEYS_PER_PROVIDER) {
    return { outcome: 'full' }
  }
  const key: AiTestKey = {
    id: randomUUID(),
    provider: input.provider,
    label: input.label,
    secret: input.secret,
    baseUrl: input.provider === 'openai_compatible' ? input.baseUrl : null,
    addedAt: new Date().toISOString(),
  }
  return {
    outcome: 'added',
    inputs: integrationChanges('ai_team_key', current, { keys: [...keys, key] }),
  }
}

/** Seeders and server commands only: adds a test key directly through the change flow. */
export async function addTeamKey(staff: StaffUser, input: Parameters<typeof teamKeyAdded>[0]) {
  const added = await teamKeyAdded(input)
  if (added.outcome === 'added') await applyFromServer(staff, added.inputs)
  return added.outcome
}

/** The change items that remove a test key (none for an unknown key). */
export async function teamKeyRemoved(id: string) {
  const current = await currentIntegration('ai_team_key')
  if (!current.keys.some((key) => key.id === id)) return []
  return integrationChanges('ai_team_key', current, {
    keys: current.keys.filter((key) => key.id !== id),
  })
}

/* ----------------------------------------------------------------------
 * Test button
 * -------------------------------------------------------------------- */

/** How long the console waits for a test answer. */
const TEST_TIMEOUT_MS = 30_000

export type ModelTestResult =
  | { ok: true; model: string; latencyMs: number }
  | { ok: false; model: string; reason: AIErrorClass | 'no_team_key' | 'unknown' }

/** Errors that belong to one key: the next key is tried. */
const KEY_ERRORS: readonly AIErrorClass[] = [
  'rate_limited',
  'rate_limited_daily',
  'key_invalid',
  'project_unavailable',
]

/** One short request with one key; never throws. */
async function callOnce(purpose: string, model: string, secret: string): Promise<ModelTestResult> {
  const started = Date.now()
  try {
    await aiProviders.resolve().generate({
      purpose,
      system: 'Jawab dengan satu kata.',
      parts: ['Balas dengan kata "siap".'],
      maxOutputTokens: 16,
      model,
      credential: { id: 0, secret },
      timeoutMs: TEST_TIMEOUT_MS,
      trace: { stepKey: 'console_test', attempt: 1 },
    })
    return { ok: true, model, latencyMs: Date.now() - started }
  } catch (error) {
    return { ok: false, model, reason: error instanceof AIError ? error.errorClass : 'unknown' }
  }
}

/**
 * Sends one short request to `model` with Tim SIGRAK's Gemini test keys
 * and reports whether it answered; a key out of quota or not valid
 * hands over to the next key. With AI_PROVIDER=fake the fake provider
 * answers (tests swap it), so no paid call ever runs outside
 * production. Each test is logged, since it spends Tim SIGRAK's quota.
 */
export async function testModel(
  staff: StaffUser,
  purpose: string,
  model: string
): Promise<ModelTestResult> {
  const saved = await savedTeamKeys()
  const keys = saved.filter((key) => isTestable(key.provider))
  let result: ModelTestResult = { ok: false, model, reason: 'no_team_key' }
  for (const key of keys) {
    result = await callOnce(purpose, model, key.secret)
    if (result.ok || !KEY_ERRORS.includes(result.reason as AIErrorClass)) break
  }
  await logStaffActivity(staff, 'ai_model.tested', 'ai_model', purpose, {
    model,
    ok: result.ok,
    ...(result.ok ? {} : { reason: result.reason }),
  })
  return result
}

export type KeyTestResult = ModelTestResult | { ok: false; model: null; reason: 'not_testable' }

/**
 * The test button of one key on the integrations page: one short
 * request with the active model of the first purpose. Only providers
 * with an adapter (TESTABLE_PROVIDERS); logged on the integration.
 * Returns null when the key is gone.
 */
export async function testTeamKey(staff: StaffUser, id: string): Promise<KeyTestResult | null> {
  const saved = await savedTeamKeys()
  const key = saved.find((candidate) => candidate.id === id)
  if (!key) return null
  let result: KeyTestResult
  if (!isTestable(key.provider)) {
    result = { ok: false, model: null, reason: 'not_testable' }
  } else {
    const purpose = aiPurposes()[0]
    const [model] = await purposeModels(purpose)
    result = await callOnce(purpose, model, key.secret)
  }
  await logStaffActivity(staff, 'integration.key_tested', 'integration', 'ai_team_key', {
    id: key.id,
    provider: key.provider,
    label: key.label,
    model: result.model,
    ok: result.ok,
    ...(result.ok ? {} : { reason: result.reason }),
  })
  return result
}
