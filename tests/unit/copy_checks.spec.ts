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
  hidden_characters: true,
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
  ['hidden_characters', 'Guru\u200Bkelas'],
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

  test('control, invisible and right-to-left characters are refused; a newline is not', ({
    assert,
  }) => {
    const samples: [string, string][] = [
      ['Guru\tkelas', 'U+0009'],
      ['Guru kelas\u0000', 'U+0000'],
      ['Guru \u001B[31mkelas', 'U+001B'],
      ['Guru kelas\u007F', 'U+007F'],
      ['Guru \u0085kelas', 'U+0085'],
      ['Guru\u200Bkelas', 'U+200B'],
      ['Guru\u200Dkelas', 'U+200D'],
      ['Guru\u00ADkelas', 'U+00AD'],
      ['Guru\uFEFFkelas', 'U+FEFF'],
      ['Guru kelas \u202Esalak', 'U+202E'],
      ['Guru \u2066kelas\u2069', 'U+2066'],
      ['Guru kelas\u200F', 'U+200F'],
      ['Guru kelas\u061C', 'U+061C'],
      ['Guru\u2028kelas', 'U+2028'],
      ['Guru kelas\uD800', 'U+D800'],
      // Blank-looking letters and marks, private use, unassigned, variation selectors (RS-75 part b).
      ['Guru\u034Fkelas', 'U+034F'],
      ['Guru\u115Fkelas', 'U+115F'],
      ['Guru\u1160kelas', 'U+1160'],
      ['Guru\u3164kelas', 'U+3164'],
      ['Guru\uFFA0kelas', 'U+FFA0'],
      ['Guru\u2800kelas', 'U+2800'],
      ['Guru\uE000kelas', 'U+E000'],
      ['Guru\u{F0000}kelas', 'U+F0000'],
      ['Guru\u0378kelas', 'U+0378'],
      ['Guru\uFE0Fkelas', 'U+FE0F'],
      ['Guru\uFE00kelas', 'U+FE00'],
      ['Guru\u{E0100}kelas', 'U+E0100'],
      ['Guru\u{E01EF}kelas', 'U+E01EF'],
    ]
    for (const [value, code] of samples) {
      const hidden = plainProblems(value).filter((problem) => problem.rule === 'hidden_characters')
      assert.deepEqual(
        hidden.map((problem) => [problem.messageKey, problem.params]),
        [[`${COPY_MESSAGE_PREFIX}.hidden_characters`, { code }]],
        JSON.stringify(value)
      )
    }
    assert.deepEqual(plainProblems('Guru kelas\nWali kelas'), [])
    // A no-break space is a visible space, not a hidden character.
    assert.deepEqual(plainProblems('Rp\u00A01.000'), [])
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
    // The cap comes first: an over-long text is not run through the other rules.
    const messy = `siswa  ${'x'.repeat(MAX_TEXT_LENGTH)}...`
    assert.deepEqual(
      checkCopy(messy, 'common.terms.homeroom_teacher.sd', {
        defaultText: 'Guru kelas {name}',
        maxLength: MAX_TEXT_LENGTH,
      }).map((problem) => problem.rule),
      ['too_long']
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
