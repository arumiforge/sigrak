import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import { settings } from '#configuration/settings'
import type { ProviderCall } from '#services/ai/contracts'
import { GeminiProvider } from '#services/ai/gemini_provider'
import { setGlobalSetting } from '#tests/settings'
import RequestBodyLimitProvider from '#providers/request_body_limit_provider'

/**
 * Readers of the system entries without a home spec of their own
 * (RS-73 part e): the Gemini base URL and the request body limit.
 */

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
    await setGlobalSetting('integrations.gemini.base_url', 'https://gemini.contoh.test/v2/')
    await provider.generate(call)

    assert.deepEqual(urls, [
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
      'https://gemini.contoh.test/v2/models/gemini-3.8-flash:generateContent',
    ])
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
