import { readdirSync, readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import i18nManager from '@adonisjs/i18n/services/main'
import { structuralRefusal } from '#configuration/changes'
import { aliasSettingLabels, SettingLabelError } from '#configuration/labels'
import {
  checkRegistry,
  REGISTRY_FILES,
  registry,
  RegistryError,
  UnknownSettingError,
} from '#configuration/registry'
import { resolveSetting, type ValueRow } from '#configuration/resolve'
import {
  contrastProblems,
  contrastRatio,
  helpKey,
  isValidValue,
  labelKey,
  parseEnv,
  type SettingEntry,
} from '#configuration/types'

const LABELS_DIR = app.makePath('resources/lang/id/setting_labels')

/** The flat keys of one setting labels file. */
function labelFileKeys(file: string) {
  const keys = new Set<string>()
  const walk = (value: unknown, prefix: string) => {
    if (typeof value === 'string') keys.add(prefix)
    else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value))
        walk(child, prefix ? `${prefix}.${key}` : key)
    }
  }
  walk(JSON.parse(readFileSync(`${LABELS_DIR}/${file}.json`, 'utf8')), '')
  return keys
}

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

  test('each registry file keeps its labels in its own lang file, and nothing else', ({
    assert,
  }) => {
    const files = readdirSync(LABELS_DIR)
      .filter((file) => file.endsWith('.json'))
      .map((file) => file.replace(/\.json$/, ''))
      .sort()
    assert.deepEqual(files, Object.keys(REGISTRY_FILES).sort(), 'one lang file per registry file')
    for (const [file, entries] of Object.entries(REGISTRY_FILES)) {
      const keys = labelFileKeys(file)
      const expected = new Set(entries.flatMap((item) => [`${item.key}.label`, `${item.key}.help`]))
      for (const key of expected) {
        assert.isTrue(keys.has(key), `${key} is missing in setting_labels/${file}.json`)
      }
      // An enum, or a list of one, may name its choices
      // (`settings.<key>.options.<value>`, value_editor.tsx, settings_editor.ts).
      const options = new Set(
        entries.flatMap((item) => {
          const type =
            item.type.kind === 'list' || item.type.kind === 'non_empty_list'
              ? item.type.of
              : item.type
          return type.kind === 'enum'
            ? type.values.map((value) => `${item.key}.options.${value}`)
            : []
        })
      )
      for (const key of keys) {
        assert.isTrue(
          expected.has(key) || options.has(key),
          `${key} in setting_labels/${file}.json is no entry of it`
        )
      }
    }
  })

  test('registry files hold the entries of their group', ({ assert }) => {
    const groups: Record<string, string> = {
      schools_users: 'schools_users',
      content_curriculum: 'content_curriculum',
      appearance: 'settings',
    }
    for (const [file, group] of Object.entries(groups)) {
      for (const item of REGISTRY_FILES[file]) assert.equal(item.group, group, item.key)
    }
  })

  test('setting labels are served under settings., and a label given twice stops the boot', ({
    assert,
  }) => {
    const served = aliasSettingLabels({
      id: { 'common.save': 'Simpan', 'setting_labels.business.trial.days.label': 'Lama' },
    })
    assert.deepEqual(served, {
      id: { 'common.save': 'Simpan', 'settings.trial.days.label': 'Lama' },
    })
    assert.throws(
      () =>
        aliasSettingLabels({
          id: {
            'setting_labels.business.trial.days.label': 'A',
            'setting_labels.system.trial.days.label': 'B',
          },
        }),
      SettingLabelError as never
    )
    assert.throws(
      () =>
        aliasSettingLabels({
          id: { 'settings.trial.days.label': 'A', 'setting_labels.business.trial.days.label': 'B' },
        }),
      SettingLabelError as never
    )
    // The running app serves them the same way.
    assert.isFalse(
      i18nManager.locale('id').hasMessage('setting_labels.business.trial.default_days.label')
    )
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

  test('the inventory types check their values (RS-73 part e)', ({ assert }) => {
    // ref(region): Kemendagri codes; ref(subject): curriculum codes.
    const region = { kind: 'ref', to: 'region' } as const
    const subject = { kind: 'ref', to: 'subject' } as const
    for (const code of ['33', '33.01', '33.01.01', '33.01.01.2001']) {
      assert.isTrue(isValidValue(region, code), code)
    }
    for (const code of [33, '3', '33.1', 'MTK', '']) assert.isFalse(isValidValue(region, code))
    assert.isTrue(isValidValue(subject, 'MTK'))
    assert.isTrue(isValidValue(subject, 'BIN-E1'))
    assert.isFalse(isValidValue(subject, 'mtk'))
    assert.isFalse(isValidValue(subject, 7))
    assert.equal(parseEnv(region, '33'), '33', 'a region code from env stays text')
    // enum over integers.
    const days = { kind: 'enum', values: [5, 6] } as const
    assert.isTrue(isValidValue(days, 6))
    assert.isFalse(isValidValue(days, '6'))
    assert.equal(parseEnv(days, '5'), 5)
    // colour, file, date, month_day, score, fractional seconds.
    assert.isTrue(isValidValue({ kind: 'colour' }, '#1A2b3c'))
    assert.isFalse(isValidValue({ kind: 'colour' }, '#abc'))
    assert.isTrue(isValidValue({ kind: 'file' }, 'brand/share.png'))
    assert.isTrue(isValidValue({ kind: 'file' }, ''), 'no file uploaded')
    assert.isFalse(isValidValue({ kind: 'file' }, null))
    assert.isTrue(isValidValue({ kind: 'date' }, '2028-02-29'))
    assert.isFalse(isValidValue({ kind: 'date' }, '2027-02-29'))
    assert.isTrue(isValidValue({ kind: 'month_day' }, '07-15'))
    assert.isTrue(isValidValue({ kind: 'month_day' }, '02-29'))
    assert.isFalse(isValidValue({ kind: 'month_day' }, '04-31'))
    assert.isFalse(isValidValue({ kind: 'month_day' }, 15))
    assert.isTrue(isValidValue({ kind: 'score' }, 72.55))
    assert.isFalse(isValidValue({ kind: 'score' }, 72.555))
    assert.isTrue(isValidValue({ kind: 'duration_seconds', fractional: true }, 1.2))
    assert.isFalse(isValidValue({ kind: 'duration_seconds', fractional: true }, 0))
    assert.isFalse(isValidValue({ kind: 'duration_seconds' }, 1.2))
    // A map keyed by subject code: object(ref(subject) → positive_count).
    const bySubject = { kind: 'map', key: subject, of: { kind: 'positive_count' } } as const
    assert.isTrue(isValidValue(bySubject, { PJOK: 3, MTK: 2 }))
    assert.isTrue(isValidValue(bySubject, {}))
    assert.isFalse(isValidValue(bySubject, { pjok: 3 }))
    assert.isFalse(isValidValue(bySubject, { PJOK: 0 }))
    // appliesOn: 'restart' is an entry field the boot check accepts.
    assert.doesNotThrow(() => checkRegistry([[entry({ appliesOn: 'restart' })]]))
  })

  test('a colour entry needs contrast pairs that name its colours', ({ assert }) => {
    const theme = {
      kind: 'object',
      fields: { text: { kind: 'colour' }, surface: { kind: 'colour' } },
    } as const
    const colourEntry = (overrides: Partial<SettingEntry>) =>
      entry({
        key: 'theme.tokens',
        type: theme,
        default: { text: '#111111', surface: '#ffffff' },
        lockable: false,
        ...overrides,
      })
    assert.throws(() => checkRegistry([[colourEntry({})]]), RegistryError as never)
    assert.throws(
      () =>
        checkRegistry([
          [colourEntry({ contrastPairs: [{ foreground: 'text', background: 'nope' }] })],
        ]),
      RegistryError as never
    )
    assert.doesNotThrow(() =>
      checkRegistry([
        [colourEntry({ contrastPairs: [{ foreground: 'text', background: 'surface' }] })],
      ])
    )
  })

  test('the contrast check follows WCAG AA', ({ assert }) => {
    assert.approximately(contrastRatio('#000000', '#ffffff'), 21, 0.01)
    assert.approximately(contrastRatio('#777777', '#ffffff'), 4.48, 0.01)
    const pairs = { contrastPairs: [{ foreground: 'text', background: 'surface' }] }
    assert.lengthOf(contrastProblems(pairs, { text: '#111111', surface: '#ffffff' }), 0)
    assert.lengthOf(contrastProblems(pairs, { text: '#777777', surface: '#ffffff' }), 1)
    // Large text and UI parts need 3:1.
    const large = { contrastPairs: [{ foreground: 'text', background: 'surface', large: true }] }
    assert.lengthOf(contrastProblems(large, { text: '#777777', surface: '#ffffff' }), 0)
    // Every item of a list against a fixed background.
    const list = { contrastPairs: [{ foreground: '*', background: '#ffffff', large: true }] }
    assert.lengthOf(contrastProblems(list, ['#1d4ed8', '#000000']), 0)
    assert.lengthOf(contrastProblems(list, ['#1d4ed8', '#fafafa']), 1)
  })

  test('the change flow refuses a colour pair below AA on propose and apply', ({ assert }) => {
    const colour = entry({
      key: 'theme.text',
      type: { kind: 'colour' },
      default: '#111111',
      lockable: false,
      contrastPairs: [{ foreground: '', background: '#ffffff' }],
    })
    assert.equal(structuralRefusal(colour, 'global', { value: '#777777' }), 'low_contrast')
    assert.isNull(structuralRefusal(colour, 'global', { value: '#333333' }))
    assert.isNull(structuralRefusal(colour, 'global', { clear: true }))
    assert.equal(structuralRefusal(colour, 'global', { value: 'blue' }), 'invalid_value')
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
