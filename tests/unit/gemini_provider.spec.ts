import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from '@japa/runner'
import { AIError, type ProviderCall } from '#services/ai/contracts'
import { GeminiProvider, classifyGeminiError } from '#services/ai/gemini_provider'

const call: ProviderCall = {
  purpose: 'demo',
  system: 'Instruksi',
  parts: ['<DATA>{}</DATA>'],
  responseSchema: { type: 'object' },
  model: 'gemini-3.8-flash',
  credential: { id: 1, secret: 'AIza-test-secret' },
  timeoutMs: 1_000,
  trace: { attempt: 1 },
}

/**
 * A fetch that answers with one recorded body and remembers the request.
 * The bodies follow Google's documented error shape; the real 429 detail
 * fields are still to be confirmed against live responses (engine doc,
 * open question).
 */
function recorded(status: number, body: unknown) {
  const requests: { url: string; init: RequestInit }[] = []
  const fetchFn = (async (url: string, init: RequestInit) => {
    requests.push({ url, init })
    return new Response(JSON.stringify(body), { status })
  }) as unknown as typeof fetch
  return { provider: new GeminiProvider('https://gemini.test/v1beta', fetchFn), requests }
}

async function failureOf(status: number, body: unknown) {
  const error = await recorded(status, body)
    .provider.generate(call)
    .catch((caught) => caught)
  if (!(error instanceof AIError)) throw new Error('Expected an AIError')
  return error
}

const quota = (quotaId: string, retryDelay?: string) => ({
  error: {
    code: 429,
    status: 'RESOURCE_EXHAUSTED',
    details: [
      {
        '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
        'violations': [{ quotaId }],
      },
      ...(retryDelay
        ? [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': retryDelay }]
        : []),
    ],
  },
})

test.group('Gemini provider', () => {
  test('sends the key in a header, never in the URL', async ({ assert }) => {
    const { provider, requests } = recorded(200, {
      candidates: [{ content: { parts: [{ text: '{"text":"Halo"}' }] }, finishReason: 'STOP' }],
      usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 3 },
    })

    const response = await provider.generate(call)

    assert.deepEqual(response.data, { text: 'Halo' })
    assert.equal(response.inputTokens, 12)
    assert.equal(
      requests[0].url,
      'https://gemini.test/v1beta/models/gemini-3.8-flash:generateContent'
    )
    assert.notInclude(requests[0].url, 'AIza')
    assert.equal(
      (requests[0].init.headers as Record<string, string>)['x-goog-api-key'],
      'AIza-test-secret'
    )
    assert.equal(requests[0].init.redirect, 'error')
    const body = JSON.parse(requests[0].init.body as string)
    assert.notProperty(body.generationConfig, 'temperature')
    assert.equal(body.generationConfig.responseMimeType, 'application/json')
  })

  test('tells a per-minute 429 from a per-day 429', async ({ assert }) => {
    const minute = await failureOf(
      429,
      quota('GenerateRequestsPerMinutePerProjectPerModel-FreeTier', '27s')
    )
    assert.equal(minute.errorClass, 'rate_limited')
    assert.equal(minute.details.retryAfterMs, 27_000)

    const day = await failureOf(429, quota('GenerateRequestsPerDayPerProjectPerModel-FreeTier'))
    assert.equal(day.errorClass, 'rate_limited_daily')
  })

  test('a 429 naming quota_exceeded is per day, other 429 codes per minute', ({ assert }) => {
    const coded = (reason: string, where: 'reason' | 'metadata', quotaId?: string) => ({
      error: {
        code: 429,
        status: 'RESOURCE_EXHAUSTED',
        details: [
          {
            '@type': 'type.googleapis.com/google.rpc.ErrorInfo',
            ...(where === 'reason' ? { reason } : { metadata: { code: reason } }),
          },
          ...(quotaId
            ? [
                {
                  '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
                  'violations': [{ quotaId }],
                },
              ]
            : []),
        ],
      },
    })
    const classOf = (body: unknown) => classifyGeminiError(429, body as never).errorClass

    assert.equal(classOf(coded('quota_exceeded', 'reason')), 'rate_limited_daily')
    assert.equal(classOf(coded('QUOTA_EXCEEDED', 'reason')), 'rate_limited_daily')
    assert.equal(classOf(coded('quota_exceeded', 'metadata')), 'rate_limited_daily')
    assert.equal(classOf(coded('rate_limit_exceeded', 'reason')), 'rate_limited')
    assert.equal(classOf(coded('too_many_requests', 'metadata')), 'rate_limited')
    // A per-day quota id wins over a per-minute code.
    assert.equal(
      classOf(
        coded('rate_limit_exceeded', 'reason', 'GenerateRequestsPerDayPerProjectPerModel-FreeTier')
      ),
      'rate_limited_daily'
    )
    assert.equal(classOf({ error: { code: 429, status: 'RESOURCE_EXHAUSTED' } }), 'rate_limited')
  })

  test('maps HTTP errors to the error table', ({ assert }) => {
    const cases: [number, unknown, string][] = [
      [400, { error: { status: 'INVALID_ARGUMENT' } }, 'bad_request'],
      [400, { error: { status: 'FAILED_PRECONDITION' } }, 'project_unavailable'],
      [401, {}, 'key_invalid'],
      [403, { error: { status: 'PERMISSION_DENIED' } }, 'key_invalid'],
      [402, {}, 'project_unavailable'],
      [404, {}, 'model_unavailable'],
      [408, {}, 'transient'],
      [500, {}, 'transient'],
      [503, {}, 'transient'],
      [504, {}, 'timeout'],
    ]
    for (const [status, body, expected] of cases) {
      assert.equal(classifyGeminiError(status, body as never).errorClass, expected, `${status}`)
    }
  })

  test('a blocked prompt or reply is "blocked"', async ({ assert }) => {
    const prompt = await failureOf(200, { promptFeedback: { blockReason: 'SAFETY' } })
    assert.equal(prompt.errorClass, 'blocked')
    const reply = await failureOf(200, { candidates: [{ finishReason: 'PROHIBITED_CONTENT' }] })
    assert.equal(reply.errorClass, 'blocked')
  })

  test('a reply without text is an empty reply, so the gateway fails over', async ({ assert }) => {
    // A thinking model that spent its output budget (docs/fondasi/ai-assistant.md).
    const error = await failureOf(200, {
      candidates: [{ content: { parts: [] }, finishReason: 'MAX_TOKENS' }],
    })
    assert.equal(error.errorClass, 'empty_reply')
  })

  test('a redirect is a provider error and the key is never resent', async ({ assert }) => {
    // Real fetch against two local servers: the first answers 307 to the second.
    const hits: (string | undefined)[] = []
    const target = createServer((request, response) => {
      hits.push(request.headers['x-goog-api-key'] as string | undefined)
      response.end('{}')
    })
    await new Promise<void>((resolve) => target.listen(0, '127.0.0.1', resolve))
    const targetPort = (target.address() as AddressInfo).port
    const origin = createServer((_request, response) => {
      response.writeHead(307, { location: `http://127.0.0.1:${targetPort}/v1beta` }).end()
    })
    await new Promise<void>((resolve) => origin.listen(0, '127.0.0.1', resolve))
    const originPort = (origin.address() as AddressInfo).port

    try {
      const provider = new GeminiProvider(`http://127.0.0.1:${originPort}/v1beta`)
      const error = await provider.generate(call).catch((caught) => caught)
      assert.instanceOf(error, AIError)
      assert.equal((error as AIError).errorClass, 'transient')
      assert.lengthOf(hits, 0)
    } finally {
      await Promise.all([
        new Promise((resolve) => origin.close(resolve)),
        new Promise((resolve) => target.close(resolve)),
      ])
    }
  })

  test('invalid JSON for a schema is malformed output', async ({ assert }) => {
    const error = await failureOf(200, {
      candidates: [{ content: { parts: [{ text: 'bukan json' }] }, finishReason: 'STOP' }],
    })
    assert.equal(error.errorClass, 'malformed_output')
  })
})
