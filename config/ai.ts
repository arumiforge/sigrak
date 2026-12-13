import env from '#start/env'

/**
 * AI layer settings (docs/final/ai-provider-engine.md). Starting values
 * only: the console keeps the model and timeout per purpose and the
 * gateway's limits as settings (D-315, RS-73).
 */
const driver = env.get('AI_PROVIDER', 'fake')

export type AiDriver = typeof driver

export type PurposeSettings = {
  /** Active model first, then the fallbacks tried on `model_unavailable`. */
  models: string[]
  /** Client timeout of one call (starting value of `.timeout_seconds`). */
  timeoutMs: number
}

/** Gemini 3.8 Flash by default (D-117); the fake driver answers within 2.5 s. */
function starting(timeoutMs: number): PurposeSettings {
  return driver === 'fake'
    ? { models: ['fake-flash'], timeoutMs: 2_500 }
    : { models: ['gemini-3.8-flash'], timeoutMs }
}

const aiConfig = {
  driver,

  /**
   * Templates name a purpose, never a model (ai-provider-engine.md,
   * Models and requests). These are the starting values: the console
   * keeps the active model, its fallbacks and the timeout per purpose
   * in the settings `ai.purpose.<purpose>.models` and
   * `.timeout_seconds` (D-315, app/configuration/registry/ai.ts). The
   * fake driver uses a model name of its own, so its runs never touch
   * the daily counters of a real model.
   */
  purposes: {
    demo: starting(90_000),
    document_long: starting(180_000),
    document_short: starting(90_000),
    game_content: starting(90_000),
    repair: starting(90_000),
  } satisfies Record<string, PurposeSettings>,

  /**
   * The gateway's budgets, cooldowns, circuit breaker, daily limits and
   * the active generations per teacher are settings (`ai.gateway.*`,
   * `ai.circuit_breaker.*`, `ai.daily_limit_per_key`,
   * `ai.max_active_generations_per_user`; app/configuration/registry/ai.ts).
   */
  gateway: {
    /** Backoff before each same-key retry of a transient error (+ up to 250 ms jitter). */
    transientBackoffMs: [1_000, 2_000],
    jitterMs: 250,
  },

  gemini: {
    baseUrl: env.get('AI_GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'),
  },

  fake: {
    /** How long a scripted call "thinks" before answering. */
    callDelayMs: 1_200,
  },
}

export default aiConfig
export type AiConfig = typeof aiConfig
