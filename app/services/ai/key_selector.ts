import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import redis from '@adonisjs/redis/services/main'
import {
  AI_CIRCUIT_BREAKER_KEYS,
  AI_DAILY_LIMIT_KEY,
  type DailyLimit,
} from '#configuration/registry/ai'
import { settings } from '#configuration/settings'
import AiCredential from '#models/ai_credential'

const store = () => redis.connection('ai')

/** `daily`: until Pacific midnight after a daily 429; `short`: a per-minute wait. */
export type CooldownKind = 'daily' | 'short'

/** A cooldown longer than this, stored without its kind, was a daily one. */
const LEGACY_DAILY_MIN_MS = 60 * 60_000

/**
 * The kind of a stored cooldown. Values written before the kind was kept
 * hold an ISO time: one with more than an hour left was a daily 429
 * (until Pacific midnight), since per-minute waits are short.
 */
function kindOf(stored: string | null, remainingMs: number): CooldownKind {
  if (stored === 'daily' || stored === 'short') return stored
  return remainingMs > LEGACY_DAILY_MIN_MS ? 'daily' : 'short'
}

/** The daily limit of a model (`ai.daily_limit_per_key`); undefined when it is not counted. */
async function dailyLimitOf(model: string): Promise<number | undefined> {
  const limits = await settings.get<DailyLimit[]>(AI_DAILY_LIMIT_KEY)
  return limits.find((row) => row.model === model)?.limit
}

/** Google resets daily quotas at midnight Pacific time. */
const PACIFIC = 'America/Los_Angeles'

function dailyKey(credentialId: number, model: string) {
  const day = DateTime.now().setZone(PACIFIC).toISODate()
  return `daily:${credentialId}:${model}:${day}`
}

/**
 * No key can take the call. `availableAt` is the earliest time one is
 * usable again, when that is known (the teacher is told to retry then).
 */
export class NoUsableKeyError extends Error {
  /**
   * `dailyOnly`: every key left out on this model is out for its daily
   * quota (a daily 429 or the `ai.daily_limit_per_key` count) and none
   * waits on a per-minute cooldown, so the gateway may move to the next
   * model of the chain (D-684). Keys with an open circuit or excluded
   * from the step do not count either way.
   */
  constructor(
    readonly reason: 'no_keys' | 'all_unavailable',
    readonly availableAt: DateTime | null,
    readonly dailyOnly = false
  ) {
    super(reason === 'no_keys' ? 'The user has no active AI key' : 'Every AI key is unavailable')
    this.name = 'NoUsableKeyError'
  }
}

/**
 * Health state of keys: cooldowns per (key, model) and daily counters
 * in Redis (D-128), circuit breaker and invalid state in the database.
 */
export const keyHealth = {
  nextPacificMidnight(): DateTime {
    return DateTime.now().setZone(PACIFIC).plus({ days: 1 }).startOf('day')
  },

  /**
   * Cools a (key, model) down until `until`. A `daily` cooldown (a daily
   * 429, until Pacific midnight) is marked as such, so the gateway can
   * tell a spent daily quota from a per-minute wait (D-684).
   */
  async coolDown(credentialId: number, model: string, until: DateTime, kind: CooldownKind = 'short') {
    const ms = Math.ceil(until.diffNow().as('milliseconds'))
    if (ms > 0) {
      await store().set(`cooldown:${credentialId}:${model}`, kind, 'PX', ms)
    }
  },

  async cooldownUntil(credentialId: number, model: string): Promise<DateTime | null> {
    const cooldown = await this.cooldown(credentialId, model)
    return cooldown?.until ?? null
  },

  /** The cooldown of a (key, model) and its kind, or null. */
  async cooldown(
    credentialId: number,
    model: string
  ): Promise<{ until: DateTime; kind: CooldownKind } | null> {
    const key = `cooldown:${credentialId}:${model}`
    const [kind, ms] = await Promise.all([store().get(key), store().pttl(key)])
    if (ms <= 0) return null
    return { until: DateTime.now().plus({ milliseconds: ms }), kind: kindOf(kind, ms) }
  },

  /**
   * Whether a key's daily quota on a model is spent: a daily cooldown, or
   * its count for today at the model's `ai.daily_limit_per_key`.
   */
  async dailySpent(credentialId: number, model: string): Promise<boolean> {
    const cooldown = await this.cooldown(credentialId, model)
    if (cooldown?.kind === 'daily') return true
    const limit = await dailyLimitOf(model)
    return limit !== undefined && (await this.dailyCount(credentialId, model)) >= limit
  },

  /** Counts one request of a key on a model for today (Pacific). */
  async countRequest(credentialId: number, model: string) {
    const key = dailyKey(credentialId, model)
    const count = await store().incr(key)
    if (count === 1) {
      await store().expire(key, 2 * 24 * 3600)
    }
    return count
  },

  async dailyCount(credentialId: number, model: string) {
    return Number((await store().get(dailyKey(credentialId, model))) ?? 0)
  },

  async recordSuccess(credentialId: number) {
    await AiCredential.query().where('id', credentialId).update({
      consecutive_failures: 0,
      circuit_open_until: null,
      last_success_at: new Date(),
    })
  },

  /**
   * A transient failure or timeout. After `ai.circuit_breaker.failure_threshold`
   * in a row the circuit opens for `ai.circuit_breaker.open_minutes`; when it ends, the key gets calls again and the next
   * failure reopens it at once (one probe).
   */
  async recordFailure(credentialId: number) {
    const values = await settings.getMany(Object.values(AI_CIRCUIT_BREAKER_KEYS))
    const threshold = values[AI_CIRCUIT_BREAKER_KEYS.failureThreshold] as number
    const openMinutes = values[AI_CIRCUIT_BREAKER_KEYS.openMinutes] as number
    await db.rawQuery(
      `UPDATE ai_credentials
          SET consecutive_failures = consecutive_failures + 1,
              circuit_open_until = CASE
                WHEN consecutive_failures + 1 >= ? THEN now() + (? * interval '1 minute')
                ELSE circuit_open_until END,
              updated_at = now()
        WHERE id = ?`,
      [threshold, openMinutes, credentialId]
    )
  },

  async markInvalid(credentialId: number, reason: string) {
    await AiCredential.query()
      .where('id', credentialId)
      .update({ status: 'invalid', invalid_reason: reason })
  },
}

/**
 * Picks the key for a call (ai-provider-engine.md, Key selection):
 * sticky per generation, then round robin over the usable keys, with
 * backup keys only when no normal key is usable (D-119).
 */
export class KeySelector {
  async select(
    userId: number,
    model: string,
    options: { pinnedId?: number | null; excluded?: Set<number> } = {}
  ): Promise<AiCredential> {
    const credentials = await AiCredential.query()
      .where('user_id', userId)
      .where('status', 'active')
      .orderBy('id', 'asc')
    if (credentials.length === 0) {
      throw new NoUsableKeyError('no_keys', null)
    }

    const now = DateTime.now()
    const limit = await dailyLimitOf(model)
    const usable: AiCredential[] = []
    let availableAt: DateTime | null = null
    const later = (time: DateTime) => {
      if (!availableAt || time < availableAt) availableAt = time
    }
    // Keys out for their daily quota on this model, and keys waiting on a
    // per-minute cooldown on it. A key with an open circuit counts as
    // neither: its circuit holds on every model, so it neither keeps the
    // step on this model nor is it a reason to move (D-684).
    let dailyOut = 0
    let waiting = 0

    for (const credential of credentials) {
      const cooldown = await keyHealth.cooldown(credential.id, model)
      const circuit = credential.circuitOpenUntil
      const overDailyLimit =
        limit !== undefined && (await keyHealth.dailyCount(credential.id, model)) >= limit

      // A key excluded for this step still tells when it is usable again.
      if (cooldown?.kind === 'daily' || overDailyLimit) {
        later(cooldown?.kind === 'daily' ? cooldown.until : keyHealth.nextPacificMidnight())
        dailyOut++
      } else if (circuit && circuit > now) {
        later(cooldown && cooldown.until > circuit ? cooldown.until : circuit)
      } else if (cooldown) {
        later(cooldown.until)
        waiting++
      } else if (!options.excluded?.has(credential.id)) usable.push(credential)
    }

    const pinned = usable.find((credential) => credential.id === options.pinnedId)
    if (pinned) {
      return pinned
    }

    const normal = usable.filter((credential) => !credential.isBackup)
    const pool = normal.length > 0 ? normal : usable
    if (pool.length === 0) {
      throw new NoUsableKeyError('all_unavailable', availableAt, dailyOut > 0 && waiting === 0)
    }

    const turn = await store().incr(`rr:${userId}`)
    return pool[(turn - 1) % pool.length]
  }
}
