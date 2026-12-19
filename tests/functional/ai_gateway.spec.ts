import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import redis from '@adonisjs/redis/services/main'
import { DateTime } from 'luxon'
import { DEFAULT_MODEL_CHAIN } from '#config/ai'
import { AI_DAILY_LIMIT_KEY, aiEntries } from '#configuration/registry/ai'
import { settings } from '#configuration/settings'
import AiCredential from '#models/ai_credential'
import AiUsageLog from '#models/ai_usage_log'
import { AIGateway, AIGatewayError } from '#services/ai/ai_gateway'
import { FakeProvider, type FakeOutcome } from '#services/ai/fake_provider'
import { keyHealth } from '#services/ai/key_selector'
import { createAiKeys, createSchool, createTeacher, overrideConfig } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'

const MODEL = 'fake-flash'

const request = {
  purpose: 'demo',
  system: 'Uji',
  parts: ['Data uji'],
  responseSchema: { type: 'object' },
}

const rateLimited = (retryAfterMs?: number): FakeOutcome => ({
  kind: 'error',
  errorClass: 'rate_limited',
  httpStatus: 429,
  retryAfterMs,
})

async function setup(keyCount = 3, backup: string[] = []) {
  const school = await createSchool('SD Uji AI')
  const teacher = await createTeacher(school)
  const keys = await createAiKeys(teacher, keyCount, backup)
  return { teacher, keys, call: { request, userId: teacher.id, schoolId: school.id } }
}

async function outcomeNames(userId: number) {
  const rows = await outcomes(userId)
  return rows.map(([, outcome]) => outcome)
}

async function outcomes(userId: number) {
  const logs = await AiUsageLog.query({ connection: 'owner' })
    .where('user_id', userId)
    .orderBy('id', 'asc')
  return logs.map((log) => [log.aiCredentialId, log.outcome] as const)
}

/**
 * The AI gateway with the fake provider: key rotation, failover and the
 * error table of ai-provider-engine.md (R0-06).
 */
test.group('AI gateway', (group) => {
  // Committed rows: the gateway logs on the tenant connection (R2-12).
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    await redis.connection('ai').flushdb()
  })
  group.each.setup(() => setGlobalSetting('ai.purpose.demo.timeout_seconds', 0.1))
  group.each.setup(() =>
    overrideConfig({
      'ai.gateway.transientBackoffMs': [5, 10],
      'ai.gateway.jitterMs': 0,
    })
  )

  test('a 429 without a short delay fails over and cools the key down', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([rateLimited(30_000)])

    const result = await new AIGateway(provider).run(call)

    assert.equal(provider.calls[0].credentialId, keys[0].id)
    assert.notEqual(result.credentialId, keys[0].id)
    assert.equal(result.attempts, 2)
    const until = await keyHealth.cooldownUntil(keys[0].id, MODEL)
    assert.isNotNull(until)
    assert.isAbove(until!.diffNow().as('seconds'), 25)
    assert.deepEqual(await outcomes(call.userId), [
      [keys[0].id, 'rate_limited'],
      [result.credentialId, 'success'],
    ])
  })

  test('a 429 with a short suggested delay is retried once on the same key', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([rateLimited(20)])

    const result = await new AIGateway(provider).run(call)

    assert.deepEqual(
      provider.calls.map((entry) => entry.credentialId),
      [keys[0].id, keys[0].id]
    )
    assert.equal(result.credentialId, keys[0].id)
    assert.isNull(await keyHealth.cooldownUntil(keys[0].id, MODEL))
  })

  test('a timeout is retried once on the same key, then fails over', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([{ kind: 'hang' }, { kind: 'hang' }])

    const result = await new AIGateway(provider).run(call)

    assert.deepEqual(provider.calls.map((entry) => entry.credentialId).slice(0, 2), [
      keys[0].id,
      keys[0].id,
    ])
    assert.notEqual(result.credentialId, keys[0].id)
    assert.deepEqual(await outcomeNames(call.userId), ['timeout', 'timeout', 'success'])
    const first = await AiCredential.findOrFail(keys[0].id)
    assert.equal(first.consecutiveFailures, 2)
  })

  test('an empty reply fails over to the next key', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([{ kind: 'empty' }])

    const result = await new AIGateway(provider).run(call)

    assert.equal(provider.calls[0].credentialId, keys[0].id)
    assert.notEqual(result.credentialId, keys[0].id)
    assert.deepEqual(await outcomeNames(call.userId), ['empty_reply', 'success'])
  })

  test('transient errors back off on the same key, then fail over', async ({ assert }) => {
    const { keys, call } = await setup()
    const transient: FakeOutcome = { kind: 'error', errorClass: 'transient', httpStatus: 503 }
    const provider = FakeProvider.sequence([transient, transient, transient])

    const result = await new AIGateway(provider).run(call)

    assert.deepEqual(provider.calls.map((entry) => entry.credentialId).slice(0, 3), [
      keys[0].id,
      keys[0].id,
      keys[0].id,
    ])
    assert.notEqual(result.credentialId, keys[0].id)
    assert.equal(result.attempts, 4)
  })

  test('a bad request is not retried on another key', async ({ assert }) => {
    const { call } = await setup()
    const provider = FakeProvider.sequence([
      { kind: 'error', errorClass: 'bad_request', httpStatus: 400 },
    ])

    const error = await new AIGateway(provider).run(call).catch((caught) => caught)

    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.failure, 'bad_request')
    assert.lengthOf(provider.calls, 1)
  })

  test('a rejected key is marked invalid and skipped', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([
      { kind: 'error', errorClass: 'key_invalid', httpStatus: 403 },
    ])

    const result = await new AIGateway(provider).run(call)

    assert.notEqual(result.credentialId, keys[0].id)
    const first = await AiCredential.findOrFail(keys[0].id)
    assert.equal(first.status, 'invalid')
    assert.equal(first.invalidReason, 'key_invalid')
  })

  test('when every key hits its daily quota, the failure names the reset time', async ({
    assert,
  }) => {
    const { call } = await setup()
    const daily: FakeOutcome = {
      kind: 'error',
      errorClass: 'rate_limited_daily',
      httpStatus: 429,
    }
    const provider = FakeProvider.sequence([daily, daily, daily])

    const error = await new AIGateway(provider).run(call).catch((caught) => caught)

    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.failure, 'no_usable_key')
    assert.equal(error.attempts, 3)
    // The cooldown is read back from the key's TTL, so allow a second.
    assert.closeTo(
      error.availableAt.toMillis(),
      DateTime.now().setZone('America/Los_Angeles').plus({ days: 1 }).startOf('day').toMillis(),
      1_000
    )
  })

  test('the attempt budget ends a step that keeps failing', async ({ assert }) => {
    const { call } = await setup()
    const provider = new FakeProvider(() => ({
      kind: 'error',
      errorClass: 'transient',
      httpStatus: 503,
    }))

    const error = await new AIGateway(provider).run(call).catch((caught) => caught)

    assert.equal(error.failure, 'transient')
    assert.lengthOf(provider.calls, 4)
  })

  test('the pinned key of a generation is used first', async ({ assert }) => {
    const { keys, call } = await setup()
    const provider = FakeProvider.sequence([])

    const result = await new AIGateway(provider).run({
      ...call,
      pinnedCredentialId: keys[2].id,
    })

    assert.equal(result.credentialId, keys[2].id)
  })

  test('round robin spreads new generations over the keys', async ({ assert }) => {
    const { keys, call } = await setup()
    const used: number[] = []
    for (let index = 0; index < 4; index++) {
      const result = await new AIGateway(FakeProvider.sequence([])).run(call)
      used.push(result.credentialId)
    }
    assert.deepEqual(used, [keys[0].id, keys[1].id, keys[2].id, keys[0].id])
  })

  test('backup keys are used only when no normal key is usable', async ({ assert }) => {
    const { keys, call } = await setup(2, ['A'])
    const provider = FakeProvider.sequence([rateLimited(30_000)])

    const result = await new AIGateway(provider).run(call)

    assert.equal(provider.calls[0].credentialId, keys[1].id)
    assert.equal(result.credentialId, keys[0].id)
  })

  test('the attempts per step come from the setting', async ({ assert }) => {
    await setGlobalSetting('ai.gateway.max_attempts_per_step', 1)
    const { call } = await setup()
    const transient: FakeOutcome = { kind: 'error', errorClass: 'transient', httpStatus: 503 }

    const error = await new AIGateway(FakeProvider.sequence([transient]))
      .run(call)
      .catch((caught) => caught)

    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.attempts, 1)
  })

  test('a key over its daily limit from the setting is skipped', async ({ assert }) => {
    await setGlobalSetting('ai.daily_limit_per_key', [{ model: MODEL, limit: 1 }])
    const { keys, call } = await setup(2)
    await keyHealth.countRequest(keys[0].id, MODEL)

    const result = await new AIGateway(FakeProvider.sequence([])).run(call)

    assert.equal(result.credentialId, keys[1].id)
  })

  test('the circuit opens after the threshold of the setting', async ({ assert }) => {
    await setGlobalSetting('ai.circuit_breaker.failure_threshold', 1)
    await setGlobalSetting('ai.circuit_breaker.open_minutes', 30)
    const { keys } = await setup(1)

    await keyHealth.recordFailure(keys[0].id)

    const key = await AiCredential.findOrFail(keys[0].id)
    assert.isAbove(key.circuitOpenUntil!.diffNow().as('minutes'), 25)
  })

  test('a user without keys gets no_keys', async ({ assert }) => {
    const { call } = await setup(0)

    const error = await new AIGateway(FakeProvider.sequence([])).run(call).catch((caught) => caught)

    assert.equal(error.failure, 'no_keys')
  })
})

const CHAIN = ['gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']

const daily: FakeOutcome = { kind: 'error', errorClass: 'rate_limited_daily', httpStatus: 429 }

const nextPacificMidnight = () =>
  DateTime.now().setZone('America/Los_Angeles').plus({ days: 1 }).startOf('day').toMillis()

/** Which key called which model, in order. */
function trail(provider: FakeProvider) {
  return provider.calls.map((entry) => [entry.credentialId, entry.model] as const)
}

/**
 * The model chain (D-684): a daily limit moves to the next key on the
 * same model first, and to the next model only when every key is out
 * for its daily quota on this one; a per-minute 429 never changes the
 * model.
 */
test.group('AI gateway | model chain', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    await redis.connection('ai').flushdb()
  })
  group.each.setup(() => setGlobalSetting('ai.purpose.demo.timeout_seconds', 0.1))
  group.each.setup(() => setGlobalSetting('ai.purpose.demo.models', CHAIN))
  group.each.setup(() =>
    overrideConfig({
      'ai.gateway.transientBackoffMs': [5, 10],
      'ai.gateway.jitterMs': 0,
    })
  )
  // Leave no chain or limit in the process cache for the next group.
  group.each.teardown(async () => {
    await testUtils.db('owner').truncate()
    settings.clearCache()
  })

  test('the default chain and daily limits are Helium, 3.8 Flash, 3.5 Flash-Lite', ({ assert }) => {
    assert.deepEqual(DEFAULT_MODEL_CHAIN, CHAIN)
    const limits = aiEntries.find((entry) => entry.key === AI_DAILY_LIMIT_KEY)!
    assert.deepEqual(limits.default, [
      { model: 'gemini-helium', limit: 20 },
      { model: 'gemini-3.8-flash', limit: 20 },
      { model: 'gemini-3.5-flash-lite', limit: 500 },
    ])
  })

  test('with one key, a daily 429 moves down the chain model by model', async ({ assert }) => {
    const { keys, call } = await setup(1)
    const provider = FakeProvider.sequence([daily, daily])

    const result = await new AIGateway(provider).run(call)

    const [key] = keys.map((entry) => entry.id)
    assert.deepEqual(trail(provider), [
      [key, 'gemini-helium'],
      [key, 'gemini-3.8-flash'],
      [key, 'gemini-3.5-flash-lite'],
    ])
    assert.equal(result.attempts, 3)
  })

  test('a daily 429 tries the next key on the same model before the next model', async ({
    assert,
  }) => {
    const { keys, call } = await setup(2)
    const provider = FakeProvider.sequence([daily, daily])

    const result = await new AIGateway(provider).run(call)

    const [a, b] = keys.map((entry) => entry.id)
    // Key A is allowed again on the next model.
    assert.deepEqual(trail(provider), [
      [a, 'gemini-helium'],
      [b, 'gemini-helium'],
      [a, 'gemini-3.8-flash'],
    ])
    assert.equal(result.credentialId, a)
  })

  test('a pinned key out for the day hands over to the other keys on its model first', async ({
    assert,
  }) => {
    const { keys, call } = await setup(2)
    const [a, b] = keys.map((entry) => entry.id)
    const provider = FakeProvider.sequence([daily, daily])

    const result = await new AIGateway(provider).run({ ...call, pinnedCredentialId: b })

    assert.deepEqual(trail(provider), [
      [b, 'gemini-helium'],
      [a, 'gemini-helium'],
      [b, 'gemini-3.8-flash'],
    ])
    assert.equal(result.credentialId, b)
  })

  test('a key excluded for another reason stays excluded on the next model', async ({ assert }) => {
    const { keys, call } = await setup(2)
    const provider = FakeProvider.sequence([{ kind: 'empty' }, daily])

    const result = await new AIGateway(provider).run(call)

    const [a, b] = keys.map((entry) => entry.id)
    assert.deepEqual(trail(provider), [
      [a, 'gemini-helium'],
      [b, 'gemini-helium'],
      [b, 'gemini-3.8-flash'],
    ])
    assert.equal(result.credentialId, b)
  })

  test('a key with an open circuit does not keep the step on a spent model', async ({ assert }) => {
    await setGlobalSetting('ai.circuit_breaker.failure_threshold', 1)
    await setGlobalSetting('ai.circuit_breaker.open_minutes', 30)
    const { keys, call } = await setup(2)
    const [a, b] = keys.map((entry) => entry.id)
    await keyHealth.recordFailure(a)
    const provider = FakeProvider.sequence([daily])

    const result = await new AIGateway(provider).run(call)

    // Key A's circuit holds on every model: key B carries on down the chain.
    assert.deepEqual(trail(provider), [
      [b, 'gemini-helium'],
      [b, 'gemini-3.8-flash'],
    ])
    assert.equal(result.credentialId, b)
  })

  test('a per-minute 429 waits and never changes the model', async ({ assert }) => {
    const { keys, call } = await setup(2)
    const [a, b] = keys.map((entry) => entry.id)
    // A short suggested delay: once more on the same key and model.
    const retried = FakeProvider.sequence([rateLimited(20)])
    const first = await new AIGateway(retried).run(call)
    assert.deepEqual(trail(retried), [
      [a, 'gemini-helium'],
      [a, 'gemini-helium'],
    ])
    assert.equal(first.credentialId, a)

    // Key A cools down for 30 s and key B is out for the day on Helium:
    // Helium is not spent on every key, so the step waits for key A.
    const provider = FakeProvider.sequence([rateLimited(30_000), daily])
    const error = await new AIGateway(provider)
      .run({ ...call, pinnedCredentialId: a })
      .catch((caught) => caught)

    assert.deepEqual(trail(provider), [
      [a, 'gemini-helium'],
      [b, 'gemini-helium'],
    ])
    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.failure, 'no_usable_key')
    assert.closeTo(error.availableAt.diffNow().as('seconds'), 30, 2)
  })

  test('a key at its daily count is skipped without an attempt', async ({ assert }) => {
    await setGlobalSetting('ai.daily_limit_per_key', [
      { model: 'gemini-helium', limit: 1 },
      { model: 'gemini-3.8-flash', limit: 1 },
    ])
    const { keys, call } = await setup(1)
    const [key] = keys.map((entry) => entry.id)
    await keyHealth.countRequest(key, 'gemini-helium')

    const result = await new AIGateway(FakeProvider.sequence([daily])).run(call)

    // Helium is skipped at its count, 3.8 Flash answers a daily 429, Flash-Lite answers.
    assert.equal(result.attempts, 2)
    assert.deepEqual(await outcomeNames(call.userId), ['rate_limited_daily', 'success'])
    assert.equal(await keyHealth.dailyCount(key, 'gemini-helium'), 1)
  })

  test('a same-key retry stops at the daily count and moves on without an attempt', async ({
    assert,
  }) => {
    await setGlobalSetting('ai.daily_limit_per_key', [{ model: 'gemini-helium', limit: 1 }])
    const { keys, call } = await setup(1)
    const [key] = keys.map((entry) => entry.id)
    const transient: FakeOutcome = { kind: 'error', errorClass: 'transient', httpStatus: 503 }
    const provider = FakeProvider.sequence([transient])

    const result = await new AIGateway(provider).run(call)

    assert.deepEqual(trail(provider), [
      [key, 'gemini-helium'],
      [key, 'gemini-3.8-flash'],
    ])
    assert.equal(result.attempts, 2)
  })

  test('when the last model is spent too, the failure names the reset time', async ({ assert }) => {
    const { call } = await setup(1)
    const provider = FakeProvider.sequence([daily, daily, daily])

    const error = await new AIGateway(provider).run(call).catch((caught) => caught)

    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.failure, 'no_usable_key')
    assert.equal(error.attempts, 3)
    assert.deepEqual(
      provider.calls.map((entry) => entry.model),
      CHAIN
    )
    assert.closeTo(error.availableAt.toMillis(), nextPacificMidnight(), 1_000)
  })

  test('a key excluded on the next model reports its own failure, not the reset time', async ({
    assert,
  }) => {
    const { call } = await setup(1)
    const provider = FakeProvider.sequence([daily, { kind: 'empty' }])

    const error = await new AIGateway(provider).run(call).catch((caught) => caught)

    assert.instanceOf(error, AIGatewayError)
    assert.equal(error.failure, 'empty_reply')
    assert.isNull(error.availableAt)
    assert.equal(error.attempts, 2)
  })

  test('a daily cooldown stored before its kind was kept still counts as daily', async ({
    assert,
  }) => {
    const { keys, call } = await setup(1)
    const [key] = keys.map((entry) => entry.id)
    // The old format: the ISO end time as the value. A fixed 3 hours, so
    // the test does not depend on the time left until Pacific midnight.
    const ttl = 3 * 60 * 60_000
    const until = DateTime.now().plus({ milliseconds: ttl })
    await redis.connection('ai').set(`cooldown:${key}:gemini-helium`, until.toISO()!, 'PX', ttl)
    // A short legacy cooldown stays a per-minute one.
    await redis
      .connection('ai')
      .set(`cooldown:${key}:gemini-3.8-flash`, DateTime.now().toISO()!, 'PX', 30_000)

    const legacyDaily = await keyHealth.cooldown(key, 'gemini-helium')
    const legacyShort = await keyHealth.cooldown(key, 'gemini-3.8-flash')
    assert.equal(legacyDaily?.kind, 'daily')
    assert.equal(legacyShort?.kind, 'short')

    await redis.connection('ai').del(`cooldown:${key}:gemini-3.8-flash`)
    const provider = FakeProvider.sequence([])
    const result = await new AIGateway(provider).run(call)

    assert.deepEqual(trail(provider), [[key, 'gemini-3.8-flash']])
    assert.equal(result.attempts, 1)
  })
})
