import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { featureRegistry } from '#configuration/features/registry'
import { featureDefault } from '#configuration/features/entries'
import { defaultOf } from '#configuration/types'
import { maskChanges } from '../../app/students/data_log.js'
import { enrollmentDbError, StudentRuleError } from '../../app/students/errors.js'

/**
 * Pure parts of the pupil data (RS-91 part a, D-685): database errors
 * mapped to rule errors, parent numbers masked for the change log, and
 * the registry entries of attendance design §12.2–12.3.
 */
test.group('Students | rule errors', () => {
  test('the enrolment constraints map to rule errors; others pass through', ({ assert }) => {
    const cases = [
      [{ code: '23P01', constraint: 'enrollments_no_overlap' }, 'overlap'],
      [{ code: '23514', constraint: 'enrollments_school_year_check' }, 'outside_school_year'],
      [{ code: '23514', constraint: 'enrollments_dates_check' }, 'ends_before_start'],
      [{ code: '23001', constraint: 'enrollments_class_school_foreign' }, 'class_has_enrollments'],
    ] as const
    for (const [error, reason] of cases) {
      const mapped = enrollmentDbError(error)
      assert.instanceOf(mapped, StudentRuleError)
      assert.equal((mapped as StudentRuleError).reason, reason)
      assert.equal((mapped as StudentRuleError).key, `students.errors.${reason}`)
    }
    for (const error of [
      { code: '23505', constraint: 'enrollments_no_overlap' },
      { code: '23503', constraint: 'enrollments_class_school_foreign' },
      { code: '23514', constraint: 'students_nisn_check' },
      new Error('boom'),
      null,
    ]) {
      assert.strictEqual(enrollmentDbError(error), error)
    }
    const classDelete = enrollmentDbError({
      code: '23001',
      constraint: 'enrollments_class_school_foreign',
    }) as StudentRuleError
    assert.isNull(classDelete.field)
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

  test('free text: every written form normalizeWhatsApp accepts is masked', ({ assert }) => {
    const cases: [string, string][] = [
      ['WA ayah 081234567890.', 'WA ayah 0812-****-7890.'],
      ['WA ayah 0812-3456-7890', 'WA ayah 0812-****-7890'],
      ['WA ayah 0812 3456 7890', 'WA ayah 0812-****-7890'],
      ['WA ayah 0812.3456.7890', 'WA ayah 0812-****-7890'],
      ['WA ayah (0812) 3456-7890', 'WA ayah 0812-****-7890'],
      ['nomor 6281234567890 aktif', 'nomor 0812-****-7890 aktif'],
      ['nomor 62 812-3456-7890 aktif', 'nomor 0812-****-7890 aktif'],
      ['nomor +62 812 3456 7890 aktif', 'nomor 0812-****-7890 aktif'],
      ['nomor +62-812-3456-7890', 'nomor 0812-****-7890'],
      ['ibu: 085711112222, ayah: 0812-3456-789', 'ibu: 0857-****-2222, ayah: 0812-***-6789'],
      ['0857 1111 2222', '0857-****-2222'],
    ]
    for (const [input, expected] of cases) {
      assert.equal(maskChanges({ note: input }).note, expected, input)
    }
  })

  test('free text: dates, NISN, NIK and other numbers stay as written', ({ assert }) => {
    for (const text of [
      'Masuk 2026-08-12, keluar 2026-09-01.',
      'Tanggal 08-12-2026 dan 08.12.2026',
      'NISN 0012345678',
      'NIK 6271012345678901',
      'NIK 3578081234567890',
      'Kelas 8, nilai 85, ranking 3 dari 28',
      'Nomor 0812345 terlalu pendek',
      'Nomor 08123456789012345 terlalu panjang',
      'Telepon rumah 021-5551234',
    ]) {
      assert.equal(maskChanges({ note: text }).note, text, text)
    }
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

  test('students.retention.*: kept five years per school with approval, the log two years everywhere', ({
    assert,
  }) => {
    const left = registry.get('students.retention.left_years')
    assert.equal(left.type.kind, 'positive_count')
    assert.equal(defaultOf(left), 5)
    assert.deepEqual(left.levels, ['global', 'school'])
    assert.deepEqual(left.changeBy, { staff: 'settings.manage', school: 'operator' })
    assert.equal(left.schoolApproval, 'principal')

    const log = registry.get('students.retention.log_years')
    // positive_count: never below one year.
    assert.equal(log.type.kind, 'positive_count')
    assert.equal(defaultOf(log), 2)
    assert.deepEqual(log.levels, ['global'])
    assert.deepEqual(log.changeBy, { staff: 'settings.manage' })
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
