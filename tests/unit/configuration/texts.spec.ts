import { test } from '@japa/runner'
import { defaultTextOf, isTermKey, textStructuralRefusal } from '#configuration/texts'

/**
 * The change flow's structural rule for texts at a school (D-583): a
 * clear removes the school's own override of a key that exists but is
 * no term ("Tidak dipakai lagi"); a new text there stays `not_term`.
 */
test.group('Configuration | text structure at a school', () => {
  const TEXT = 'auth.titles.login'
  const target = { level: 'school', schoolId: 7 }

  test('a clear of an existing non-term key passes; a set gives not_term', ({ assert }) => {
    assert.isNotNull(defaultTextOf(TEXT))
    assert.isFalse(isTermKey(TEXT))
    assert.isNull(textStructuralRefusal({ key: TEXT, target, clear: true }))
    assert.equal(textStructuralRefusal({ key: TEXT, target, value: 'Masuk' }), 'not_term')
    assert.equal(textStructuralRefusal({ key: TEXT, target }), 'not_term')
  })
})
