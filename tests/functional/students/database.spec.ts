import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import { randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import type School from '#models/school'
import { assertRlsHides, asSchool, createTwoSchools } from '#tests/tenancy'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * Database walls of the pupil tables (RS-91 part a, D-681): RLS between
 * schools, the enrolment invariants (no overlap while uncancelled,
 * dates in order and inside the class's school year), NISN unique per
 * school, composite foreign keys and the append-only change log. Rows
 * are written on the owner connection unless the test is about what
 * the app role may do.
 */

const owner = () => db.connection('owner')
const now = () => new Date()

async function insert(table: string, row: Record<string, unknown>): Promise<number> {
  const [created] = await owner().table(table).insert(row).returning('id')
  return created.id as number
}

async function createYear(school: School, startYear = 2026) {
  return insert('academic_years', {
    public_id: randomUUID(),
    school_id: school.id,
    name: `${startYear}/${startYear + 1}`,
    starts_on: `${startYear}-07-01`,
    even_semester_starts_on: `${startYear + 1}-01-01`,
    ends_on: `${startYear + 1}-06-30`,
    created_at: now(),
    updated_at: now(),
  })
}

async function createClass(school: School, yearId: number, name = '4A') {
  return insert('classes', {
    public_id: randomUUID(),
    school_id: school.id,
    academic_year_id: yearId,
    grade: 4,
    name,
    created_at: now(),
    updated_at: now(),
  })
}

async function createStudent(school: School, values: Record<string, unknown> = {}) {
  return insert('students', {
    public_id: randomUUID(),
    school_id: school.id,
    name: 'Murid Uji',
    gender: 'l',
    created_at: now(),
    updated_at: now(),
    ...values,
  })
}

function enrollmentRow(
  school: School,
  studentId: number,
  classId: number,
  startedOn = '2026-07-13',
  endedOn = '2027-06-30',
  extra: Record<string, unknown> = {}
) {
  return {
    public_id: randomUUID(),
    school_id: school.id,
    student_id: studentId,
    class_id: classId,
    started_on: startedOn,
    ended_on: endedOn,
    created_at: now(),
    updated_at: now(),
    ...extra,
  }
}

/** A school with a 2026/2027 year, class 4A and one pupil. */
async function seedSchool(school: School) {
  const yearId = await createYear(school)
  const classId = await createClass(school, yearId)
  const studentId = await createStudent(school)
  return { school, yearId, classId, studentId }
}

/** Runs one raw statement as the app role inside `school`'s tenant transaction. */
function asApp(school: School, sql: string, bindings: unknown[] = []) {
  return asSchool(school, async () => {
    const result = await SchoolContext.current()!.trx!.rawQuery(sql, bindings as never[])
    return result as { rows: Record<string, unknown>[]; rowCount: number }
  })
}

async function assertDbError(
  assert: Assert,
  work: Promise<unknown>,
  code: string,
  constraint?: string
) {
  try {
    await work
  } catch (error) {
    const pgError = error as { code?: string; constraint?: string; message?: string }
    assert.equal(pgError.code, code, pgError.message)
    if (constraint) assert.equal(pgError.constraint, constraint, pgError.message)
    return
  }
  assert.fail(`expected database error ${code}${constraint ? ` (${constraint})` : ''}`)
}

const CHECK = '23514'
const EXCLUSION = '23P01'
const UNIQUE = '23505'
const FOREIGN_KEY = '23503'
const PRIVILEGE = '42501'
const RLS_CHECK = '42501'

test.group('Students | row-level security', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a school sees and writes only its own pupil rows', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const seeded = await Promise.all(
      [a.school, b.school].map(async (school) => {
        const base = await seedSchool(school)
        const enrollmentId = await insert(
          'enrollments',
          enrollmentRow(school, base.studentId, base.classId)
        )
        const fieldId = await insert('student_custom_fields', {
          public_id: randomUUID(),
          school_id: school.id,
          label: 'Hobi',
          kind: 'text',
          position: 0,
          created_at: now(),
          updated_at: now(),
        })
        const valueId = await insert('student_custom_values', {
          school_id: school.id,
          student_id: base.studentId,
          field_id: fieldId,
          value: 'Membaca',
          created_at: now(),
          updated_at: now(),
        })
        const photoId = await insert('student_photos', {
          school_id: school.id,
          student_id: base.studentId,
          storage_key: `pupil_photo/${randomUUID()}.webp`,
          uploaded_at: now(),
        })
        const logId = await insert('student_data_logs', {
          school_id: school.id,
          student_id: base.studentId,
          action: 'student.created',
          subject_type: 'student',
          subject_id: base.studentId,
          changes: JSON.stringify({ name: [null, 'Murid Uji'] }),
        })
        return {
          students: base.studentId,
          enrollments: enrollmentId,
          student_custom_fields: fieldId,
          student_custom_values: valueId,
          student_photos: photoId,
          student_data_logs: logId,
        }
      })
    )
    const [ownRows, otherRows] = seeded

    for (const [table, id] of Object.entries(otherRows)) {
      await assertRlsHides(assert, a.school, table, [id])
      const own = await asApp(a.school, `SELECT id FROM ${table}`)
      assert.deepEqual(
        own.rows.map((row) => Number(row.id)),
        [ownRows[table as keyof typeof ownRows]],
        table
      )
    }

    // Writing a row for another school is refused by the policy.
    await assertDbError(
      assert,
      asApp(
        a.school,
        `INSERT INTO students (public_id, school_id, name, gender, created_at, updated_at)
         VALUES (?, ?, 'Murid Lain', 'p', now(), now())`,
        [randomUUID(), b.school.id]
      ),
      RLS_CHECK
    )
    // Updating or deleting another school's pupil touches nothing.
    const updated = await asApp(a.school, `UPDATE students SET name = 'Diubah' WHERE id = ?`, [
      otherRows.students,
    ])
    assert.equal(updated.rowCount, 0)
    const deleted = await asApp(a.school, `DELETE FROM enrollments WHERE id = ?`, [
      otherRows.enrollments,
    ])
    assert.equal(deleted.rowCount, 0)
  })
})

test.group('Students | enrolment invariants', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a pupil has no two overlapping enrolments unless one is cancelled', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, yearId, classId, studentId } = await seedSchool(a.school)
    const otherClassId = await createClass(school, yearId, '4B')

    const firstId = await insert('enrollments', enrollmentRow(school, studentId, classId))
    await assertDbError(
      assert,
      insert(
        'enrollments',
        enrollmentRow(school, studentId, otherClassId, '2027-01-04', '2027-06-30')
      ),
      EXCLUSION,
      'enrollments_no_overlap'
    )
    // The same day on both sides is an overlap too (inclusive range).
    await owner().from('enrollments').where('id', firstId).update({ ended_on: '2027-01-04' })
    await assertDbError(
      assert,
      insert(
        'enrollments',
        enrollmentRow(school, studentId, otherClassId, '2027-01-04', '2027-06-30')
      ),
      EXCLUSION,
      'enrollments_no_overlap'
    )

    // Moving class: the old enrolment ends the day before.
    await owner().from('enrollments').where('id', firstId).update({ ended_on: '2027-01-03' })
    const movedId = await insert(
      'enrollments',
      enrollmentRow(school, studentId, otherClassId, '2027-01-04', '2027-06-30')
    )

    // "Salah input": cancelled enrolments no longer block the dates.
    await owner()
      .from('enrollments')
      .whereIn('id', [firstId, movedId])
      .update({ cancelled_at: now() })
    await insert('enrollments', enrollmentRow(school, studentId, classId))

    // Another pupil may share the class and dates.
    const otherStudentId = await createStudent(school, { name: 'Murid Kedua' })
    await insert('enrollments', enrollmentRow(school, otherStudentId, classId))
  })

  test('started_on is never after ended_on', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, classId, studentId } = await seedSchool(a.school)

    await assertDbError(
      assert,
      insert('enrollments', enrollmentRow(school, studentId, classId, '2026-09-02', '2026-09-01')),
      CHECK,
      'enrollments_dates_check'
    )
    await insert(
      'enrollments',
      enrollmentRow(school, studentId, classId, '2026-09-01', '2026-09-01')
    )
  })

  test('both dates lie inside the class’s school year', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, yearId, classId, studentId } = await seedSchool(a.school)

    await assertDbError(
      assert,
      insert('enrollments', enrollmentRow(school, studentId, classId, '2026-06-30', '2027-06-30')),
      CHECK,
      'enrollments_school_year_check'
    )
    await assertDbError(
      assert,
      insert('enrollments', enrollmentRow(school, studentId, classId, '2026-07-01', '2027-07-01')),
      CHECK,
      'enrollments_school_year_check'
    )
    const id = await insert(
      'enrollments',
      enrollmentRow(school, studentId, classId, '2026-07-01', '2027-06-30')
    )

    // Moving an enrolment into next year's class keeps this year's dates: refused.
    const nextYearId = await createYear(school, 2027)
    const nextClassId = await createClass(school, nextYearId, '5A')
    await assertDbError(
      assert,
      owner().from('enrollments').where('id', id).update({ class_id: nextClassId }),
      CHECK,
      'enrollments_school_year_check'
    )
    // Dates changed through the app role are checked the same way.
    await assertDbError(
      assert,
      asApp(school, `UPDATE enrollments SET ended_on = '2027-07-15' WHERE id = ?`, [id]),
      CHECK,
      'enrollments_school_year_check'
    )

    // The year cannot shrink past an uncancelled enrolment, nor can the class change year.
    await assertDbError(
      assert,
      asApp(school, `UPDATE academic_years SET ends_on = '2027-06-15' WHERE id = ?`, [yearId]),
      CHECK,
      'enrollments_school_year_check'
    )
    await assertDbError(
      assert,
      owner().from('classes').where('id', classId).update({ academic_year_id: nextYearId }),
      CHECK,
      'enrollments_school_year_check'
    )

    // A cancelled enrolment counts as never existing and blocks nothing.
    await owner().from('enrollments').where('id', id).update({ cancelled_at: now() })
    await asApp(school, `UPDATE academic_years SET ends_on = '2027-06-15' WHERE id = ?`, [yearId])
  })
})

test.group('Students | keys and composite foreign keys', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('NISN is unique per school among filled-in values', async ({ assert }) => {
    const { a, b } = await createTwoSchools()

    await createStudent(a.school, { nisn: '0012345678' })
    await assertDbError(
      assert,
      createStudent(a.school, { nisn: '0012345678', name: 'Murid Kembar' }),
      UNIQUE,
      'students_school_nisn_unique'
    )
    // The same NISN in another school, and pupils without NISN, are fine.
    await createStudent(b.school, { nisn: '0012345678' })
    await createStudent(a.school, { nisn: null, name: 'Tanpa NISN Satu' })
    await createStudent(a.school, { nisn: null, name: 'Tanpa NISN Dua' })

    await assertDbError(
      assert,
      createStudent(a.school, { nisn: '12345' }),
      CHECK,
      'students_nisn_check'
    )
    await assertDbError(
      assert,
      createStudent(a.school, { parent_whatsapp: '081234567890' }),
      CHECK,
      'students_parent_whatsapp_check'
    )
    await createStudent(a.school, { parent_whatsapp: '+6281234567890' })
  })

  test('children stay inside their pupil’s school', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const own = await seedSchool(a.school)
    const other = await seedSchool(b.school)
    const otherFieldId = await insert('student_custom_fields', {
      public_id: randomUUID(),
      school_id: b.school.id,
      label: 'Hobi',
      kind: 'text',
      position: 0,
      created_at: now(),
      updated_at: now(),
    })

    await assertDbError(
      assert,
      insert('enrollments', enrollmentRow(a.school, other.studentId, own.classId)),
      FOREIGN_KEY,
      'enrollments_student_school_foreign'
    )
    await assertDbError(
      assert,
      insert('enrollments', enrollmentRow(a.school, own.studentId, other.classId)),
      FOREIGN_KEY,
      'enrollments_class_school_foreign'
    )
    await assertDbError(
      assert,
      insert('student_custom_values', {
        school_id: a.school.id,
        student_id: own.studentId,
        field_id: otherFieldId,
        value: 'Membaca',
        created_at: now(),
        updated_at: now(),
      }),
      FOREIGN_KEY,
      'student_custom_values_field_school_foreign'
    )
    await assertDbError(
      assert,
      insert('student_custom_values', {
        school_id: b.school.id,
        student_id: own.studentId,
        field_id: otherFieldId,
        value: 'Membaca',
        created_at: now(),
        updated_at: now(),
      }),
      FOREIGN_KEY,
      'student_custom_values_student_school_foreign'
    )
    await assertDbError(
      assert,
      insert('student_photos', {
        school_id: a.school.id,
        student_id: other.studentId,
        storage_key: `pupil_photo/${randomUUID()}.webp`,
        uploaded_at: now(),
      }),
      FOREIGN_KEY,
      'student_photos_student_school_foreign'
    )
    await assertDbError(
      assert,
      insert('student_data_logs', {
        school_id: a.school.id,
        student_id: other.studentId,
        action: 'student.updated',
        subject_type: 'student',
      }),
      FOREIGN_KEY,
      'student_data_logs_student_school_foreign'
    )
  })

  test('one photo per pupil and one value per pupil and field', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)
    const photo = () =>
      insert('student_photos', {
        school_id: school.id,
        student_id: studentId,
        storage_key: `pupil_photo/${randomUUID()}.webp`,
        uploaded_at: now(),
      })
    await photo()
    await assertDbError(assert, photo(), UNIQUE, 'student_photos_student_id_unique')

    const fieldId = await insert('student_custom_fields', {
      public_id: randomUUID(),
      school_id: school.id,
      label: 'Ukuran baju',
      kind: 'choice',
      choices: JSON.stringify(['S', 'M', 'L']),
      position: 0,
      created_at: now(),
      updated_at: now(),
    })
    const value = () =>
      insert('student_custom_values', {
        school_id: school.id,
        student_id: studentId,
        field_id: fieldId,
        value: 'M',
        created_at: now(),
        updated_at: now(),
      })
    await value()
    await assertDbError(assert, value(), UNIQUE, 'student_custom_values_student_id_field_id_unique')
    // A choice field needs its list; other kinds have none.
    await assertDbError(
      assert,
      insert('student_custom_fields', {
        public_id: randomUUID(),
        school_id: school.id,
        label: 'Warna',
        kind: 'choice',
        position: 1,
        created_at: now(),
        updated_at: now(),
      }),
      CHECK,
      'student_custom_fields_choices_check'
    )
    // Labels in use are unique per school, ignoring case.
    await assertDbError(
      assert,
      insert('student_custom_fields', {
        public_id: randomUUID(),
        school_id: school.id,
        label: 'ukuran baju',
        kind: 'text',
        position: 1,
        created_at: now(),
        updated_at: now(),
      }),
      UNIQUE,
      'student_custom_fields_school_label_unique'
    )
  })
})

test.group('Students | change log', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the app role appends to student_data_logs but never changes or deletes', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)

    const created = await asApp(
      school,
      `INSERT INTO student_data_logs (school_id, student_id, actor_user_id, group_id, action, subject_type, subject_id, changes)
       VALUES (?, ?, NULL, ?, 'student.updated', 'student', ?, ?::jsonb) RETURNING id`,
      [
        school.id,
        studentId,
        randomUUID(),
        studentId,
        JSON.stringify({ parent_whatsapp: ['0812-****-7890', '0813-****-1111'] }),
      ]
    )
    const id = Number(created.rows[0].id)

    await assertDbError(
      assert,
      asApp(school, `UPDATE student_data_logs SET action = 'student.changed' WHERE id = ?`, [id]),
      PRIVILEGE
    )
    await assertDbError(
      assert,
      asApp(school, `DELETE FROM student_data_logs WHERE id = ?`, [id]),
      PRIVILEGE
    )
    await assertDbError(assert, asApp(school, `TRUNCATE student_data_logs`), PRIVILEGE)
    await assertDbError(
      assert,
      staffTransaction((trx) => trx.rawQuery(`DELETE FROM student_data_logs WHERE id = ?`, [id])),
      PRIVILEGE
    )

    // A full parent number never lands in the log.
    await assertDbError(
      assert,
      asApp(
        school,
        `INSERT INTO student_data_logs (school_id, student_id, action, subject_type, changes)
         VALUES (?, ?, 'student.updated', 'student', ?::jsonb)`,
        [school.id, studentId, JSON.stringify({ parent_whatsapp: [null, '+6281234567890'] })]
      ),
      CHECK,
      'student_data_logs_changes_masked_check'
    )

    const rows = await owner().from('student_data_logs').where('id', id)
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].action, 'student.updated')
  })
})
