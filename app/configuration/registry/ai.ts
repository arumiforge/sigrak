import aiConfig from '#config/ai'
import type { SettingEntry, SettingType } from '../types.js'

/**
 * The AI layer's settings (group `system`; docs/final/ai-provider-engine.md).
 * All are global, changed with `ai_models.manage` and applied by the
 * Pemilik (D-561). Only the type is checked (D-559). The gateway reads
 * them on every step, so a change applies to the next step.
 */

/**
 * `ai.purpose.<purpose>.models` (D-117, D-315, D-482, D-684): the chain,
 * active model first and then the fallbacks the gateway moves to when a
 * model's daily quota is spent on every key, or on `model_unavailable`.
 * No maximum count (D-572).
 */
export function purposeModelsKey(purpose: string) {
  return `ai.purpose.${purpose}.models`
}

/** `ai.purpose.<purpose>.timeout_seconds`: the client timeout of one call. */
export function purposeTimeoutKey(purpose: string) {
  return `ai.purpose.${purpose}.timeout_seconds`
}

export const AI_GATEWAY_KEYS = {
  maxAttemptsPerStep: 'ai.gateway.max_attempts_per_step',
  stepBudgetMinutes: 'ai.gateway.step_budget_minutes',
  sameKeyRetryMaxDelaySeconds: 'ai.gateway.same_key_retry_max_delay_seconds',
  defaultCooldownSeconds: 'ai.gateway.default_cooldown_seconds',
} as const

export const AI_CIRCUIT_BREAKER_KEYS = {
  failureThreshold: 'ai.circuit_breaker.failure_threshold',
  openMinutes: 'ai.circuit_breaker.open_minutes',
} as const

export const AI_DAILY_LIMIT_KEY = 'ai.daily_limit_per_key'
export const AI_MAX_ACTIVE_GENERATIONS_KEY = 'ai.max_active_generations_per_user'

/** One daily limit: requests per key on one model per day (Pacific). */
export type DailyLimit = { model: string; limit: number }

const common = {
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'ai_models.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'system',
} as const satisfies Partial<SettingEntry>

const entry = (key: string, type: SettingType, value: SettingEntry['default']): SettingEntry => ({
  key,
  type,
  default: value,
  ...common,
})

const purposes = Object.entries(aiConfig.purposes)

export const aiEntries: SettingEntry[] = [
  // One models list per purpose of config/ai.ts, whose starting value is the default.
  ...purposes.map(([purpose, starting]) =>
    entry(purposeModelsKey(purpose), { kind: 'non_empty_list', of: { kind: 'text' } }, () => [
      ...starting.models,
    ])
  ),
  // Timeout per purpose, as now in config/ai.ts: demo 90, document_long 180,
  // the others 90 seconds; the fake driver 2.5 s, hence a sub-second step.
  ...purposes.map(([purpose, starting]) =>
    entry(
      purposeTimeoutKey(purpose),
      { kind: 'duration_seconds', fractional: true },
      () => starting.timeoutMs / 1000
    )
  ),
  // Attempts per step across all keys, and wall time per step (ai-provider-engine.md, Budgets).
  entry(AI_GATEWAY_KEYS.maxAttemptsPerStep, { kind: 'positive_count' }, 4),
  entry(AI_GATEWAY_KEYS.stepBudgetMinutes, { kind: 'duration_minutes' }, 5),
  // A 429 with a suggested delay up to this is retried once on the same key.
  entry(AI_GATEWAY_KEYS.sameKeyRetryMaxDelaySeconds, { kind: 'duration_seconds' }, 20),
  // Cooldown of a (key, model) after a 429 without a usable delay (D-128).
  entry(AI_GATEWAY_KEYS.defaultCooldownSeconds, { kind: 'duration_seconds' }, 60),
  // Consecutive transient or timeout failures that open a key's circuit, and for how long (D-119).
  entry(AI_CIRCUIT_BREAKER_KEYS.failureThreshold, { kind: 'positive_count' }, 5),
  entry(AI_CIRCUIT_BREAKER_KEYS.openMinutes, { kind: 'duration_minutes' }, 5),
  // Requests per key per model per day (D-117, D-128, D-684; Google's free
  // tier, re-checked at build). A key at its count is skipped on that model
  // as after a daily 429. A model without a row is not counted against a
  // limit. A list of rows, since the model names are free text.
  entry(
    AI_DAILY_LIMIT_KEY,
    {
      kind: 'list',
      of: {
        kind: 'object',
        fields: { model: { kind: 'text' }, limit: { kind: 'positive_count' } },
      },
    },
    [
      { model: 'gemini-helium', limit: 20 },
      { model: 'gemini-3.8-flash', limit: 20 },
      { model: 'gemini-3.5-flash-lite', limit: 500 },
    ]
  ),
  // Generations a teacher may have queued or running at once (ai-provider-engine.md).
  entry(AI_MAX_ACTIVE_GENERATIONS_KEY, { kind: 'positive_count' }, 2),
]
