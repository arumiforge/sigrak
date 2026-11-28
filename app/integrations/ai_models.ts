import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import type { AiConfig, PurposeSettings } from '#config/ai'
import AiPurposeModel from '#models/ai_purpose_model'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import { AIError, type AIErrorClass } from '#services/ai/contracts'
import { aiProviders } from '#services/ai/providers'
import {
  AI_TEST_PROVIDERS,
  hintOf,
  readIntegration,
  writeIntegration,
  type AiTeamKeySettings,
  type AiTestKey,
  type AiTestProvider,
} from './store.js'

/**
 * The AI model per purpose (D-315): the purposes and their starting
 * values are code (config/ai.ts); the owner sets the active model and
 * an ordered fallback list per purpose in the console, stored in
 * `ai_purpose_models`. The gateway reads the choice on every step, so
 * a change applies to the next step without a deploy. Every change is
 * logged. The test button calls a model with Tim SIGRAK's own key,
 * never a teacher's (ai-provider-engine.md, Keys).
 */

/** Active model plus up to four fallbacks. */
export const MAX_MODELS_PER_PURPOSE = 5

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
 * The models of a purpose in the order the gateway tries them on
 * `model_unavailable`: the console's choice, or the starting value.
 */
export async function purposeModels(purpose: string): Promise<string[]> {
  const starting = startingModels(purpose)
  const row = await AiPurposeModel.findBy('purpose', purpose)
  return row && row.models.length > 0 ? [...row.models] : starting
}

/** The model list of a purpose for the gateway: models from the console, timeout from config. */
export async function resolvePurpose(purpose: string): Promise<PurposeSettings | null> {
  const found = purposeSettings()[purpose]
  if (!found) return null
  return { ...found, models: await purposeModels(purpose) }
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
    super('A purpose needs one to five valid model names')
    this.name = 'InvalidModelListException'
  }
}

/**
 * Sets the active model and fallbacks of a purpose and logs the change.
 * Setting the starting value again removes the console row, so a later
 * change of the config default applies.
 */
export async function setPurposeModels(staff: StaffUser, purpose: string, input: string[]) {
  const models = normaliseModels(input)
  if (
    models.length === 0 ||
    models.length > MAX_MODELS_PER_PURPOSE ||
    !models.every((model) => MODEL_NAME_PATTERN.test(model))
  ) {
    throw new InvalidModelListException()
  }
  const starting = startingModels(purpose)

  return db.transaction(async (trx) => {
    const row = await AiPurposeModel.query({ client: trx })
      .where('purpose', purpose)
      .forUpdate()
      .first()
    const before = row?.models ?? starting
    if (JSON.stringify(before) === JSON.stringify(models)) return false

    if (JSON.stringify(models) === JSON.stringify(starting)) {
      await row?.useTransaction(trx).delete()
    } else {
      await trx.rawQuery(
        `INSERT INTO ai_purpose_models (purpose, models, updated_by_staff_id, created_at, updated_at)
         VALUES (?, ?::text[], ?, now(), now())
         ON CONFLICT (purpose) DO UPDATE
           SET models = EXCLUDED.models, updated_by_staff_id = EXCLUDED.updated_by_staff_id,
               updated_at = now()`,
        [purpose, models, staff.id]
      )
    }
    await logStaffActivity(
      staff,
      'ai_model.updated',
      'ai_model',
      purpose,
      { from: before, to: models },
      trx
    )
    return true
  })
}

/** Back to the starting value of config/ai.ts. */
export async function resetPurposeModels(staff: StaffUser, purpose: string) {
  return setPurposeModels(staff, purpose, startingModels(purpose))
}

/** What the console page lists per purpose. */
export async function presentPurposes() {
  const rows = await AiPurposeModel.all()
  const byPurpose = new Map(rows.map((row) => [row.purpose, row]))
  return aiPurposes().map((purpose) => {
    const row = byPurpose.get(purpose)
    const starting = startingModels(purpose)
    return {
      purpose,
      models: row?.models.length ? row.models : starting,
      starting,
      custom: Boolean(row),
      timeoutSeconds: Math.round(purposeSettings()[purpose].timeoutMs / 1000),
      updatedAt: row ? row.updatedAt.toISO() : null,
    }
  })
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

/** The saved keys, with the single Gemini key of R2-03 read as the first one. */
export function teamKeysOf(value: AiTeamKeySettings | null | undefined): AiTestKey[] {
  if (!value) return []
  if (Array.isArray(value.keys)) return value.keys
  if (value.geminiKey) {
    return [
      {
        id: '00000000-0000-4000-8000-000000000000',
        provider: 'gemini',
        label: 'Gemini',
        secret: value.geminiKey,
        baseUrl: null,
        addedAt: new Date(0).toISOString(),
      },
    ]
  }
  return []
}

async function savedTeamKeys() {
  const saved = await readIntegration('ai_team_key')
  return teamKeysOf(saved?.value)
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

export type AddTeamKeyOutcome = 'added' | 'duplicate' | 'full'

/** Adds a test key at the end of its provider's list; the same key twice is refused. */
export async function addTeamKey(
  staff: StaffUser,
  input: { provider: AiTestProvider; label: string; secret: string; baseUrl: string | null }
): Promise<AddTeamKeyOutcome> {
  let outcome: AddTeamKeyOutcome = 'added'
  await writeIntegration(staff, 'ai_team_key', (before) => {
    const keys = teamKeysOf(before)
    if (keys.some((key) => key.secret === input.secret)) {
      outcome = 'duplicate'
      return null
    }
    if (keys.filter((key) => key.provider === input.provider).length >= TEAM_KEYS_PER_PROVIDER) {
      outcome = 'full'
      return null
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
      value: { keys: [...keys, key] },
      changes: { key_added: { id: key.id, provider: key.provider, label: key.label } },
      action: 'integration.key_added',
    }
  })
  return outcome
}

export async function removeTeamKey(staff: StaffUser, id: string) {
  return writeIntegration(staff, 'ai_team_key', (before) => {
    const keys = teamKeysOf(before)
    const key = keys.find((candidate) => candidate.id === id)
    if (!key) return null
    return {
      value: { keys: keys.filter((candidate) => candidate.id !== id) },
      changes: { key_removed: { id: key.id, provider: key.provider, label: key.label } },
      action: 'integration.key_removed',
    }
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
