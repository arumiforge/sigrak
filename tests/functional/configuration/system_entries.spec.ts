import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import { ChangeRefusedException, summarize, type ChangeInput } from '#configuration/changes'
import { settings } from '#configuration/settings'
import type { ProviderCall } from '#services/ai/contracts'
import { GeminiProvider } from '#services/ai/gemini_provider'
import { createStaff } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'
import RequestBodyLimitProvider from '#providers/request_body_limit_provider'

/**
 * Readers of the system entries without a home spec of their own
 * (RS-73 part e): the Gemini base URL and the request body limit.
 */

const GEMINI_KEY = 'integrations.gemini.base_url'
const GEMINI_DEFAULT = 'https://generativelanguage.googleapis.com/v1beta'

function geminiUrl(value: string): ChangeInput[] {
  return [{ key: GEMINI_KEY, target: { level: 'global' }, value }]
}

async function refusal(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

const call: ProviderCall = {
  purpose: 'demo',
  system: 'Instruksi',
  parts: ['<DATA>{}</DATA>'],
  responseSchema: { type: 'object' },
  model: 'gemini-3.8-flash',
  credential: { id: 1, secret: 'kunci-uji' },
  timeoutMs: 1_000,
  trace: { attempt: 1 },
}

test.group('Configuration | system entries', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    await testUtils.db('owner').truncate()
    return () => settings.clearCache()
  })

  test('the Gemini base URL is read from the setting on every call', async ({ assert }) => {
    const urls: string[] = []
    const fetchFn = (async (url: string) => {
      urls.push(url)
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{}' }] }, finishReason: 'STOP' }],
        }),
        { status: 200 }
      )
    }) as unknown as typeof fetch
    const provider = new GeminiProvider(
      () => settings.get<string>('integrations.gemini.base_url'),
      fetchFn
    )

    await provider.generate(call)
    await setGlobalSetting(GEMINI_KEY, 'https://eu-generativelanguage.googleapis.com/v2/')
    await provider.generate(call)

    assert.deepEqual(urls, [
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
      'https://eu-generativelanguage.googleapis.com/v2/models/gemini-3.8-flash:generateContent',
    ])
  })

  test('the Gemini base URL: only Pemilik, only https on googleapis.com', async ({ assert }) => {
    const owner = { kind: 'staff', staff: await createStaff(['owner']) } as const
    const admin = { kind: 'staff', staff: await createStaff(['admin']) } as const

    for (const bad of [
      'http://generativelanguage.googleapis.com/v1beta',
      'https://gemini.contoh.test/v1beta',
      'https://googleapis.com.contoh.test/v1beta',
      'https://evilgoogleapis.com/v1beta',
      'https://203.0.113.7/v1beta',
      'https://[2001:db8::1]/v1beta',
      'https://user:pass@generativelanguage.googleapis.com/v1beta',
      'bukan url',
    ]) {
      assert.equal(await refusal(summarize(owner, geminiUrl(bad))), 'invalid_value', bad)
    }
    const good = await summarize(
      owner,
      geminiUrl('https://eu-generativelanguage.googleapis.com/v2')
    )
    assert.equal(good.route, 'owner_confirm')

    // Teachers' keys go there: staff with the integrations power may not change it.
    assert.equal(
      await refusal(summarize(admin, geminiUrl('https://eu-generativelanguage.googleapis.com/v2'))),
      'owner_only'
    )
  })

  test('a bad stored Gemini base URL falls back to the default; env still wins', async ({
    assert,
  }) => {
    for (const bad of [
      'https://gemini.contoh.test/v1beta',
      'http://generativelanguage.googleapis.com/v1beta',
      'https://203.0.113.7/v1beta',
    ]) {
      await setGlobalSetting(GEMINI_KEY, bad)
      assert.equal(await settings.get<string>(GEMINI_KEY), GEMINI_DEFAULT, bad)
    }

    const before = process.env.AI_GEMINI_BASE_URL
    process.env.AI_GEMINI_BASE_URL = 'http://localhost:9099/v1beta'
    try {
      settings.clearCache()
      assert.equal(await settings.get<string>(GEMINI_KEY), 'http://localhost:9099/v1beta')
    } finally {
      if (before === undefined) delete process.env.AI_GEMINI_BASE_URL
      else process.env.AI_GEMINI_BASE_URL = before
      settings.clearCache()
    }
  })

  test('the web server takes its multipart limit from the setting at start', async ({ assert }) => {
    const before = app.config.get<string>('bodyparser.multipart.limit')
    try {
      await new RequestBodyLimitProvider(app).start()
      assert.equal(app.config.get('bodyparser.multipart.limit'), '20mb')

      await setGlobalSetting('uploads.request_max_mb', 64)
      await new RequestBodyLimitProvider(app).start()
      assert.equal(app.config.get('bodyparser.multipart.limit'), '64mb')
    } finally {
      app.config.set('bodyparser.multipart.limit', before)
    }
  })
})
