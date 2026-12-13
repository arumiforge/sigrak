import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import {
  copyLegacyIntegrations,
  copyLegacyIntegrationsLogged,
  LEGACY_GEMINI_KEY_ID,
} from '#configuration/legacy_integrations'
import { settings } from '#configuration/settings'
import { readIntegration } from '#integrations/store'
import { purposeModels } from '#integrations/ai_models'
import { globalSecretValue, globalSettingValue } from '#tests/settings'

/**
 * The copy of R2-03's integration values and AI model lists into
 * settings (RS-73 part c migration): one global row per field, secrets
 * encrypted per setting, the single Gemini key as the first test key,
 * and safe to run twice.
 */

async function legacyIntegration(key: string, payload: Record<string, unknown>) {
  await db
    .connection('owner')
    .table('integration_settings')
    .insert({
      key,
      payload: encryption.encrypt(payload, undefined, `integration:${key}`),
      created_at: new Date(),
      updated_at: new Date(),
    })
}

async function copy() {
  const report = await db.connection('owner').transaction((trx) => copyLegacyIntegrations(trx))
  settings.clearCache()
  return report
}

test.group('Configuration | legacy integration copy', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })

  test('copies each field, the Gemini key and the model lists; twice is a no-op', async ({
    assert,
  }) => {
    await legacyIntegration('mail', {
      host: 'smtp.lama.test',
      port: 465,
      security: 'tls',
      username: 'pengirim@lama.test',
      password: 'pw-lama-0001',
      fromAddress: 'kabar@lama.test',
      fromName: 'SIGRAK Lama',
    })
    await legacyIntegration('ai_team_key', { geminiKey: 'gemini-lama-9999' })
    await legacyIntegration('storage', { endpoint: '', region: 'auto', bucket: '' })
    await db
      .connection('owner')
      .table('integration_settings')
      .insert({
        key: 'chatbot',
        payload: encryption.encrypt({ model: 'x' }, undefined, 'integration:other'),
        created_at: new Date(),
        updated_at: new Date(),
      })
    await db
      .connection('owner')
      .table('ai_purpose_models')
      .insert({
        purpose: 'demo',
        models: db.raw(`ARRAY['gemini-lama', 'gemini-cadangan']::text[]`),
        created_at: new Date(),
        updated_at: new Date(),
      })

    const first = await copy()
    assert.deepEqual(first.unreadable, ['chatbot'])
    assert.deepEqual(first.skipped, [])
    // Seven mail fields, the test keys, region "auto" of storage, the demo models.
    assert.equal(first.copied, 10)

    assert.equal(await globalSettingValue('mail.smtp.host'), 'smtp.lama.test')
    assert.equal(await globalSettingValue('mail.smtp.port'), 465)
    assert.isNull(await globalSettingValue('mail.smtp.password'), 'no plain value')
    assert.equal(await globalSecretValue('mail.smtp.password'), 'pw-lama-0001')
    const mail = await readIntegration('mail')
    assert.equal(mail!.value.password, 'pw-lama-0001')
    assert.equal(mail!.value.fromName, 'SIGRAK Lama')

    const keys = await readIntegration('ai_team_key')
    assert.deepEqual(
      keys!.value.keys.map((key) => [key.id, key.provider, key.secret, key.baseUrl]),
      [[LEGACY_GEMINI_KEY_ID, 'gemini', 'gemini-lama-9999', null]]
    )
    assert.deepEqual(await purposeModels('demo'), ['gemini-lama', 'gemini-cadangan'])

    const second = await copy()
    assert.equal(second.copied, 0)
    assert.equal(await globalSecretValue('mail.smtp.password'), 'pw-lama-0001')
  })

  test('a value already set in settings is kept', async ({ assert }) => {
    await legacyIntegration('turnstile', { enabled: true, siteKey: 'lama', secretKey: 'rahasia' })
    await db.connection('owner').rawQuery(
      `INSERT INTO setting_values (key, level, value, created_at, updated_at)
       VALUES ('turnstile.site_key', 'global', '"baru"'::jsonb, now(), now())`
    )
    await copy()
    assert.equal(await globalSettingValue('turnstile.site_key'), 'baru')
    assert.equal(await globalSettingValue('turnstile.enabled'), true)
    assert.equal(await globalSecretValue('turnstile.secret_key'), 'rahasia')
  })

  test('the logged copy reports key names only, never a value', async ({ assert, cleanup }) => {
    const pino = logger.use().pino as unknown as Record<symbol, unknown> & { level: string }
    const streamKey = Object.getOwnPropertySymbols(pino).find(
      (symbol) => symbol.description === 'pino.stream'
    )!
    const stream = pino[streamKey] as { write: (chunk: string) => boolean }
    const write = stream.write
    const level = pino.level
    const lines: { level: number; keys?: string[]; copied?: number }[] = []
    stream.write = (chunk: string) => {
      lines.push(JSON.parse(String(chunk)))
      return true
    }
    pino.level = 'info'
    cleanup(() => {
      stream.write = write
      pino.level = level
    })

    await legacyIntegration('turnstile', {
      enabled: true,
      siteKey: 'lama',
      secretKey: 'rahasia-77',
    })
    await db
      .connection('owner')
      .table('integration_settings')
      .insert({
        key: 'chatbot',
        payload: encryption.encrypt({ model: 'x' }, undefined, 'integration:other'),
        created_at: new Date(),
        updated_at: new Date(),
      })
    await db
      .connection('owner')
      .table('ai_purpose_models')
      .insert({
        purpose: 'tidak_ada',
        models: db.raw(`ARRAY['model-lama']::text[]`),
        created_at: new Date(),
        updated_at: new Date(),
      })
    const report = await db
      .connection('owner')
      .transaction((trx) => copyLegacyIntegrationsLogged(trx))

    assert.equal(report.copied, 3)
    assert.deepEqual(report.unreadable, ['chatbot'])
    assert.deepEqual(report.skipped, ['ai.purpose.tidak_ada.models'])
    assert.deepEqual(
      lines.map((line) => [line.level, line.copied ?? line.keys]),
      [
        [30, 3],
        [40, ['ai.purpose.tidak_ada.models']],
        [50, ['chatbot']],
      ]
    )
    const output = JSON.stringify(lines)
    for (const value of ['rahasia-77', 'lama', 'model-lama'])
      assert.notInclude(output, `"${value}"`)
  })
})
