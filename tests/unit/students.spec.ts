import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { featureRegistry } from '#configuration/features/registry'
import { featureDefault } from '#configuration/features/entries'
import { defaultOf } from '#configuration/types'
import { maskChanges } from '../../app/students/data_log.js'
import { enrollmentDbError, StudentRuleError } from '../../app/students/errors.js'

/**
 * Pure parts of the pupil data (RS-91 part a, D-681): database errors
 * mapped to rule errors, parent numbers masked for the change log, and
 * the registry entries of attendance design §12.2–12.3.
 */
test.group('Students | rule errors', () => {
  test('the enrolment constraints map to rule errors; others pass through', ({ assert }) => {
    const cases = [
      [{ code: '23P01', constraint: 'enrollments_no_overlap' }, 'overlap'],
      [{ code: '23514', constraint: 'enrollments_school_year_check' }, 'outside_school_year'],
      [{ code: '23514', constraint: 'enrollments_dates_check' }, 'ends_before_start'],
    ] as const
    for (const [error, reason] of cases) {
      const mapped = enrollmentDbError(error)
      assert.instanceOf(mapped, StudentRuleError)
      assert.equal((mapped as StudentRuleError).reason, reason)
      assert.equal((mapped as StudentRuleError).key, `students.errors.${reason}`)
    }
    for (const error of [
      { code: '23505', constraint: 'enrollments_no_overlap' },
      { code: '23514', constraint: 'students_nisn_check' },
      new Error('boom'),
      null,
    ]) {
      assert.strictEqual(enrollmentDbError(error), error)
    }
  })
})

test.group('Students | change log masking', () => {
  test('parent numbers are masked under phone keys and anywhere in text', ({ assert }) => {
    assert.deepEqual(
      maskChanges({
        parentWhatsapp: { from: '+6281234567890', to: '0857 1111 2222' },
        parent_whatsapp: '+628123456789',
        rows: [{ phone: '628129998888' }],
        note: 'Hubungi +6281234567890 atau +6285711112222.',
        nisn: '0012345678',
        count: 3,
        empty: null,
      }),
      {
        parentWhatsapp: { from: '0812-****-7890', to: '0857-****-2222' },
        parent_whatsapp: '0812-***-6789',
        rows: [{ phone: '0812-***-8888' }],
        note: 'Hubungi 0812-****-7890 atau 0857-****-2222.',
        nisn: '0012345678',
        count: 3,
        empty: null,
      }
    )
    const masked = JSON.stringify(
      maskChanges({ a: { b: { c: 'x +62812345678901 y' } }, whatsapp: '+6281234567890' })
    )
    assert.notMatch(masked, /\+62\d{8,}/)
  })
})

test.group('Students | registry entries', () => {
  test('students.custom_columns.max: a count of 5 that Tim SIGRAK sets per school', ({
    assert,
  }) => {
    const entry = registry.get('students.custom_columns.max')
    assert.equal(entry.type.kind, 'count')
    assert.equal(defaultOf(entry), 5)
    assert.deepEqual(entry.levels, ['global', 'school'])
    assert.isTrue(entry.lockable)
    assert.deepEqual(entry.changeBy, { staff: 'settings.manage' })
    assert.equal(entry.group, 'schools_users')
  })

  test('the photo switch starts off, the custom column switch on, both per school', ({
    assert,
  }) => {
    const photos = featureRegistry.get('features.student_photos')
    const columns = featureRegistry.get('features.student_custom_columns')
    assert.isFalse(featureDefault(photos))
    assert.isTrue(featureDefault(columns))
    for (const entry of [photos, columns]) {
      assert.deepEqual(entry.targets, ['global', 'school'])
      assert.equal(entry.group, 'schools_users')
    }
  })
})
