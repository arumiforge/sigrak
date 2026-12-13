import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import i18nManager from '@adonisjs/i18n/services/main'
import {
  checkRegistry,
  registry,
  RegistryError,
  UnknownSettingError,
} from '#configuration/registry'
import { resolveSetting, type ValueRow } from '#configuration/resolve'
import { helpKey, isValidValue, labelKey, parseEnv, type SettingEntry } from '#configuration/types'

/**
 * The registry boot check and the pure resolver (RS-73 part a,
 * docs/drafts/configuration-model.md §3, §4.2, §4.3).
 */

function entry(overrides: Partial<SettingEntry> = {}): SettingEntry {
  return {
    key: 'test.quota',
    type: { kind: 'count' },
    default: 5,
    levels: ['global', 'region', 'school'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    group: 'business',
    ...overrides,
  } as SettingEntry
}

function row(
  level: ValueRow['level'],
  value: unknown,
  locked = false,
  scopeId: number | null = 1
): ValueRow {
  return {
    level,
    value: value as ValueRow['value'],
    locked,
    scopeId: level === 'global' ? null : scopeId,
  }
}

test.group('Configuration registry', () => {
  test('the shipped registry passes its own boot check', ({ assert }) => {
    assert.isAbove(registry.all().length, 0)
    assert.isTrue(registry.has('trial.default_days'))
    assert.throws(() => registry.get('nope.missing'), UnknownSettingError as never)
  })

  test('every entry has an Indonesian label and help text', ({ assert }) => {
    const i18n = i18nManager.locale('id')
    for (const item of registry.all()) {
      for (const key of [labelKey(item), helpKey(item)]) {
        assert.isTrue(i18n.hasMessage(key), `${key} is missing in resources/lang/id`)
      }
    }
  })

  test('every env name of the registry is declared in start/env.ts', ({ assert }) => {
    const declared = readFileSync(app.makePath('start/env.ts'), 'utf8')
    for (const item of registry.all().filter((candidate) => candidate.env)) {
      assert.match(
        declared,
        new RegExp(`^\\s+${item.env}:`, 'm'),
        `${item.env} is not in start/env.ts`
      )
    }
  })

  test('a duplicate key stops the boot', ({ assert }) => {
    assert.throws(() => checkRegistry([[entry()], [entry()]]), RegistryError as never)
  })

  test('a key that is not dotted snake_case stops the boot', ({ assert }) => {
    for (const key of ['quota', 'Test.quota', 'test..quota', 'test.quota-x']) {
      assert.throws(() => checkRegistry([[entry({ key })]]), RegistryError as never)
    }
  })

  test('a default that does not fit the type stops the boot', ({ assert }) => {
    assert.throws(() => checkRegistry([[entry({ default: -1 })]]), RegistryError as never)
    assert.throws(
      () => checkRegistry([[entry({ default: 'five' as never })]]),
      RegistryError as never
    )
  })

  test('unknown levels, empty levels and a lockable secret stop the boot', ({ assert }) => {
    assert.throws(() => checkRegistry([[entry({ levels: [] })]]), RegistryError as never)
    assert.throws(
      () => checkRegistry([[entry({ levels: ['class' as never] })]]),
      RegistryError as never
    )
    assert.throws(
      () =>
        checkRegistry([
          [entry({ type: { kind: 'secret' } as never, default: '', lockable: true })],
        ]),
      RegistryError as never
    )
    assert.throws(() => checkRegistry([[entry({ cacheTtl: 1.5 })]]), RegistryError as never)
  })

  test('types check the value shape and env parses booleans and numbers', ({ assert }) => {
    assert.isTrue(isValidValue({ kind: 'percent' }, 100))
    assert.isFalse(isValidValue({ kind: 'percent' }, 101))
    assert.isFalse(isValidValue({ kind: 'count' }, 1.5))
    assert.isTrue(isValidValue({ kind: 'enum', values: ['a', 'b'] }, 'b'))
    assert.isFalse(isValidValue({ kind: 'enum', values: ['a', 'b'] }, 'c'))
    assert.equal(parseEnv({ kind: 'boolean' }, 'on'), true)
    assert.equal(parseEnv({ kind: 'boolean' }, 'false'), false)
    assert.isUndefined(parseEnv({ kind: 'boolean' }, 'maybe'))
    assert.equal(parseEnv({ kind: 'count' }, '12'), 12)
  })
})

test.group('Configuration resolver', () => {
  test('nothing set gives the code default', ({ assert }) => {
    const resolved = resolveSetting(entry(), [])
    assert.equal(resolved.value, 5)
    assert.deepEqual(resolved.source, { kind: 'default' })
  })

  test('the nearest level wins: school over regency over global', ({ assert }) => {
    const rows = [row('global', 10), row('regency', 20, false, 7), row('school', 30, false, 9)]
    const resolved = resolveSetting(entry(), rows)
    assert.equal(resolved.value, 30)
    assert.deepEqual(resolved.source, { kind: 'value', level: 'school', scopeId: 9 })
    assert.equal(resolveSetting(entry(), rows.slice(0, 2)).value, 20)
  })

  test('a lock stops the walk and lower values become inert', ({ assert }) => {
    const rows = [row('province', 10, true, 3), row('district', 20), row('school', 30)]
    const resolved = resolveSetting(entry(), rows)
    assert.equal(resolved.value, 10)
    assert.equal(resolved.lockedAt, 'province')
    assert.deepEqual(
      resolved.inert.map((item) => item.level),
      ['district', 'school']
    )
  })

  test('an inert value is back in force once the lock is lifted', ({ assert }) => {
    const locked = [row('global', 10, true), row('school', 30)]
    assert.equal(resolveSetting(entry(), locked).value, 10)
    const unlocked = [row('global', 10, false), row('school', 30)]
    const resolved = resolveSetting(entry(), unlocked)
    assert.equal(resolved.value, 30)
    assert.deepEqual(resolved.inert, [])
  })

  test('a lock is ignored on entries that are not lockable and at school level', ({ assert }) => {
    const rows = [row('global', 10, true), row('school', 30)]
    assert.equal(resolveSetting(entry({ lockable: false }), rows).value, 30)
    const schoolLock = resolveSetting(entry(), [row('school', 30, true)])
    assert.isNull(schoolLock.lockedAt)
  })

  test('rows at levels the entry does not allow are ignored', ({ assert }) => {
    const rows = [row('global', 10), row('school', 30), row('user', 40)]
    assert.equal(resolveSetting(entry({ levels: ['global'] }), rows).value, 10)
  })

  test('a stored value that no longer fits the type is skipped', ({ assert }) => {
    const rows = [row('global', 10), row('school', 'thirty')]
    assert.equal(resolveSetting(entry(), rows).value, 10)
  })

  test('env wins when it parses, and is ignored when empty or invalid', ({ assert }) => {
    const withEnv = entry({ type: { kind: 'boolean' }, default: false, env: 'TEST_FLAG' })
    const rows = [row('global', true)]
    const on = resolveSetting(withEnv, rows, () => 'off')
    assert.equal(on.value, false)
    assert.deepEqual(on.source, { kind: 'env', name: 'TEST_FLAG' })
    assert.equal(resolveSetting(withEnv, rows, () => '').value, true)
    assert.equal(resolveSetting(withEnv, rows, () => 'maybe').value, true)
  })
})
