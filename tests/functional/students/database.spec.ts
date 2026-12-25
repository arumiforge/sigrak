import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import testUtils from '@adonisjs/core/services/test_utils'
import type School from '#models/school'
import Student from '#models/student'
import StudentDataLog from '#models/student_data_log'
import StudentMovement from '#models/student_movement'
import { assertRlsHides, asSchool, createMember, createTwoSchools } from '#tests/tenancy'
import { SchoolContext } from '#tenancy/school_context'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'

/**
 * Database walls of the pupil tables (RS-91 part a, D-685): RLS between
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

/** A draft of one kind with the columns that kind needs, and no others. */
function movementRow(
  school: School,
  studentId: number,
  kind: 'enter' | 'leave' | 'move' | 'wrong_input' | 'delete',
  values: Record<string, unknown> = {}
) {
  return {
    public_id: randomUUID(),
    school_id: school.id,
    student_id: studentId,
    kind,
    ...(kind === 'enter' || kind === 'move' || kind === 'leave'
      ? { effective_on: '2026-07-13' }
      : {}),
    ...(kind === 'leave' ? { reason: 'left' } : {}),
    ...(kind === 'delete' ? { reason: 'never_placed' } : {}),
    created_at: now(),
    updated_at: now(),
    ...values,
  }
}

/** The columns of a draft that took effect. */
function applied(values: Record<string, unknown> = {}) {
  return { status: 'applied', submitted_at: now(), applied_at: now(), ...values }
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

/** The error a statement ends with, or `null` when it succeeds. */
function outcome(work: PromiseLike<unknown>): Promise<unknown> {
  return Promise.resolve(work).then(
    () => null,
    (error: unknown) => error
  )
}

/** Waits until another session of this database waits for a row lock. */
async function untilSomeoneWaitsForALock() {
  for (let attempt = 0; attempt < 150; attempt++) {
    const result = await owner().rawQuery(
      `SELECT count(*)::int AS waiting FROM pg_stat_activity
        WHERE datname = current_database() AND wait_event_type = 'Lock' AND pid <> pg_backend_pid()`
    )
    if (result.rows[0].waiting > 0) return
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error('no statement waits for a lock')
}

/**
 * Whether an error tells anything of the seeded 2026/2027 year (its
 * first or last day). The error's message starts with the statement
 * itself, so a plain date pattern would match the statement's own dates.
 */
function namesSeededYear(error: { message?: string; detail?: string }) {
  const text = `${error.message ?? ''} ${error.detail ?? ''}`
  return text.includes('2026-07-01') || text.includes('2027-06-30')
}

/** Rows in a table, whatever the school. */
async function countRows(table: string) {
  const [{ total }] = await owner().from(table).count('* as total')
  return Number(total)
}

const CHECK = '23514'
const EXCLUSION = '23P01'
const UNIQUE = '23505'
const FOREIGN_KEY = '23503'
const RESTRICT = '23001'
const PRIVILEGE = '42501'
const RLS_CHECK = '42501'
const INVALID_PARAMETER = '22023'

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

  test('an enrolment written for another school gets only the RLS error, never that school’s year', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const own = await seedSchool(a.school)
    const other = await seedSchool(b.school)
    const insertAsA = (schoolId: number, studentId: number, classId: number) =>
      asApp(
        a.school,
        `INSERT INTO enrollments (public_id, school_id, student_id, class_id, started_on, ended_on, created_at, updated_at)
         VALUES (?, ?, ?, ?, '2026-06-01', '2027-08-31', now(), now())`,
        [randomUUID(), schoolId, studentId, classId]
      )

    // School B's id, pupil and class, with dates outside B's year: the
    // policy refuses before anything reads B's class or year.
    const refused = await outcome(insertAsA(b.school.id, other.studentId, other.classId))
    const rlsError = refused as { code?: string; message?: string; detail?: string }
    assert.equal(rlsError?.code, RLS_CHECK, rlsError?.message)
    assert.match(rlsError.message ?? '', /row-level security/)
    assert.isFalse(namesSeededYear(rlsError), rlsError.message)

    // Its own school id with B's class: only the foreign key answers.
    const unknownClass = await outcome(insertAsA(a.school.id, own.studentId, other.classId))
    const fkError = unknownClass as { code?: string; constraint?: string; message?: string }
    assert.equal(fkError?.code, FOREIGN_KEY, fkError?.message)
    assert.equal(fkError.constraint, 'enrollments_class_school_foreign')
    assert.isFalse(namesSeededYear(unknownClass as { message?: string }), fkError.message)

    // Its own class with dates outside its own year: the year check,
    // whose message names no dates either.
    const outside = await outcome(insertAsA(a.school.id, own.studentId, own.classId))
    const yearError = outside as { code?: string; constraint?: string; message?: string }
    assert.equal(yearError?.code, CHECK, yearError?.message)
    assert.equal(yearError.constraint, 'enrollments_school_year_check')
    assert.isFalse(namesSeededYear(yearError), yearError.message)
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

  test('un-cancelling an enrolment checks its year again', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, yearId, classId, studentId } = await seedSchool(a.school)
    const id = await insert('enrollments', enrollmentRow(school, studentId, classId))

    // Cancelled, the enrolment no longer holds the year's end in place.
    await asApp(school, `UPDATE enrollments SET cancelled_at = now() WHERE id = ?`, [id])
    await asApp(school, `UPDATE academic_years SET ends_on = '2027-06-15' WHERE id = ?`, [yearId])
    // Still cancelled, it may be stamped again.
    await asApp(school, `UPDATE enrollments SET cancelled_at = now() WHERE id = ?`, [id])

    // Brought back, it would end after its year: refused.
    await assertDbError(
      assert,
      asApp(school, `UPDATE enrollments SET cancelled_at = NULL WHERE id = ?`, [id]),
      CHECK,
      'enrollments_school_year_check'
    )
    await assertDbError(
      assert,
      owner().from('enrollments').where('id', id).update({ cancelled_at: null }),
      CHECK,
      'enrollments_school_year_check'
    )

    // Moved inside the year first, it comes back.
    await asApp(
      school,
      `UPDATE enrollments SET cancelled_at = NULL, ended_on = '2027-06-15' WHERE id = ?`,
      [id]
    )
  })

  test('a year shrinking at the same time as an enrolment is written cannot slip past', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, yearId, classId, studentId } = await seedSchool(a.school)
    const shrinkYear = (client: QueryClientContract) =>
      client.from('academic_years').where('id', yearId).update({ ends_on: '2027-06-15' })

    // Enrolment first: the check holds the year row, so the shrink waits
    // for the commit and then sees the enrolment.
    const writing = await owner().transaction()
    try {
      await writing.table('enrollments').insert(enrollmentRow(school, studentId, classId))
      const shrink = outcome(shrinkYear(owner()))
      await untilSomeoneWaitsForALock()
      await writing.commit()
      const error = (await shrink) as { code?: string; constraint?: string; message?: string }
      assert.equal(error?.code, CHECK, error?.message)
      assert.equal(error.constraint, 'enrollments_school_year_check')
    } finally {
      if (!writing.isCompleted) await writing.rollback()
    }
    await owner().from('enrollments').delete()

    // Shrink first: the enrolment's check waits for it and reads the new end.
    const shrinking = await owner().transaction()
    try {
      await shrinkYear(shrinking)
      const write = outcome(insert('enrollments', enrollmentRow(school, studentId, classId)))
      await untilSomeoneWaitsForALock()
      await shrinking.commit()
      const error = (await write) as { code?: string; constraint?: string; message?: string }
      assert.equal(error?.code, CHECK, error?.message)
      assert.equal(error.constraint, 'enrollments_school_year_check')
    } finally {
      if (!shrinking.isCompleted) await shrinking.rollback()
    }
    const [{ total }] = await owner().from('enrollments').count('* as total')
    assert.equal(Number(total), 0)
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

  test('NIS is unique per school ignoring letter case, among filled-in values', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()

    await createStudent(a.school, { nis: '4a-001' })
    await assertDbError(
      assert,
      createStudent(a.school, { nis: '4A-001', name: 'Murid Kembar' }),
      UNIQUE,
      'students_school_nis_unique'
    )
    // Outer spaces never reach the index: the NIS check refuses them.
    await assertDbError(
      assert,
      createStudent(a.school, { nis: ' 4a-001 ', name: 'Murid Spasi' }),
      CHECK,
      'students_nis_check'
    )
    // The same NIS in another school, and pupils without NIS, are fine.
    await createStudent(b.school, { nis: '4A-001' })
    await createStudent(a.school, { nis: null, name: 'Tanpa NIS Satu' })
    await createStudent(a.school, { nis: null, name: 'Tanpa NIS Dua' })

    // The index trims as well, in case the NIS check ever loosens.
    const index = await owner().rawQuery(
      `SELECT pg_get_indexdef('students_school_nis_unique'::regclass) AS definition`
    )
    assert.include(index.rows[0].definition, 'lower(btrim((nis)::text))')
    assert.include(index.rows[0].definition, 'WHERE (nis IS NOT NULL)')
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

test.group('Students | deleting', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a deleted pupil takes its rows along; a class with enrolments stays', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, classId, studentId } = await seedSchool(a.school)
    await insert('enrollments', enrollmentRow(school, studentId, classId))
    const fieldId = await insert('student_custom_fields', {
      public_id: randomUUID(),
      school_id: school.id,
      label: 'Hobi',
      kind: 'text',
      position: 0,
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_custom_values', {
      school_id: school.id,
      student_id: studentId,
      field_id: fieldId,
      value: 'Membaca',
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_photos', {
      school_id: school.id,
      student_id: studentId,
      storage_key: `pupil_photo/${randomUUID()}.webp`,
      uploaded_at: now(),
    })
    await insert('student_data_logs', {
      school_id: school.id,
      student_id: studentId,
      action: 'student.created',
      subject_type: 'student',
      subject_id: studentId,
    })

    // A class with enrolments cannot be deleted (RESTRICT).
    await assertDbError(
      assert,
      asApp(school, `DELETE FROM classes WHERE id = ?`, [classId]),
      RESTRICT,
      'enrollments_class_school_foreign'
    )

    // The pupil goes with every row of its own, the change log included,
    // although the app role may not delete log rows itself.
    const deleted = await asApp(school, `DELETE FROM students WHERE id = ?`, [studentId])
    assert.equal(deleted.rowCount, 1)
    for (const table of [
      'enrollments',
      'student_custom_values',
      'student_photos',
      'student_data_logs',
    ]) {
      const [{ total }] = await owner()
        .from(table)
        .where('student_id', studentId)
        .count('* as total')
      assert.equal(Number(total), 0, table)
    }
    // The field and the class stay; the class can go now.
    assert.lengthOf(await owner().from('student_custom_fields').where('id', fieldId), 1)
    const classDeleted = await asApp(school, `DELETE FROM classes WHERE id = ?`, [classId])
    assert.equal(classDeleted.rowCount, 1)
  })

  test('a deleted school takes every pupil row along; another school keeps its own', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const seeded = await seedSchool(a.school)
    const { school, classId, studentId } = seeded
    const enrollmentId = await insert('enrollments', enrollmentRow(school, studentId, classId))
    const fieldId = await insert('student_custom_fields', {
      public_id: randomUUID(),
      school_id: school.id,
      label: 'Hobi',
      kind: 'text',
      position: 0,
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_custom_values', {
      school_id: school.id,
      student_id: studentId,
      field_id: fieldId,
      value: 'Membaca',
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_photos', {
      school_id: school.id,
      student_id: studentId,
      storage_key: `pupil_photo/${randomUUID()}.webp`,
      uploaded_at: now(),
    })
    await insert('student_data_logs', {
      school_id: school.id,
      student_id: studentId,
      action: 'student.created',
      subject_type: 'student',
      subject_id: studentId,
    })
    await insert('student_data_logs', {
      school_id: school.id,
      student_id: studentId,
      action: 'enrollment.created',
      subject_type: 'enrollment',
      subject_id: enrollmentId,
    })
    // The row the delete service leaves behind (`student_id` NULL) goes too.
    await insert('student_data_logs', {
      school_id: school.id,
      action: 'student.deleted',
      subject_type: 'student',
      subject_id: studentId,
    })
    const other = await seedSchool(b.school)
    await insert('enrollments', enrollmentRow(b.school, other.studentId, other.classId))

    const tables = [
      'students',
      'enrollments',
      'student_custom_fields',
      'student_custom_values',
      'student_photos',
      'student_data_logs',
    ]
    const countFor = async (table: string, schoolId: number) => {
      const [{ total }] = await owner().from(table).where('school_id', schoolId).count('* as total')
      return Number(total)
    }

    const deleted = await owner().from('schools').where('id', school.id).delete()
    assert.equal(deleted, 1)
    for (const table of tables) {
      assert.equal(await countFor(table, school.id), 0, table)
    }
    assert.equal(await countFor('students', b.school.id), 1)
    assert.equal(await countFor('enrollments', b.school.id), 1)
  })
})

test.group('Students | read-only staff', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('support reads pupils without religion, parent number, address or birth date', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const studentId = await createStudent(a.school, {
      religion: 'islam',
      parent_whatsapp: '+6281234567890',
      address: 'Jalan Mawar 1',
      birth_date: '2016-05-04',
      parent_name: 'Ibu Uji',
    })

    const granted = await owner().rawQuery(
      `SELECT column_name FROM information_schema.column_privileges
        WHERE table_schema = 'public' AND table_name = 'students'
          AND grantee = 'sigrak_staff_readonly' AND privilege_type = 'SELECT'
        ORDER BY column_name`
    )
    assert.deepEqual(
      granted.rows.map((row: { column_name: string }) => row.column_name),
      [
        'created_at',
        'gender',
        'id',
        'name',
        'nis',
        'nisn',
        'parent_name',
        'public_id',
        'school_id',
        'updated_at',
      ]
    )

    const visible = await staffReadTransaction((trx) =>
      trx.rawQuery(
        `SELECT id, public_id, school_id, name, nisn, nis, gender, parent_name, created_at, updated_at
           FROM students`
      )
    )
    assert.deepEqual(
      visible.rows.map((row: { id: number }) => Number(row.id)),
      [studentId]
    )
    for (const column of ['religion', 'parent_whatsapp', 'address', 'birth_date', '*']) {
      await assertDbError(
        assert,
        staffReadTransaction((trx) => trx.rawQuery(`SELECT ${column} FROM students`)),
        PRIVILEGE
      )
    }

    // The school and full staff still read every column.
    const ownView = await asApp(a.school, `SELECT religion, parent_whatsapp FROM students`)
    assert.deepEqual(ownView.rows, [{ religion: 'islam', parent_whatsapp: '+6281234567890' }])
    const staffView = await staffTransaction((trx) =>
      trx.rawQuery(`SELECT religion, address, birth_date FROM students`)
    )
    assert.equal(staffView.rows[0].religion, 'islam')
    assert.equal(staffView.rows[0].address, 'Jalan Mawar 1')
  })

  test('support reads enrolments, custom values and the log without their free text', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { classId, studentId } = await seedSchool(a.school)
    await insert(
      'enrollments',
      enrollmentRow(a.school, studentId, classId, '2026-07-13', '2027-06-30', {
        end_reason: 'other',
        end_note: 'Dirawat di rumah sakit',
      })
    )
    const fieldId = await insert('student_custom_fields', {
      public_id: randomUUID(),
      school_id: a.school.id,
      label: 'Riwayat penyakit',
      kind: 'text',
      position: 0,
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_custom_values', {
      school_id: a.school.id,
      student_id: studentId,
      field_id: fieldId,
      value: 'Asma',
      created_at: now(),
      updated_at: now(),
    })
    await insert('student_data_logs', {
      school_id: a.school.id,
      student_id: studentId,
      action: 'student.updated',
      subject_type: 'student',
      subject_id: studentId,
      changes: JSON.stringify({ religion: [null, 'islam'] }),
    })
    await insert(
      'student_movements',
      movementRow(a.school, studentId, 'leave', {
        status: 'returned',
        note: 'Pindah karena sakit',
        return_note: 'Surat orang tua belum ada',
        submitted_at: now(),
        returned_at: now(),
      })
    )

    const walls = [
      {
        table: 'enrollments',
        withheld: 'end_note',
        readable: [
          'cancelled_at',
          'cancelled_by',
          'class_id',
          'created_at',
          'end_reason',
          'ended_on',
          'id',
          'movement_id',
          'public_id',
          'school_id',
          'started_on',
          'student_id',
          'updated_at',
        ],
      },
      {
        table: 'student_movements',
        withheld: 'note',
        readable: [
          'applied_at',
          'applied_by',
          'class_id',
          'created_at',
          'created_by',
          'effective_on',
          'id',
          'kind',
          'public_id',
          'reason',
          'returned_at',
          'returned_by',
          'revision',
          'school_id',
          'status',
          'student_id',
          'submitted_at',
          'submitted_by',
          'updated_at',
        ],
      },
      {
        table: 'student_custom_values',
        withheld: 'value',
        readable: ['created_at', 'field_id', 'id', 'school_id', 'student_id', 'updated_at'],
      },
      {
        table: 'student_data_logs',
        withheld: 'changes',
        readable: [
          'action',
          'actor_user_id',
          'created_at',
          'group_id',
          'id',
          'school_id',
          'student_id',
          'subject_id',
          'subject_type',
        ],
      },
    ]

    for (const { table, withheld, readable } of walls) {
      const granted = await owner().rawQuery(
        `SELECT column_name FROM information_schema.column_privileges
          WHERE table_schema = 'public' AND table_name = ?
            AND grantee = 'sigrak_staff_readonly' AND privilege_type = 'SELECT'
          ORDER BY column_name`,
        [table]
      )
      assert.deepEqual(
        granted.rows.map((row: { column_name: string }) => row.column_name),
        readable,
        table
      )

      const visible = await staffReadTransaction((trx) =>
        trx.rawQuery(`SELECT ${readable.join(', ')} FROM ${table}`)
      )
      assert.lengthOf(visible.rows, 1, table)

      for (const column of [withheld, '*']) {
        await assertDbError(
          assert,
          staffReadTransaction((trx) => trx.rawQuery(`SELECT ${column} FROM ${table}`)),
          PRIVILEGE
        )
      }
    }

    await assertDbError(
      assert,
      staffReadTransaction((trx) => trx.rawQuery(`SELECT return_note FROM student_movements`)),
      PRIVILEGE
    )

    // The school and full staff still read the free text.
    const ownView = await asApp(
      a.school,
      `SELECT e.end_note, v.value, l.changes
         FROM enrollments e, student_custom_values v, student_data_logs l`
    )
    assert.deepEqual(ownView.rows, [
      { end_note: 'Dirawat di rumah sakit', value: 'Asma', changes: { religion: [null, 'islam'] } },
    ])
    const staffView = await staffTransaction((trx) =>
      trx.rawQuery(
        `SELECT e.end_note, v.value, l.changes
           FROM enrollments e, student_custom_values v, student_data_logs l`
      )
    )
    assert.equal(staffView.rows[0].end_note, 'Dirawat di rumah sakit')
    assert.equal(staffView.rows[0].value, 'Asma')
  })

  test('serialize() leaves out religion, parent number, address and birth date', async ({
    assert,
  }) => {
    const student = new Student()
    student.merge({
      name: 'Murid Uji',
      gender: 'l',
      religion: 'islam',
      parentName: 'Ibu Uji',
      parentWhatsapp: '+6281234567890',
      address: 'Jalan Mawar 1',
      birthDate: DateTime.fromISO('2016-05-04'),
    })

    const serialized = student.serialize()
    assert.include(serialized, { name: 'Murid Uji', gender: 'l', parentName: 'Ibu Uji' })
    for (const key of [
      'religion',
      'parent_whatsapp',
      'parentWhatsapp',
      'address',
      'birth_date',
      'birthDate',
    ]) {
      assert.notProperty(serialized, key)
    }
    assert.notInclude(JSON.stringify(student), '+6281234567890')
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

  test('the draft is a subject of the log, and a deletion names no pupil by key', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)
    const row = { school_id: school.id, student_id: studentId }

    await insert('student_data_logs', {
      ...row,
      action: 'movement.submitted',
      subject_type: 'movement',
    })
    await assertDbError(
      assert,
      insert('student_data_logs', { ...row, action: 'movement.submitted', subject_type: 'draft' }),
      CHECK,
      'student_data_logs_subject_type_check'
    )
    await assertDbError(
      assert,
      insert('student_data_logs', { ...row, action: 'student.deleted', subject_type: 'student' }),
      CHECK,
      'student_data_logs_deleted_check'
    )
  })

  test('neither the school nor staff can choose when a log row was written', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)
    const backdated = `INSERT INTO student_data_logs (school_id, student_id, action, subject_type, created_at)
       VALUES (?, ?, 'student.updated', 'student', now() - interval '9 years')`

    await assertDbError(assert, asApp(school, backdated, [school.id, studentId]), PRIVILEGE)
    await assertDbError(
      assert,
      staffTransaction((trx) => trx.rawQuery(backdated, [school.id, studentId])),
      PRIVILEGE
    )

    // The model leaves `created_at` to the database, for the school and for staff.
    const values = {
      action: 'student.updated',
      subjectType: 'student' as const,
      studentId,
      changes: {},
    }
    const log = await asSchool(school, () => StudentDataLog.create(values))
    await staffTransaction(() => StudentDataLog.create({ ...values, schoolId: school.id }))
    const rows = await owner().from('student_data_logs').orderBy('id')
    assert.lengthOf(rows, 2)
    assert.equal(Number(rows[0].id), log.id)
    for (const row of rows) {
      assert.isBelow(Math.abs(Date.now() - new Date(row.created_at).getTime()), 60_000)
    }
  })

  test('pruning removes old rows of every school and keeps the record of a deletion', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const [own, other] = [await seedSchool(a.school), await seedSchool(b.school)]
    const ago = (days: number, years = 2) => DateTime.now().minus({ years, days }).toJSDate()
    const log = (seeded: typeof own, createdAt: Date, extra: Record<string, unknown> = {}) =>
      insert('student_data_logs', {
        school_id: seeded.school.id,
        student_id: seeded.studentId,
        action: 'student.updated',
        subject_type: 'student',
        created_at: createdAt,
        ...extra,
      })
    await log(own, ago(1))
    await log(other, ago(400))
    const kept = [
      await log(own, ago(-1)),
      await log(other, now()),
      await log(own, ago(400), { action: 'student.deleted', student_id: null }),
    ]

    const prune = (years: number | null) =>
      staffTransaction(async (trx) => {
        const result = await trx.rawQuery('SELECT prune_student_data_logs(?::integer) AS pruned', [
          years,
        ] as never[])
        return Number(result.rows[0].pruned)
      })
    for (const years of [0, -1, null]) {
      await assertDbError(assert, prune(years), INVALID_PARAMETER)
    }
    await assertDbError(assert, asApp(own.school, `SELECT prune_student_data_logs(2)`), PRIVILEGE)
    await assertDbError(
      assert,
      staffReadTransaction((trx) => trx.rawQuery(`SELECT prune_student_data_logs(2)`)),
      PRIVILEGE
    )
    assert.equal(await countRows('student_data_logs'), 5)

    assert.equal(await prune(2), 2)
    const left = await owner().from('student_data_logs').orderBy('id').select('id')
    assert.deepEqual(
      left.map((row) => Number(row.id)),
      kept
    )
    assert.equal(await prune(2), 0)
  })
})

test.group('Students | drafts', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a school sees and writes only its own drafts', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const own = await seedSchool(a.school)
    const other = await seedSchool(b.school)
    const ownId = await insert(
      'student_movements',
      movementRow(a.school, own.studentId, 'enter', { class_id: own.classId })
    )
    const otherId = await insert(
      'student_movements',
      movementRow(b.school, other.studentId, 'wrong_input')
    )

    const visible = await asApp(a.school, `SELECT id FROM student_movements`)
    assert.deepEqual(
      visible.rows.map((row) => Number(row.id)),
      [ownId]
    )
    for (const sql of [
      `UPDATE student_movements SET revision = 2 WHERE id = ?`,
      `DELETE FROM student_movements WHERE id = ?`,
    ]) {
      const touched = await asApp(a.school, sql, [otherId])
      assert.equal(touched.rowCount, 0)
    }
    await assertDbError(
      assert,
      asApp(
        a.school,
        `INSERT INTO student_movements (public_id, school_id, student_id, kind, created_at, updated_at)
         VALUES (?, ?, ?, 'wrong_input', now(), now())`,
        [randomUUID(), b.school.id, other.studentId]
      ),
      RLS_CHECK
    )

    const found = await asSchool(a.school, () => StudentMovement.query().preload('schoolClass'))
    assert.lengthOf(found, 1)
    assert.include(found[0].serialize(), { kind: 'enter', status: 'draft', revision: 1 })
    assert.equal(found[0].schoolClass.id, own.classId)
  })

  test('pupil, class and enrolment of a draft are of its own school', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const own = await seedSchool(a.school)
    const other = await seedSchool(b.school)

    await assertDbError(
      assert,
      insert('student_movements', movementRow(a.school, other.studentId, 'wrong_input')),
      FOREIGN_KEY,
      'student_movements_student_school_foreign'
    )
    await assertDbError(
      assert,
      insert(
        'student_movements',
        movementRow(a.school, own.studentId, 'enter', { class_id: other.classId })
      ),
      FOREIGN_KEY,
      'student_movements_class_school_foreign'
    )
    const otherMovement = await insert(
      'student_movements',
      movementRow(b.school, other.studentId, 'enter', applied({ class_id: other.classId }))
    )
    await assertDbError(
      assert,
      insert(
        'enrollments',
        enrollmentRow(a.school, own.studentId, own.classId, undefined, undefined, {
          movement_id: otherMovement,
        })
      ),
      FOREIGN_KEY,
      'enrollments_movement_school_foreign'
    )
  })

  test('each kind has exactly its own columns', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, classId, studentId } = await seedSchool(a.school)
    const attempt = (
      kind: Parameters<typeof movementRow>[2],
      values: Record<string, unknown> = {}
    ) => insert('student_movements', movementRow(school, studentId, kind, values))

    const refused: [Parameters<typeof attempt>[0], Record<string, unknown>, string][] = [
      ['enter', {}, 'class'],
      ['move', {}, 'class'],
      ['enter', { class_id: classId, effective_on: null }, 'effective_on'],
      ['move', { class_id: classId, effective_on: null }, 'effective_on'],
      ['enter', { class_id: classId, reason: 'left' }, 'reason'],
      ['leave', { class_id: classId }, 'class'],
      ['leave', { effective_on: null }, 'effective_on'],
      ['leave', { reason: null }, 'reason'],
      ['leave', { reason: 'never_placed' }, 'reason'],
      ['leave', { reason: 'graduated' }, 'reason'],
      ['wrong_input', { class_id: classId }, 'class'],
      ['wrong_input', { effective_on: '2026-07-13' }, 'effective_on'],
      ['wrong_input', { reason: 'other' }, 'reason'],
      ['delete', { reason: null }, 'reason'],
      ['delete', { reason: 'left' }, 'reason'],
      ['delete', { effective_on: '2026-07-13' }, 'effective_on'],
      ['wrong_input', { kind: 'promote' }, 'kind'],
      ['wrong_input', { status: 'approved', submitted_at: now() }, 'status'],
      ['wrong_input', { revision: 0 }, 'revision'],
      ['wrong_input', { note: '' }, 'note'],
      ['wrong_input', { note: 'a'.repeat(501) }, 'note'],
      ['wrong_input', { return_note: ' spasi' }, 'return_note'],
    ]
    for (const [kind, values, check] of refused) {
      await assertDbError(assert, attempt(kind, values), CHECK, `student_movements_${check}_check`)
    }

    const accepted: typeof refused = [
      ['enter', { class_id: classId }, ''],
      ['move', { class_id: classId, note: 'a'.repeat(500) }, ''],
      ['wrong_input', {}, ''],
      ...['transferred_out', 'left', 'deceased', 'other'].map(
        (reason): (typeof refused)[number] => ['leave', { reason }, '']
      ),
      ...['retention_over', 'wrong_input', 'parent_request', 'never_placed'].map(
        (reason): (typeof refused)[number] => ['delete', { reason }, '']
      ),
    ]
    for (const [kind, values] of accepted) {
      const id = await attempt(kind, values)
      await owner().from('student_movements').where('id', id).delete()
    }
  })

  test('a status has its times, and two people are involved', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const colleague = await createMember(a.school, 'principal')
    const { school, studentId } = await seedSchool(a.school)
    const attempt = (values: Record<string, unknown>) =>
      insert('student_movements', movementRow(school, studentId, 'wrong_input', values))

    for (const values of [
      { status: 'submitted' },
      { status: 'returned', submitted_at: now(), return_note: 'Salah tanggal' },
      { status: 'returned', submitted_at: now(), returned_at: now() },
      { status: 'applied', submitted_at: now() },
      { status: 'applied', applied_at: now() },
      { status: 'submitted', submitted_at: now(), applied_at: now() },
    ]) {
      await assertDbError(assert, attempt(values), CHECK, 'student_movements_progress_check')
    }
    for (const column of ['submitted_by', 'returned_by', 'applied_by']) {
      await assertDbError(
        assert,
        attempt({ [column]: a.user.id }),
        CHECK,
        'student_movements_accounts_check'
      )
    }
    await assertDbError(
      assert,
      attempt(applied({ submitted_by: a.user.id, applied_by: a.user.id })),
      CHECK,
      'student_movements_two_people_check'
    )
    await attempt(applied({ submitted_by: a.user.id, applied_by: colleague.user.id }))
  })

  test('a pupil has one draft that is not applied, and any number of applied ones', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)
    const secondPupil = await createStudent(school)
    await insert('student_movements', movementRow(school, studentId, 'leave', applied()))
    await insert('student_movements', movementRow(school, studentId, 'leave', applied()))
    const openId = await insert('student_movements', movementRow(school, studentId, 'leave'))
    await insert('student_movements', movementRow(school, secondPupil, 'leave'))

    for (const status of ['draft', 'submitted', 'returned']) {
      await owner()
        .from('student_movements')
        .where('id', openId)
        .update({ status, submitted_at: now(), returned_at: now(), return_note: 'Perbaiki' })
      await assertDbError(
        assert,
        insert('student_movements', movementRow(school, studentId, 'delete')),
        UNIQUE,
        'student_movements_one_open_per_student'
      )
    }
    await owner().from('student_movements').where('id', openId).update(applied())
    await insert('student_movements', movementRow(school, studentId, 'delete'))
  })

  test('an applied draft is final for the school and for staff', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, studentId } = await seedSchool(a.school)
    const id = await insert(
      'student_movements',
      movementRow(school, studentId, 'leave', { submitted_at: now(), submitted_by: a.user.id })
    )

    // An open draft may be edited and applied by the app role.
    const saved = await asApp(
      school,
      `UPDATE student_movements SET status = 'applied', applied_at = now() WHERE id = ?`,
      [id]
    )
    assert.equal(saved.rowCount, 1)

    for (const sql of [
      `UPDATE student_movements SET revision = revision + 1 WHERE id = ?`,
      `UPDATE student_movements SET submitted_by = NULL WHERE id = ?`,
      `UPDATE student_movements SET status = 'draft', applied_at = NULL WHERE id = ?`,
      `DELETE FROM student_movements WHERE id = ?`,
    ]) {
      await assertDbError(
        assert,
        asApp(school, sql, [id]),
        CHECK,
        'student_movements_applied_final'
      )
      await assertDbError(
        assert,
        staffTransaction((trx) => trx.rawQuery(sql, [id])),
        CHECK,
        'student_movements_applied_final'
      )
    }

    // A draft that is still open can be deleted.
    const openId = await insert('student_movements', movementRow(school, studentId, 'wrong_input'))
    const removed = await asApp(school, `DELETE FROM student_movements WHERE id = ?`, [openId])
    assert.equal(removed.rowCount, 1)
  })

  test('a deleted account leaves the applied draft without its name', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const principal = await createMember(a.school, 'principal')
    const { school, studentId } = await seedSchool(a.school)
    const id = await insert(
      'student_movements',
      movementRow(
        school,
        studentId,
        'leave',
        applied({
          created_by: a.user.id,
          submitted_by: a.user.id,
          returned_by: principal.user.id,
          returned_at: now(),
          applied_by: principal.user.id,
        })
      )
    )

    // As the app role: the foreign key action, not the statement, changes the row.
    for (const { user } of [a, principal]) {
      const deleted = await asApp(school, `DELETE FROM users WHERE id = ?`, [user.id])
      assert.equal(deleted.rowCount, 1)
    }
    const row = await owner().from('student_movements').where('id', id).firstOrFail()
    assert.include(row, {
      status: 'applied',
      created_by: null,
      submitted_by: null,
      returned_by: null,
      applied_by: null,
    })
    assert.isNotNull(row.applied_at)
  })

  test('a pupil with applied drafts and the enrolments they wrote can be deleted', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { school, classId, studentId } = await seedSchool(a.school)
    const movementId = await insert(
      'student_movements',
      movementRow(school, studentId, 'enter', applied({ class_id: classId }))
    )
    await insert(
      'enrollments',
      enrollmentRow(school, studentId, classId, undefined, undefined, { movement_id: movementId })
    )
    await insert(
      'student_movements',
      movementRow(school, studentId, 'delete', { status: 'submitted', submitted_at: now() })
    )

    await assertDbError(
      assert,
      asApp(school, `DELETE FROM classes WHERE id = ?`, [classId]),
      RESTRICT
    )

    const deleted = await asApp(school, `DELETE FROM students WHERE id = ?`, [studentId])
    assert.equal(deleted.rowCount, 1)
    assert.lengthOf(await owner().from('student_movements'), 0)
    assert.lengthOf(await owner().from('enrollments'), 0)
  })

  test('a class named by a draft alone stays', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { school, classId, studentId } = await seedSchool(a.school)
    await insert(
      'student_movements',
      movementRow(school, studentId, 'enter', { class_id: classId })
    )
    await assertDbError(
      assert,
      asApp(school, `DELETE FROM classes WHERE id = ?`, [classId]),
      RESTRICT,
      'student_movements_class_school_foreign'
    )
  })

  test('a deleted school takes its applied drafts along', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    for (const { school } of [a, b]) {
      const { classId, studentId } = await seedSchool(school)
      const movementId = await insert(
        'student_movements',
        movementRow(school, studentId, 'enter', applied({ class_id: classId }))
      )
      await insert(
        'enrollments',
        enrollmentRow(school, studentId, classId, undefined, undefined, { movement_id: movementId })
      )
    }
    assert.equal(await owner().from('schools').where('id', a.school.id).delete(), 1)
    const left = await owner().from('student_movements')
    assert.deepEqual(
      left.map((row) => Number(row.school_id)),
      [b.school.id]
    )
  })
})

test.group('Students | pages kept in Terakhir dibuka', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('forgets one pupil for every account of the school, and nobody else’s', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const colleague = await createMember(a.school, 'principal')
    const own = await seedSchool(a.school)
    const other = await seedSchool(b.school)
    const [pupil, neighbour, elsewhere, draft, neighbourDraft] = Array.from({ length: 5 }, () =>
      randomUUID()
    )
    const neighbourId = await createStudent(a.school, { public_id: neighbour })
    await owner().from('students').where('id', own.studentId).update({ public_id: pupil })
    await owner().from('students').where('id', other.studentId).update({ public_id: elsewhere })
    await insert(
      'student_movements',
      movementRow(a.school, own.studentId, 'leave', applied({ public_id: draft }))
    )
    await insert(
      'student_movements',
      movementRow(a.school, neighbourId, 'leave', { public_id: neighbourDraft })
    )

    const open = (school: School, userId: number, href: string) =>
      insert('recent_items', {
        user_id: userId,
        school_id: school.id,
        href,
        title: 'Data murid',
        kind: 'record',
        opened_at: now(),
        created_at: now(),
        updated_at: now(),
      })
    for (const href of [
      `/murid/${pupil}`,
      `/murid/${pupil}?tab=kelas`,
      `/murid/${pupil}/draf/buat?jenis=keluar`,
      `/murid/${pupil.toUpperCase()}`,
      `/murid/draf/${draft}`,
      `/murid/draf/${draft}/ubah`,
    ]) {
      await open(a.school, a.user.id, href)
      await open(a.school, colleague.user.id, href)
    }
    const kept = [
      await open(a.school, a.user.id, '/murid'),
      await open(a.school, a.user.id, '/murid/draf'),
      await open(a.school, a.user.id, `/murid/${neighbour}`),
      await open(a.school, colleague.user.id, `/murid/draf/${neighbourDraft}`),
      await open(a.school, a.user.id, `/kelas/${pupil}`),
      await open(b.school, b.user.id, `/murid/${elsewhere}`),
    ]
    const forget = `SELECT forget_student_recent_items(?::uuid) AS forgotten`

    // Another school's pupil, an unknown one, no school at all, and support: refused.
    await assertDbError(assert, asApp(a.school, forget, [elsewhere]), PRIVILEGE)
    await assertDbError(assert, asApp(a.school, forget, [randomUUID()]), PRIVILEGE)
    await assertDbError(
      assert,
      staffTransaction((trx) => trx.rawQuery(forget, [pupil])),
      PRIVILEGE
    )
    await assertDbError(
      assert,
      staffReadTransaction((trx) => trx.rawQuery(forget, [pupil])),
      PRIVILEGE
    )
    assert.equal(await countRows('recent_items'), 18)

    const result = await asApp(a.school, forget, [pupil])
    assert.equal(Number(result.rows[0].forgotten), 12)
    const left = await owner().from('recent_items').orderBy('id').select('id')
    assert.deepEqual(
      left.map((row) => Number(row.id)),
      kept
    )
  })
})
