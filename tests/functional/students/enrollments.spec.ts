import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import Enrollment from '#models/enrollment'
import type School from '#models/school'
import Student from '#models/student'
import StudentCustomField from '#models/student_custom_field'
import StudentCustomValue from '#models/student_custom_value'
import StudentDataLog from '#models/student_data_log'
import StudentPhoto from '#models/student_photo'
import { features } from '#configuration/features/service'
import { settings } from '#configuration/settings'
import { setFeatureTarget, setGlobalSetting } from '#tests/settings'
import { asSchool, createMember, createTwoSchools } from '#tests/tenancy'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../../../app/school_year/academic_years.js'
import { logStudentData } from '../../../app/students/data_log.js'
import {
  cancelAllEnrollments,
  classRollOn,
  endEnrollment,
  enrol,
  enrollmentOn,
  enrollmentsOf,
  isOnRoll,
  moveClass,
  placementOn,
} from '../../../app/students/enrollments.js'
import {
  assertCustomFieldRoom,
  customFieldRoom,
  withCustomFieldRoom,
} from '../../../app/students/custom_fields.js'
import {
  enrollmentDbError,
  StudentRuleError,
  type StudentRuleReason,
} from '../../../app/students/errors.js'
import SchoolClass from '../../../app/school_year/models/school_class.js'

/**
 * The enrolment service and the pupil models (RS-91 part a, D-685):
 * on the roll on a date, enrol with the year's end as default, moving
 * class in one transaction, ending with a reason, "Salah input",
 * backdating, the change log with masked parent numbers, and the
 * custom column cap and its per-school lock. The database walls
 * themselves are tested in database.spec.ts.
 */

const owner = () => db.connection('owner')

/** The July–June school year that holds today, the one before and the one after it. */
function yearsAroundToday() {
  const now = today()
  const startYear = now.month >= 7 ? now.year : now.year - 1
  const year = (from: number) => ({
    startsOn: DateTime.fromObject({ year: from, month: 7, day: 1 }),
    evenSemesterStartsOn: DateTime.fromObject({ year: from + 1, month: 1, day: 1 }),
    endsOn: DateTime.fromObject({ year: from + 1, month: 6, day: 30 }),
    name: `${from}/${from + 1}`,
  })
  return { previous: year(startYear - 1), current: year(startYear), next: year(startYear + 1) }
}

async function insertYear(school: School, dates: ReturnType<typeof yearsAroundToday>['current']) {
  const [row] = await owner()
    .table('academic_years')
    .insert({
      public_id: randomUUID(),
      school_id: school.id,
      name: dates.name,
      starts_on: dates.startsOn.toISODate(),
      even_semester_starts_on: dates.evenSemesterStartsOn.toISODate(),
      ends_on: dates.endsOn.toISODate(),
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return row.id as number
}

async function insertClass(school: School, yearId: number, name: string, grade = 4) {
  const [row] = await owner()
    .table('classes')
    .insert({
      public_id: randomUUID(),
      school_id: school.id,
      academic_year_id: yearId,
      grade,
      name,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return row.id as number
}

/** A school with this year's classes 4A and 4B, next year's 5A, an operator and two pupils. */
async function seed(school: School) {
  const years = yearsAroundToday()
  const yearId = await insertYear(school, years.current)
  const nextYearId = await insertYear(school, years.next)
  const operator = await createMember(school, 'operator')
  const classA = await insertClass(school, yearId, '4A')
  const classB = await insertClass(school, yearId, '4B')
  const nextClass = await insertClass(school, nextYearId, '5A', 5)
  const [budi, sari] = await asSchool(school, () =>
    Promise.all([
      Student.create({ name: 'Budi Santoso', gender: 'l' }),
      Student.create({ name: 'Sari Lestari', gender: 'p' }),
    ])
  )
  const as = <T>(work: () => Promise<T>) => asSchool(school, work, operator.user.id)
  return { school, years, yearId, nextYearId, classA, classB, nextClass, budi, sari, operator, as }
}

async function actionsOf(studentId: number) {
  const rows = await logsOf(studentId)
  return rows.map((row) => row.action as string)
}

/** seed() for the first of two schools (the second stays empty). */
async function seedSchoolA() {
  const { a } = await createTwoSchools()
  return seed(a.school)
}

async function assertRule(assert: Assert, work: Promise<unknown>, reason: StudentRuleReason) {
  try {
    await work
  } catch (error) {
    assert.instanceOf(error, StudentRuleError, String(error))
    assert.equal((error as StudentRuleError).reason, reason)
    assert.equal((error as StudentRuleError).key, `students.errors.${reason}`)
    return
  }
  assert.fail(`expected the rule error ${reason}`)
}

function logsOf(studentId: number) {
  return owner()
    .from('student_data_logs')
    .where('student_id', studentId)
    .orderBy('id', 'asc')
    .select('action', 'subject_type', 'subject_id', 'actor_user_id', 'group_id', 'changes')
}

test.group('Students | enrolments', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('enrolling ends with the school year by default and puts the pupil on the roll', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const startedOn = s.years.current.startsOn.plus({ days: 14 })
    const enrollment = await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn })
    )

    assert.equal(enrollment.endedOn.toISODate(), s.years.current.endsOn.toISODate())
    assert.isString(enrollment.publicId)
    assert.isNull(enrollment.endReason)

    await s.as(async () => {
      assert.isFalse(await isOnRoll(s.budi.id, startedOn.minus({ days: 1 })))
      assert.isTrue(await isOnRoll(s.budi.id, startedOn))
      assert.isTrue(await isOnRoll(s.budi.id, s.years.current.endsOn))
      assert.isFalse(await isOnRoll(s.budi.id, s.years.next.startsOn))
      const placement = await placementOn(s.budi.id, startedOn.plus({ days: 30 }))
      assert.equal(placement?.classId, s.classA)
      assert.equal(placement?.grade, 4)
      assert.equal(placement?.schoolClass.name, '4A')
      assert.isNull(await placementOn(s.sari.id, startedOn))
    })

    const logs = await logsOf(s.budi.id)
    assert.lengthOf(logs, 1)
    assert.equal(logs[0].action, 'enrollment.created')
    assert.equal(logs[0].subject_type, 'enrollment')
    assert.equal(Number(logs[0].subject_id), enrollment.id)
    assert.equal(Number(logs[0].actor_user_id), s.operator.user.id)
    assert.equal(logs[0].changes.classId, s.classA)
    assert.equal(logs[0].changes.endedOn, s.years.current.endsOn.toISODate())
  })

  test('backdating is allowed; a class roll lists who is in it on a date', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(async () => {
      await enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first })
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first.plus({ days: 5 }) })
      const onFirst = await classRollOn(s.classA, first)
      assert.deepEqual(
        onFirst.map((row) => row.student.name),
        ['Sari Lestari']
      )
      const later = await classRollOn(s.classA, first.plus({ days: 5 }))
      assert.deepEqual(
        later.map((row) => row.student.name),
        ['Budi Santoso', 'Sari Lestari']
      )
      assert.lengthOf(await classRollOn(s.classB, first.plus({ days: 5 })), 0)
    })
  })

  test('database errors become rule errors: overlap, outside the year, end before start', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(() => enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first }))

    await assertRule(
      assert,
      s.as(() =>
        enrol({ studentId: s.budi.id, classId: s.classB, startedOn: first.plus({ days: 3 }) })
      ),
      'overlap'
    )
    await assertRule(
      assert,
      s.as(() =>
        enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first.minus({ days: 1 }) })
      ),
      'outside_school_year'
    )
    await assertRule(
      assert,
      s.as(() =>
        enrol({
          studentId: s.sari.id,
          classId: s.classA,
          startedOn: first,
          endedOn: s.years.next.startsOn,
        })
      ),
      'outside_school_year'
    )
    await assertRule(
      assert,
      s.as(() =>
        enrol({
          studentId: s.sari.id,
          classId: s.classA,
          startedOn: first.plus({ days: 9 }),
          endedOn: first.plus({ days: 2 }),
        })
      ),
      'ends_before_start'
    )
    // Nothing of the refused writes stayed, the log included.
    const rows = await owner().from('enrollments').count('* as total')
    assert.equal(Number(rows[0].total), 1)
    assert.lengthOf(await logsOf(s.sari.id), 0)
  })

  test('a closed school year is read-only', async ({ assert }) => {
    const s = await seedSchoolA()
    await owner().from('academic_years').where('id', s.yearId).update({ closed_at: new Date() })
    await assertRule(
      assert,
      s.as(() =>
        enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
      ),
      'closed_year'
    )
  })

  test('moving class ends the old enrolment the day before, in one transaction', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    const moveOn = first.plus({ days: 40 })
    const original = await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
    )

    const { ended, started } = await s.as(() =>
      moveClass({ studentId: s.budi.id, classId: s.classB, startsOn: moveOn })
    )
    assert.equal(ended.id, original.id)
    assert.equal(ended.endedOn.toISODate(), moveOn.minus({ days: 1 }).toISODate())
    assert.equal(ended.endReason, 'moved_class')
    assert.equal(started.startedOn.toISODate(), moveOn.toISODate())
    assert.equal(started.endedOn.toISODate(), s.years.current.endsOn.toISODate())

    await s.as(async () => {
      const before = await placementOn(s.budi.id, moveOn.minus({ days: 1 }))
      const after = await placementOn(s.budi.id, moveOn)
      assert.equal(before?.classId, s.classA)
      assert.equal(after?.classId, s.classB)
      // History in the old class stays.
      const history = await enrollmentsOf(s.budi.id)
      assert.deepEqual(
        history.map((row) => row.schoolClass.name),
        ['4A', '4B']
      )
    })
    assert.deepEqual(await actionsOf(s.budi.id), [
      'enrollment.created',
      'enrollment.ended',
      'enrollment.created',
    ])
    const [, endedLog] = await logsOf(s.budi.id)
    assert.deepEqual(endedLog.changes, {
      endedOn: {
        from: s.years.current.endsOn.toISODate(),
        to: moveOn.minus({ days: 1 }).toISODate(),
      },
      endReason: { from: null, to: 'moved_class' },
    })
  })

  test('moving class refuses the same class, the first day and a pupil not on the roll', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(() => enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first }))

    await assertRule(
      assert,
      s.as(() =>
        moveClass({ studentId: s.budi.id, classId: s.classA, startsOn: first.plus({ days: 9 }) })
      ),
      'same_class'
    )
    await assertRule(
      assert,
      s.as(() => moveClass({ studentId: s.budi.id, classId: s.classB, startsOn: first })),
      'move_on_first_day'
    )
    await assertRule(
      assert,
      s.as(() => moveClass({ studentId: s.sari.id, classId: s.classB, startsOn: first })),
      'not_on_roll'
    )
  })

  test('a failed move leaves the old enrolment as it was', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    const original = await s.as(() =>
      enrol({
        studentId: s.budi.id,
        classId: s.classA,
        startedOn: first,
        endedOn: first.plus({ days: 60 }),
      })
    )
    // Budi's 4A enrolment was entered with an early end (no reason), and a later
    // one in 4A follows: a move into 4B that would run over the later one fails
    // after the old enrolment was ended.
    await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first.plus({ days: 90 }) })
    )

    await assertRule(
      assert,
      s.as(() =>
        moveClass({ studentId: s.budi.id, classId: s.classB, startsOn: first.plus({ days: 30 }) })
      ),
      'overlap'
    )
    const fresh = await s.as(() => Enrollment.findOrFail(original.id))
    assert.equal(fresh.endedOn.toISODate(), first.plus({ days: 60 }).toISODate())
    assert.isNull(fresh.endReason)
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created', 'enrollment.created'])
  })

  test('a pupil who left is not put back on the roll by a move', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    const now = today()
    const original = await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
    )
    await s.as(() => endEnrollment({ studentId: s.budi.id, endedOn: now, reason: 'left' }))

    // The enrolment that covers the left day ended with a reason: no move from it.
    await assertRule(
      assert,
      s.as(() => moveClass({ studentId: s.budi.id, classId: s.classB, startsOn: now })),
      'already_ended'
    )
    // Nor from a day before the leaving date, which the move would extend past it.
    if (now > first.plus({ days: 1 })) {
      await assertRule(
        assert,
        s.as(() =>
          moveClass({ studentId: s.budi.id, classId: s.classB, startsOn: now.minus({ days: 1 }) })
        ),
        'already_ended'
      )
    }
    const fresh = await s.as(() => Enrollment.findOrFail(original.id))
    assert.equal(fresh.endedOn.toISODate(), now.toISODate())
    assert.equal(fresh.endReason, 'left')
    await s.as(async () => {
      assert.lengthOf(await enrollmentsOf(s.budi.id), 1)
      assert.isFalse(await isOnRoll(s.budi.id, now.plus({ days: 1 })))
    })
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created', 'enrollment.ended'])
  })

  test('ending with a reason: leaving is never dated after today', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(() => enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first }))
    const now = today()

    await assertRule(
      assert,
      s.as(() =>
        endEnrollment({ studentId: s.budi.id, endedOn: now.plus({ days: 1 }), reason: 'left' })
      ),
      'leaving_in_future'
    )
    await assertRule(
      assert,
      s.as(() =>
        endEnrollment({
          studentId: s.budi.id,
          endedOn: now,
          reason: 'moved_class' as 'left',
        })
      ),
      'use_move_class'
    )

    const ended = await s.as(() =>
      endEnrollment({
        studentId: s.budi.id,
        endedOn: now,
        reason: 'transferred_out',
        note: '  Pindah ke SD lain  ',
      })
    )
    assert.equal(ended.endedOn.toISODate(), now.toISODate())
    assert.equal(ended.endReason, 'transferred_out')
    assert.equal(ended.endNote, 'Pindah ke SD lain')
    await s.as(async () => {
      assert.isTrue(await isOnRoll(s.budi.id, now))
      assert.isFalse(await isOnRoll(s.budi.id, now.plus({ days: 1 })))
    })
    // Re-entry is a new enrolment.
    if (now < s.years.current.endsOn) {
      const back = await s.as(() =>
        enrol({ studentId: s.budi.id, classId: s.classB, startedOn: now.plus({ days: 1 }) })
      )
      assert.equal(back.classId, s.classB)
    }
  })

  test('promoted and retained end only on the last day of the school year', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    const endsOn = s.years.current.endsOn
    await s.as(async () => {
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
      await enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first })
    })

    for (const reason of ['promoted', 'retained'] as const) {
      for (const endedOn of [first.plus({ days: 30 }), endsOn.minus({ days: 1 })]) {
        await assertRule(
          assert,
          s.as(() => endEnrollment({ studentId: s.budi.id, endedOn, reason })),
          'not_year_end'
        )
      }
    }
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created'])

    const retained = await s.as(() =>
      endEnrollment({ studentId: s.budi.id, endedOn: endsOn, reason: 'retained' })
    )
    assert.equal(retained.endedOn.toISODate(), endsOn.toISODate())
    assert.equal(retained.endReason, 'retained')
    const promoted = await s.as(() =>
      endEnrollment({ studentId: s.sari.id, endedOn: endsOn, reason: 'promoted' })
    )
    assert.equal(promoted.endReason, 'promoted')
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created', 'enrollment.ended'])
  })

  test('leaving is refused while a later enrolment stands; promotion may end ahead', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(async () => {
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
      await enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first })
    })
    // Promotion recorded ahead: this year ends with the year, next year's
    // enrolment starts on its first day.
    await s.as(() =>
      endEnrollment({
        studentId: s.budi.id,
        endedOn: s.years.current.endsOn,
        reason: 'promoted',
      })
    )
    await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.nextClass, startedOn: s.years.next.startsOn })
    )
    // Next year's enrolment without a recorded end of this one: leaving now is refused.
    await s.as(() =>
      enrol({ studentId: s.sari.id, classId: s.nextClass, startedOn: s.years.next.startsOn })
    )
    await assertRule(
      assert,
      s.as(() => endEnrollment({ studentId: s.sari.id, endedOn: today(), reason: 'left' })),
      'later_enrollment'
    )
    const tono = await s.as(() => Student.create({ name: 'Tono Wijaya', gender: 'l' }))
    await assertRule(
      assert,
      s.as(() => endEnrollment({ studentId: tono.id, endedOn: today(), reason: 'left' })),
      'not_on_roll'
    )
  })

  test('an enrolment that already ended with a reason is not ended again', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    const endsOn = s.years.current.endsOn
    const now = today()
    await s.as(async () => {
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
      await enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first })
    })
    await s.as(() => endEnrollment({ studentId: s.budi.id, endedOn: now, reason: 'left' }))

    // Neither the same day again, another reason, nor an earlier day: a
    // wrong end is corrected through "Salah input" or the D-304 draft.
    const again: Array<{ endedOn: DateTime; reason: 'left' | 'transferred_out' }> = [
      { endedOn: now, reason: 'left' },
      { endedOn: now, reason: 'transferred_out' },
    ]
    if (now > first) again.push({ endedOn: now.minus({ days: 1 }), reason: 'left' })
    for (const input of again) {
      await assertRule(
        assert,
        s.as(() => endEnrollment({ studentId: s.budi.id, ...input })),
        'already_ended'
      )
    }
    const left = await s.as(() => enrollmentsOf(s.budi.id))
    assert.lengthOf(left, 1)
    assert.equal(left[0].endedOn.toISODate(), now.toISODate())
    assert.equal(left[0].endReason, 'left')
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created', 'enrollment.ended'])

    // A recorded promotion is not turned into retention by ending again.
    await s.as(() => endEnrollment({ studentId: s.sari.id, endedOn: endsOn, reason: 'promoted' }))
    await assertRule(
      assert,
      s.as(() => endEnrollment({ studentId: s.sari.id, endedOn: endsOn, reason: 'retained' })),
      'already_ended'
    )
    const promoted = await s.as(() => enrollmentsOf(s.sari.id))
    assert.equal(promoted[0].endReason, 'promoted')
    assert.deepEqual(await actionsOf(s.sari.id), ['enrollment.created', 'enrollment.ended'])
  })

  test('writes for one pupil wait for each other: leaving sees an enrolment written meanwhile', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
    )

    // The enrol holds its transaction open after the insert. Without the
    // pupil's row lock the leave would not see the uncommitted enrolment,
    // pass the later_enrollment check and leave the pupil on next year's roll.
    const events: string[] = []
    let locked!: () => void
    const enrolled = new Promise<void>((resolve) => (locked = resolve))
    const slowEnrol = s.as(() =>
      tenantTransaction(async () => {
        await enrol({
          studentId: s.budi.id,
          classId: s.nextClass,
          startedOn: s.years.next.startsOn,
        })
        locked()
        await new Promise((resolve) => setTimeout(resolve, 300))
        events.push('enrol committing')
      })
    )
    await enrolled
    const leave = s
      .as(() => endEnrollment({ studentId: s.budi.id, endedOn: today(), reason: 'left' }))
      .finally(() => events.push('leave done'))

    const [enrolResult, leaveResult] = await Promise.allSettled([slowEnrol, leave])
    assert.equal(enrolResult.status, 'fulfilled')
    assert.equal(leaveResult.status, 'rejected')
    const error = (leaveResult as PromiseRejectedResult).reason
    assert.instanceOf(error, StudentRuleError, String(error))
    assert.equal((error as StudentRuleError).reason, 'later_enrollment')
    assert.deepEqual(events, ['enrol committing', 'leave done'])
  })

  test('"Salah input" cancels every enrolment of the pupil', async ({ assert }) => {
    const s = await seedSchoolA()
    const first = s.years.current.startsOn
    await s.as(async () => {
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first })
      await moveClass({
        studentId: s.budi.id,
        classId: s.classB,
        startsOn: first.plus({ days: 20 }),
      })
      await enrol({ studentId: s.sari.id, classId: s.classA, startedOn: first })
    })

    const groupId = randomUUID()
    const cancelled = await s.as(() => cancelAllEnrollments(s.budi.id, { groupId }))
    assert.lengthOf(cancelled, 2)
    for (const row of cancelled) {
      assert.isTrue(row.isCancelled)
      assert.equal(row.cancelledBy, s.operator.user.id)
    }

    await s.as(async () => {
      assert.isNull(await enrollmentOn(s.budi.id, first))
      assert.isNull(await enrollmentOn(s.budi.id, first.plus({ days: 30 })))
      assert.lengthOf(await enrollmentsOf(s.budi.id), 0)
      assert.lengthOf(await enrollmentsOf(s.budi.id, { withCancelled: true }), 2)
      // Other pupils are untouched.
      assert.isTrue(await isOnRoll(s.sari.id, first))
      // The cancelled dates are free again: the pupil can be enrolled anew.
      await enrol({ studentId: s.budi.id, classId: s.classB, startedOn: first })
    })

    const all = await logsOf(s.budi.id)
    const logs = all.filter((row) => row.action === 'enrollment.cancelled')
    assert.lengthOf(logs, 2)
    assert.deepEqual(
      logs.map((row) => row.group_id),
      [groupId, groupId]
    )
    await s.as(() => cancelAllEnrollments(s.sari.id))
    await assertRule(
      assert,
      s.as(() => cancelAllEnrollments(s.sari.id)),
      'nothing_to_cancel'
    )
  })

  test('"Salah input" is refused while one of the enrolments is in a closed year', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const previousYearId = await insertYear(s.school, s.years.previous)
    const previousClass = await insertClass(s.school, previousYearId, '3A', 3)
    await s.as(async () => {
      await enrol({
        studentId: s.budi.id,
        classId: previousClass,
        startedOn: s.years.previous.startsOn,
      })
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
    })
    await owner()
      .from('academic_years')
      .where('id', previousYearId)
      .update({ closed_at: new Date() })

    await assertRule(
      assert,
      s.as(() => cancelAllEnrollments(s.budi.id)),
      'closed_year'
    )
    // Nothing was cancelled, in the open year either.
    await s.as(async () => {
      assert.lengthOf(await enrollmentsOf(s.budi.id), 2)
      assert.isTrue(await isOnRoll(s.budi.id, s.years.previous.startsOn))
      assert.isTrue(await isOnRoll(s.budi.id, s.years.current.startsOn))
    })
    const cancelled = await owner()
      .from('enrollments')
      .whereNotNull('cancelled_at')
      .count('* as total')
    assert.equal(Number(cancelled[0].total), 0)
    assert.deepEqual(await actionsOf(s.budi.id), ['enrollment.created', 'enrollment.created'])
  })

  test('deleting a class with enrolments maps to class_has_enrollments', async ({ assert }) => {
    const s = await seedSchoolA()
    await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
    )
    try {
      await s.as(() => SchoolClass.query().where('id', s.classA).delete())
      assert.fail('the class with enrolments was deleted')
    } catch (error) {
      const mapped = enrollmentDbError(error)
      assert.instanceOf(mapped, StudentRuleError, String(error))
      assert.equal((mapped as StudentRuleError).reason, 'class_has_enrollments')
    }
    // A class without enrolments still goes.
    await s.as(() => SchoolClass.query().where('id', s.classB).delete())
    const left = await owner().from('classes').whereIn('id', [s.classA, s.classB]).select('id')
    assert.deepEqual(
      left.map((row) => Number(row.id)),
      [s.classA]
    )
  })

  test('another school reaches none of the pupils or enrolments', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const s = await seed(a.school)
    const other = await seed(b.school)
    const first = s.years.current.startsOn
    await s.as(() => enrol({ studentId: s.budi.id, classId: s.classA, startedOn: first }))

    await other.as(async () => {
      assert.isNull(await enrollmentOn(s.budi.id, first))
      assert.lengthOf(await classRollOn(s.classA, first), 0)
    })
    for (const work of [
      (): Promise<unknown> =>
        enrol({ studentId: s.budi.id, classId: other.classA, startedOn: first }),
      () => enrol({ studentId: other.budi.id, classId: s.classA, startedOn: first }),
      () => cancelAllEnrollments(s.budi.id),
      // Every write locks the pupil's row first, scoped to the school.
      () => endEnrollment({ studentId: s.budi.id, endedOn: today(), reason: 'left' }),
      () => moveClass({ studentId: s.budi.id, classId: other.classB, startsOn: today() }),
    ]) {
      try {
        await other.as(work)
        assert.fail('another school’s row was reached')
      } catch (error) {
        assert.equal((error as { code?: string }).code, 'E_ROW_NOT_FOUND', String(error))
      }
    }
    const untouched = await s.as(() => enrollmentsOf(s.budi.id))
    assert.lengthOf(untouched, 1)
    assert.isNull(untouched[0].endReason)
  })
})

test.group('Students | models and change log', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('relations load and public ids are assigned', async ({ assert }) => {
    const s = await seedSchoolA()
    await s.as(async () => {
      await enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
      const field = await StudentCustomField.create({
        label: 'Ukuran seragam',
        kind: 'choice',
        choices: ['S', 'M', 'L'],
        position: 0,
        archivedAt: null,
      })
      await StudentCustomValue.create({ studentId: s.budi.id, fieldId: field.id, value: 'M' })
      await StudentPhoto.create({
        studentId: s.budi.id,
        storageKey: `pupil_photo/${randomUUID()}.webp`,
        uploadedAt: DateTime.now(),
        uploadedBy: s.operator.user.id,
      })

      const budi = await Student.query()
        .where('id', s.budi.id)
        .preload('enrollments', (query) => query.preload('schoolClass'))
        .preload('customValues', (query) => query.preload('field'))
        .preload('photo')
        .preload('dataLogs')
        .firstOrFail()
      assert.match(budi.publicId, /^[0-9a-f-]{36}$/)
      assert.equal(budi.enrollments[0].schoolClass.name, '4A')
      assert.equal(budi.customValues[0].field.label, 'Ukuran seragam')
      assert.deepEqual(budi.customValues[0].field.choices, ['S', 'M', 'L'])
      assert.equal(budi.photo.uploadedBy, s.operator.user.id)
      assert.lengthOf(budi.dataLogs, 1)

      const reloaded = await StudentCustomField.query().preload('values').firstOrFail()
      assert.isString(reloaded.publicId)
      assert.isFalse(reloaded.isArchived)
      assert.lengthOf(reloaded.values, 1)
    })
  })

  test('the change log masks parent numbers and keeps the group of a bulk action', async ({
    assert,
  }) => {
    const s = await seedSchoolA()
    const groupId = randomUUID()
    await s.as(async () => {
      await logStudentData({
        action: 'student.updated',
        subjectType: 'student',
        subjectId: s.budi.id,
        studentId: s.budi.id,
        changes: {
          parentWhatsapp: { from: null, to: '+6281234567890' },
          note: 'Ayah minta dihubungi di +6285711112222',
          name: { from: 'Budi', to: 'Budi Santoso' },
        },
        groupId,
      })
      const row = await StudentDataLog.query().where('student_id', s.budi.id).firstOrFail()
      assert.equal(row.actorUserId, s.operator.user.id)
      assert.equal(row.groupId, groupId)
      assert.deepEqual(row.changes, {
        parentWhatsapp: { from: null, to: '0812-****-7890' },
        note: 'Ayah minta dihubungi di 0857-****-2222',
        name: { from: 'Budi', to: 'Budi Santoso' },
      })
    })
  })

  test('the change log cannot be changed or deleted through the model', async ({ assert }) => {
    const s = await seedSchoolA()
    await s.as(() =>
      enrol({ studentId: s.budi.id, classId: s.classA, startedOn: s.years.current.startsOn })
    )
    for (const work of [
      async () => {
        const row = await StudentDataLog.query().firstOrFail()
        row.action = 'enrollment.changed'
        await row.save()
      },
      async () => {
        const row = await StudentDataLog.query().firstOrFail()
        await row.delete()
      },
    ]) {
      try {
        await s.as(work)
        assert.fail('the log row was changed')
      } catch (error) {
        assert.equal((error as { code?: string }).code, '42501', String(error))
      }
    }
  })
})

test.group('Students | custom column room', (group) => {
  group.each.setup(async () => {
    // truncate() empties the tables in the cleanup it returns.
    const truncate = await testUtils.db('owner').truncate()
    // A cap a test set globally must not reach the next one.
    await owner()
      .from('setting_values')
      .where({ key: 'students.custom_columns.max', level: 'global' })
      .delete()
    settings.clearCache()
    features.clearCache()
    return truncate
  })

  async function addFields(school: School, count: number) {
    await asSchool(school, async () => {
      for (let index = 0; index < count; index++) {
        await StudentCustomField.create({
          label: `Kolom ${index + 1}`,
          kind: 'text',
          choices: null,
          position: index,
          archivedAt: null,
        })
      }
    })
  }

  test('the cap is students.custom_columns.max; archived fields do not count', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    await addFields(a.school, 4)
    const room = await asSchool(a.school, () => assertCustomFieldRoom())
    assert.deepEqual(room, { enabled: true, used: 4, max: 5, left: 1 })

    await asSchool(a.school, () =>
      StudentCustomField.create({
        label: 'Kolom terakhir',
        kind: 'number',
        choices: null,
        position: 4,
        archivedAt: null,
      })
    )
    await assertRule(
      assert,
      asSchool(a.school, () => assertCustomFieldRoom()),
      'custom_columns_full'
    )

    await owner()
      .from('student_custom_fields')
      .where('label', 'Kolom 1')
      .update({ archived_at: new Date() })
    const afterArchive = await asSchool(a.school, () => customFieldRoom())
    assert.equal(afterArchive.left, 1)

    await setGlobalSetting('students.custom_columns.max', 3)
    const lowered = await asSchool(a.school, () => customFieldRoom())
    assert.deepEqual(lowered, { enabled: true, used: 4, max: 3, left: 0 })
  })

  test('the room is closed when the switch is off for the school', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await setFeatureTarget('features.student_custom_columns', 'school', false, {
      ref: a.school.id,
    })
    await assertRule(
      assert,
      asSchool(a.school, () => assertCustomFieldRoom()),
      'custom_columns_off'
    )
    const otherSchool = await asSchool(b.school, () => customFieldRoom())
    assert.isTrue(otherSchool.enabled)
    await setFeatureTarget('features.student_custom_columns', 'school', null, { ref: a.school.id })
  })

  test('two adds at once for one school never pass the cap together', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await addFields(a.school, 4)
    await addFields(b.school, 4)

    // Each add holds its transaction open after the insert, so without the
    // per-school lock both would count 4 and both would insert.
    const add = (school: School, label: string) =>
      asSchool(school, () =>
        withCustomFieldRoom(async (room) => {
          const field = await StudentCustomField.create({
            label,
            kind: 'text',
            choices: null,
            position: room.used,
            archivedAt: null,
          })
          await new Promise((resolve) => setTimeout(resolve, 200))
          return field
        })
      )
    const results = await Promise.allSettled([
      add(a.school, 'Kolom A1'),
      add(a.school, 'Kolom A2'),
      add(b.school, 'Kolom B1'),
    ])

    const [first, second, other] = results
    const forA = [first, second]
    assert.lengthOf(
      forA.filter((result) => result.status === 'fulfilled'),
      1
    )
    const refused = forA.find((result) => result.status === 'rejected')
    assert.instanceOf(refused?.reason, StudentRuleError, String(refused?.reason))
    assert.equal((refused?.reason as StudentRuleError).reason, 'custom_columns_full')
    // The other school's add is not held back by school A's lock.
    assert.equal(other.status, 'fulfilled')

    const counts = await owner()
      .from('student_custom_fields')
      .whereNull('archived_at')
      .groupBy('school_id')
      .select('school_id')
      .count('* as total')
    for (const row of counts) assert.equal(Number(row.total), 5)
    assert.lengthOf(counts, 2)
  })
})
