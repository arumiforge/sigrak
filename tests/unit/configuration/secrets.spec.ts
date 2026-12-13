import { test } from '@japa/runner'
import { checkRegistry, registry, RegistryError } from '#configuration/registry'
import { purposeModelsKey } from '#configuration/registry/ai'
import {
  LEGACY_GEMINI_KEY_ID,
  legacyTeamKeys,
  legacyValues,
} from '#configuration/legacy_integrations'
import { secretValues } from '#configuration/secrets'
import { hintOf } from '#integrations/store'
import {
  hasSecret,
  isSecretMarker,
  isValidValue,
  lastFourOf,
  secretChangeMarker,
  secretMarker,
  type SettingEntry,
  type SettingType,
} from '#configuration/types'

/**
 * Secret-bearing settings (RS-73 part c, configuration-model §3.1,
 * §17): which types hold a secret, the registry rules for them, the
 * encryption purposes and the mapping of the legacy integration
 * payloads.
 */

const text: SettingType = { kind: 'text' }
const secret: SettingType = { kind: 'secret' }

function entry(overrides: Partial<SettingEntry> = {}): SettingEntry {
  return {
    key: 'test.secret',
    type: secret,
    default: '',
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'integrations.manage' },
    group: 'system',
    ...overrides,
  } as SettingEntry
}

test.group('Configuration | secrets', () => {
  test('hasSecret finds a secret in lists and objects', ({ assert }) => {
    assert.isTrue(hasSecret(secret))
    assert.isFalse(hasSecret(text))
    assert.isTrue(hasSecret({ kind: 'list', of: secret }))
    assert.isTrue(hasSecret({ kind: 'non_empty_list', of: secret }))
    assert.isTrue(
      hasSecret({ kind: 'list', of: { kind: 'object', fields: { label: text, key: secret } } })
    )
    assert.isFalse(hasSecret({ kind: 'list', of: { kind: 'object', fields: { label: text } } }))
  })

  test('a secret is never lockable, never per person, and has an empty default', ({ assert }) => {
    assert.doesNotThrow(() => checkRegistry([[entry()]]))
    assert.doesNotThrow(() =>
      checkRegistry([[entry({ type: { kind: 'list', of: secret } as never, default: [] })]])
    )
    for (const bad of [
      entry({ lockable: true }),
      entry({ levels: ['global', 'user'] }),
      entry({ default: 'sk-default' }),
      entry({ type: { kind: 'list', of: secret } as never, default: ['x'] }),
    ]) {
      assert.throws(() => checkRegistry([[bad]]), RegistryError as never)
    }
  })

  test('the shipped integration secrets are global and changed with integrations.manage', ({
    assert,
  }) => {
    for (const key of [
      'mail.smtp.password',
      'chatbot.keys',
      'storage.public.s3.access_key_id',
      'storage.public.s3.secret_access_key',
      'ai.team_keys',
      'turnstile.secret_key',
    ]) {
      const found = registry.get(key)
      assert.isTrue(hasSecret(found.type), key)
      assert.deepEqual(found.levels, ['global'], key)
      assert.isFalse(found.lockable, key)
      assert.equal(found.changeBy.staff, 'integrations.manage', key)
      assert.isUndefined(found.env, `${key}: env stays in the integration readers`)
    }
    assert.isFalse(hasSecret(registry.get('mail.smtp.host').type))
  })

  test('AI model lists take more than five models and need at least one (D-572)', ({ assert }) => {
    const found = registry.get(purposeModelsKey('demo'))
    assert.equal(found.type.kind, 'non_empty_list')
    assert.isTrue(isValidValue(found.type, ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']))
    assert.isFalse(isValidValue(found.type, []))
  })

  test('a sealed value opens only for its own key and scope', ({ assert }) => {
    const global = { level: 'global' } as const
    const sealed = secretValues.seal('mail.smtp.password', global, 'rahasia-1234')
    assert.notInclude(sealed, 'rahasia-1234')
    assert.equal(secretValues.open('mail.smtp.password', global, sealed), 'rahasia-1234')
    assert.throws(() => secretValues.open('turnstile.secret_key', global, sealed))
    assert.throws(() =>
      secretValues.open('mail.smtp.password', { level: 'school', school_id: 1 }, sealed)
    )
    // A proposed value and a draft use their own purposes.
    assert.throws(() => secretValues.openProposed(1, 'mail.smtp.password', global, sealed))
    // A proposed value opens only for its own request.
    const proposed = secretValues.sealProposed(1, 'mail.smtp.password', global, 'rahasia-1234')
    assert.equal(
      secretValues.openProposed(1, 'mail.smtp.password', global, proposed),
      'rahasia-1234'
    )
    assert.throws(() => secretValues.openProposed(2, 'mail.smtp.password', global, proposed))
    const draft = secretValues.sealDraft(7, 'rahasia-1234')
    assert.equal(secretValues.openDraft(7, 'mail.smtp.password', draft), 'rahasia-1234')
    assert.throws(() => secretValues.openDraft(8, 'mail.smtp.password', draft))
  })

  test('only a secret of twelve characters or more shows its last four', ({ assert }) => {
    assert.isNull(lastFourOf('abcdefghijk'))
    assert.equal(lastFourOf('abcdefgh1234'), '1234')
    assert.deepEqual(hintOf('pendek-5678'), { set: true, last4: null })
    assert.deepEqual(hintOf('cukup-panjang-5678'), { set: true, last4: '5678' })
    assert.deepEqual(hintOf(''), { set: false, last4: null })
    const keys = registry.get('chatbot.keys').type
    const marker = secretChangeMarker(
      keys,
      [],
      [
        { id: 'a', label: 'Pendek', secret: 'sk-12345', addedAt: '' },
        { id: 'b', label: 'Panjang', secret: 'sk-uji-panjang-9999', addedAt: '' },
      ],
      false
    )
    assert.deepEqual(marker.added, [
      { id: 'a', label: 'Pendek', last4: null },
      { id: 'b', label: 'Panjang', last4: '9999' },
    ])
  })

  test('markers stand in for secrets', ({ assert }) => {
    assert.deepEqual(secretMarker('replaced'), { secret: 'replaced' })
    assert.isTrue(isSecretMarker({ secret: 'cleared' }))
    assert.isFalse(isSecretMarker({ secret: 'sk-live' }))
    assert.isFalse(isSecretMarker('replaced'))
  })

  test('legacy payloads map to one value per field; geminiKey becomes the first key', ({
    assert,
  }) => {
    const mail = legacyValues('mail', {
      host: 'smtp.uji.test',
      port: 2525,
      security: 'tls',
      username: '',
      password: 'pw-uji',
      fromAddress: 'kabar@uji.test',
      fromName: 'SIGRAK',
    })
    assert.deepEqual(
      mail.map((item) => item.key),
      [
        'mail.smtp.host',
        'mail.smtp.port',
        'mail.smtp.security',
        'mail.smtp.password',
        'mail.from_address',
        'mail.from_name',
      ],
      'an empty field is left out'
    )

    const [key] = legacyTeamKeys({ geminiKey: 'gemini-lama-9999' }) as Record<string, string>[]
    assert.equal(key.id, LEGACY_GEMINI_KEY_ID)
    assert.equal(key.provider, 'gemini')
    assert.equal(key.secret, 'gemini-lama-9999')
    assert.equal(key.baseUrl, '')
    assert.isTrue(isValidValue(registry.get('ai.team_keys').type, [key]))
    assert.deepEqual(legacyValues('ai_team_key', {}), [])
  })
})
