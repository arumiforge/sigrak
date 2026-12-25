import { test } from '@japa/runner'
import { NumberText } from '../../app/imports/values.js'
import { nisKey, parseNis, parseNisn } from '../../app/students/numbers.js'
import { rollDate } from '../../app/students/roll.js'
import { today } from '../../app/school_year/academic_years.js'
import type AcademicYear from '../../app/school_year/models/academic_year.js'

/** Pure parts of the pupil pages (RS-91 part b2, D-694). */
test.group('Students | pupil pages', () => {
  test('NISN and NIS rules shared by the import and the correction', ({ assert }) => {
    assert.deepEqual(parseNisn(' 0012345678 '), { ok: true, value: '0012345678' })
    assert.deepEqual(parseNisn(new NumberText('12345678')), { ok: true, value: '0012345678' })
    for (const wrong of ['123', '00123456789', '00123 45678', 'abcdefghij', false] as const) {
      assert.deepInclude(parseNisn(wrong), { ok: false, reason: 'digits' })
    }
    assert.deepEqual(parseNis(' 4A-002 '), { ok: true, value: '4A-002' })
    assert.deepInclude(parseNis('x'.repeat(31)), { ok: false, reason: 'too_long' })
    assert.deepInclude(parseNis(false), { ok: false, reason: 'not_text' })
    assert.equal(nisKey(' 4A-002'), nisKey('4a-002'))
  })

  test('a class is read today, or on the first day of a year that has not started', ({
    assert,
  }) => {
    const now = today()
    const starting = (days: number) => ({ startsOn: now.plus({ days }) }) as unknown as AcademicYear
    assert.equal(rollDate(null, now), now.toISODate())
    assert.equal(rollDate(starting(-30), now), now.toISODate())
    assert.equal(rollDate(starting(10), now), now.plus({ days: 10 }).toISODate())
  })
})
