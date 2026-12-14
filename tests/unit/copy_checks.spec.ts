import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import {
  COPY_MESSAGE_PREFIX,
  MAX_TEXT_LENGTH,
  checkCopy,
  placeholdersOf,
  plainProblems,
  type CopyRule,
} from '#services/i18n/copy_checks'

/**
 * The shared copy checker (RS-75 part a, D-581): the plain-copy rules,
 * the placeholder rule and the length rule as the text-override save
 * path runs them, and a message for every rule. The EYD and word rules
 * are covered by tests/unit/eyd.spec.ts and translations.spec.ts.
 */

/** Every rule once; the type makes a new rule fail to compile here until listed. */
const RULES: Record<CopyRule, true> = {
  empty: true,
  edge_space: true,
  double_space: true,
  ellipsis: true,
  ampersand: true,
  stacked_marks: true,
  emoji: true,
  double_braces: true,
  unbalanced_braces: true,
  placeholder_name: true,
  banned_word: true,
  old_term: true,
  product_name: true,
  spelling: true,
  prepositions: true,
  money: true,
  times: true,
  reduplication: true,
  pronoun: true,
  pun: true,
  label_period: true,
  label_capitals: true,
  spacing: true,
  abbreviations: true,
  placeholders: true,
  too_long: true,
}

const PLAIN_SAMPLES: [CopyRule, string][] = [
  ['empty', '   '],
  ['edge_space', ' Simpan'],
  ['double_space', 'Simpan  data'],
  ['ellipsis', 'Menyimpan...'],
  ['ampersand', 'Guru & staf'],
  ['stacked_marks', 'Berhasil!!'],
  ['emoji', 'Berhasil 🎉'],
  ['double_braces', 'Halo {{name}}'],
  ['unbalanced_braces', 'Halo {name'],
  ['placeholder_name', 'Halo {nama lengkap}'],
]

function configurationMessages() {
  const parsed = JSON.parse(
    readFileSync(app.makePath('resources/lang/id/configuration.json'), 'utf8')
  ) as { copy_checks: Record<string, string> }
  return parsed.copy_checks
}

test.group('Copy checks | shared checker', () => {
  test('each plain rule refuses its sample and names its rule', ({ assert }) => {
    for (const [rule, value] of PLAIN_SAMPLES) {
      const found = plainProblems(value).map((problem) => problem.rule)
      assert.include(found, rule, value)
    }
    assert.deepEqual(plainProblems('Guru kelas {name}'), [])
  })

  test('a plain text passes every rule', ({ assert }) => {
    assert.deepEqual(checkCopy('Guru kelas', 'common.terms.homeroom_teacher.sd'), [])
  })

  test('the word and EYD rules run too, with their params', ({ assert }) => {
    const [banned] = checkCopy('Data siswa', 'common.terms.homeroom_teacher.sd')
    assert.equal(banned.rule, 'banned_word')
    assert.equal(banned.messageKey, `${COPY_MESSAGE_PREFIX}.banned_word`)
    assert.deepEqual(banned.params, { word: 'siswa' })
    const [spelling] = checkCopy('Praktek mengajar', 'common.terms.homeroom_teacher.sd')
    assert.equal(spelling.rule, 'spelling')
    assert.deepEqual(spelling.params, { wrong: 'praktek', right: 'praktik' })
  })

  test('the placeholders must equal the default’s, in any order', ({ assert }) => {
    const defaultText = 'Coba lagi dalam {minutes} menit, {name}.'
    assert.deepEqual(placeholdersOf(defaultText), ['minutes', 'name'])
    assert.deepEqual(
      checkCopy('{name}, tunggu {minutes} menit.', 'auth.throttle', { defaultText }),
      []
    )

    for (const value of [
      'Coba lagi dalam {minutes} menit.',
      'Coba lagi dalam {minutes} menit, {nama}.',
      'Coba lagi dalam {minutes} menit, {name} {extra}.',
      'Coba lagi nanti.',
    ]) {
      const problems = checkCopy(value, 'auth.throttle', { defaultText })
      assert.deepEqual(
        problems.map((problem) => [problem.rule, problem.messageKey, problem.params]),
        [
          [
            'placeholders',
            `${COPY_MESSAGE_PREFIX}.placeholders`,
            { expected: '{minutes}, {name}' },
          ],
        ],
        value
      )
    }

    // A default without placeholders takes none.
    const [none] = checkCopy('Guru kelas {name}', 'common.terms.homeroom_teacher.sd', {
      defaultText: 'Guru kelas',
    })
    assert.equal(none.rule, 'placeholders')
    assert.equal(none.messageKey, `${COPY_MESSAGE_PREFIX}.placeholders_none`)
    assert.isUndefined(none.params)
  })

  test('a text longer than the limit is refused', ({ assert }) => {
    const value = `Guru ${'a'.repeat(MAX_TEXT_LENGTH)}`
    const problems = checkCopy(value, 'common.terms.homeroom_teacher.sd', {
      maxLength: MAX_TEXT_LENGTH,
    })
    assert.deepEqual(
      problems.map((problem) => [problem.rule, problem.params]),
      [['too_long', { max: String(MAX_TEXT_LENGTH) }]]
    )
    assert.deepEqual(
      checkCopy('Guru kelas', 'common.terms.homeroom_teacher.sd', { maxLength: MAX_TEXT_LENGTH }),
      []
    )
  })

  test('every rule has an Indonesian message', ({ assert }) => {
    const messages = configurationMessages()
    for (const rule of [...Object.keys(RULES), 'placeholders_none']) {
      assert.isString(messages[rule], rule)
      assert.isAbove(messages[rule].length, 0, rule)
    }
  })
})
