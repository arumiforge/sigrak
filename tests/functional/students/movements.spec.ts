import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import { randomUUID } from 'node:crypto'
import { type DateTime, Settings } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import type { EndReason } from '#models/enrollment'
import type School from '#models/school'
import Student from '#models/student'
import type StudentMovement from '#models/student_movement'
import { type DeleteReason, type MovementKind } from '#models/student_movement'
import { defaultJobFor } from '#jobs/default_registry'
import { scheduledTasks } from '#jobs/schedule'
import { diskFor, putFile, type StoredFile } from '#services/storage/storage'
import { settings } from '#configuration/settings'
import { setGlobalSetting } from '#tests/settings'
import { asSchool, createMember, createTwoSchools } from '#tests/tenancy'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../../../app/school_year/academic_years.js'
import { deleteClass } from '../../../app/school_year/classes.js'
import SchoolClass from '../../../app/school_year/models/school_class.js'
import { SchoolYearRuleError } from '../../../app/school_year/errors.js'
import { attendance, type RollChange } from '../../../app/students/attendance_hook.js'
import { enrol } from '../../../app/students/enrollments.js'
import { StudentRuleError, type StudentRuleReason } from '../../../app/students/errors.js'
import {
  applyBlockedReason,
  applyMovement,
  type MovementInput,
  prepareMovement,
  removeMovement,
  returnMovement,
  updateMovement,
} from '../../../app/students/movements.js'
import { STUDENT_PHOTO_PURPOSE } from '../../../app/students/photos.js'
import {
  deleteReasonsOf,
  PUPIL_STATUSES,
  pupilHistory,
  pupilSituation,
  pupilStatuses,
  retentionCutoff,
  wherePupilStatus,
  whereRetentionOver,
} from '../../../app/students/pupil_state.js'

/**
 * Pupil drafts and permanent deletion (RS-91 part c1, D-695…D-697):
 * nothing changes before *Tetapkan*, which takes effect once; revision,
 * two accounts, tenancy; each kind; the reasons to delete, what is left
 * after it, and that a failure undoes all of it; the log's retention.
 */

const owner = () => db.connection('owner')
const iso = (date: DateTime) => date.toISODate()!
/** `days` from today, negative for the past. */
const day = (days: number) => today().plus({ days })

/**
 * Last year, this year and next year, laid around today so that no test
 * depends on the season. The first days are 366 days apart, so the years'
 * names, made from them, always differ.
 */
type Years = Record<'previous' | 'current' | 'next', readonly [number, number]>
const YEARS: Years = { previous: [-546, -182], current: [-180, 179], next: [186, 540] }

/** Today lies in the holiday: last year ended three days ago, the next one starts in five. */
const HOLIDAY: Years = { previous: [-361, -3], current: [5, 369], next: [371, 735] }

/** Pupil data that must be found nowhere after a deletion. */
const PUPIL = {
  name: 'Zulaikha Penghapusan Uji',
  nisn: '0098765432',
  nis: 'NIS-7788-UJI',
  address: 'Jalan Melati Rahasia 77',
  parentName: 'Hartono Walimurid Uji',
  parentWhatsapp: '+6281298765432',
} as const
const NOTE = 'Catatan rahasia tentang murid'

async function insertYear(school: School, [from, until]: readonly [number, number]) {
  const [row] = await owner()
    .table('academic_years')
    .insert({
      public_id: randomUUID(),
      school_id: school.id,
      name: `${day(from).year}/${day(from).year + 1}`,
      starts_on: iso(day(from)),
      even_semester_starts_on: iso(day(Math.round((from + until) / 2))),
      ends_on: iso(day(until)),
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return Number(row.id)
}

async function insertClass(school: School, yearId: number, name: string, grade: number) {
  const publicId = randomUUID()
  const [row] = await owner()
    .table('classes')
    .insert({
      public_id: publicId,
      school_id: school.id,
      academic_year_id: yearId,
      grade,
      name,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return { id: Number(row.id), publicId }
}

type ClassRef = Awaited<ReturnType<typeof insertClass>>

async function seed(years: Years = YEARS) {
  const { a, b } = await createTwoSchools()
  const { school } = a
  const previousYear = await insertYear(school, years.previous)
  const currentYear = await insertYear(school, years.current)
  const nextYear = await insertYear(school, years.next)
  const classes = {
    old: await insertClass(school, previousYear, '3A', 3),
    a: await insertClass(school, currentYear, '4A', 4),
    b: await insertClass(school, currentYear, '4B', 4),
    next: await insertClass(school, nextYear, '5A', 5),
  }
  const operator = await createMember(school, 'operator')
  const principal = await createMember(school, 'principal')
  const pupil = await asSchool(school, () => Student.create({ ...PUPIL, gender: 'p' }))

  /** An enrolment as it stands, written past the services. */
  const enrolled = async (
    schoolClass: ClassRef,
    from: number,
    until: number,
    reason: EndReason | null = null,
    more: Record<string, unknown> = {},
    studentId = pupil.id
  ) => {
    const [row] = await owner()
      .table('enrollments')
      .insert({
        public_id: randomUUID(),
        school_id: school.id,
        student_id: studentId,
        class_id: schoolClass.id,
        started_on: iso(day(from)),
        ended_on: iso(day(until)),
        end_reason: reason,
        created_at: new Date(),
        updated_at: new Date(),
        ...more,
      })
      .returning('id')
    return Number(row.id)
  }
  const closePreviousYear = () =>
    owner().from('academic_years').where('id', previousYear).update({ closed_at: new Date() })
  const asOperator = <T>(work: () => Promise<T>) => asSchool(school, work, operator.user.id)
  const asPrincipal = <T>(work: () => Promise<T>) => asSchool(school, work, principal.user.id)
  const prepare = (kind: MovementKind, input: Partial<MovementInput> = {}) =>
    asOperator(() => prepareMovement(pupil.publicId, { kind, submit: true, ...input }))
  const apply = (movement: StudentMovement) =>
    asPrincipal(() => applyMovement(movement.publicId, movement.revision))
  const situation = () => asOperator(() => pupilSituation(pupil.id))
  return {
    school,
    other: b,
    classes,
    years: { previousYear, currentYear, nextYear },
    operator,
    principal,
    pupil,
    enrolled,
    closePreviousYear,
    asOperator,
    asPrincipal,
    prepare,
    apply,
    situation,
  }
}

type Seed = Awaited<ReturnType<typeof seed>>

/** The pupil's enrolments as stored, oldest first. */
async function stored(studentId: number) {
  const rows = await owner()
    .from('enrollments')
    .where('student_id', studentId)
    .orderBy('started_on')
    .orderBy('id')
    .select(
      'class_id',
      'end_reason',
      'end_note',
      'movement_id',
      'cancelled_by',
      db.raw('started_on::text AS from_day'),
      db.raw('ended_on::text AS until_day'),
      db.raw('cancelled_at IS NOT NULL AS cancelled')
    )
  return rows.map((row) => ({
    classId: Number(row.class_id),
    from: row.from_day as string,
    until: row.until_day as string,
    reason: row.end_reason as EndReason | null,
    note: row.end_note as string | null,
    movementId: row.movement_id === null ? null : Number(row.movement_id),
    cancelled: row.cancelled as boolean,
  }))
}

/** Every pupil and enrolment row of the database, to compare before and after. */
async function rollSnapshot() {
  const result = await owner().rawQuery(`
    SELECT (SELECT jsonb_agg(to_jsonb(s) ORDER BY s.id) FROM students s) AS students,
           (SELECT jsonb_agg(to_jsonb(e) ORDER BY e.id) FROM enrollments e) AS enrollments
  `)
  return result.rows[0]
}

async function assertRule(
  assert: Assert,
  work: Promise<unknown>,
  reason: StudentRuleReason,
  field?: string | null
) {
  const error = await work.then(
    () => null,
    (thrown: unknown) => thrown
  )
  assert.instanceOf(error, StudentRuleError, `expected ${reason}, got ${String(error)}`)
  assert.equal((error as StudentRuleError).reason, reason)
  if (field !== undefined) assert.equal((error as StudentRuleError).field, field)
}

async function assertNotFound(assert: Assert, work: Promise<unknown>) {
  const error = await work.then(
    () => null,
    (thrown: unknown) => thrown
  )
  assert.equal((error as { code?: string } | null)?.code, 'E_ROW_NOT_FOUND', String(error))
}

/** A leaving, entering, moving or deleting set-up for each kind, with the draft's input. */
const KINDS: Record<
  MovementKind,
  { before: (s: Seed) => Promise<unknown>; input: (s: Seed) => Partial<MovementInput> }
> = {
  enter: {
    before: async () => {},
    input: (s) => ({ class: s.classes.a.publicId, effectiveOn: day(0) }),
  },
  move: {
    before: (s) => s.enrolled(s.classes.a, -100, 179),
    input: (s) => ({ class: s.classes.b.publicId, effectiveOn: day(0) }),
  },
  leave: {
    before: (s) => s.enrolled(s.classes.a, -100, 179),
    input: () => ({ effectiveOn: day(-1), reason: 'transferred_out' }),
  },
  wrong_input: { before: (s) => s.enrolled(s.classes.a, -100, 179), input: () => ({}) },
  delete: { before: async () => {}, input: () => ({ reason: 'never_placed' }) },
}

test.group('Students | drafts: preparing and deciding', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  for (const kind of Object.keys(KINDS) as MovementKind[]) {
    test(`a draft of kind ${kind} changes nothing about the pupil before it is applied`, async ({
      assert,
    }) => {
      const s = await seed()
      await KINDS[kind].before(s)
      const before = await rollSnapshot()
      const input = KINDS[kind].input(s)

      const draft = await s.prepare(kind, { ...input, note: NOTE, submit: false })
      assert.equal(draft.status, 'draft')
      assert.deepEqual(await rollSnapshot(), before)

      const submitted = await s.asOperator(() =>
        updateMovement(draft.publicId, { ...input, submit: true, revision: draft.revision })
      )
      assert.equal(submitted.status, 'submitted')
      assert.deepEqual(await rollSnapshot(), before)

      const returned = await s.asPrincipal(() =>
        returnMovement(draft.publicId, { revision: submitted.revision, note: ' Cek lagi. ' })
      )
      assert.equal(returned.returnNote, 'Cek lagi.')
      assert.deepEqual(await rollSnapshot(), before)

      const again = await s.asOperator(() =>
        updateMovement(draft.publicId, { ...input, submit: true, revision: returned.revision })
      )
      const result = await s.apply(again)
      assert.isTrue(result.changed)
      assert.equal(result.kind, kind)
      assert.notDeepEqual(await rollSnapshot(), before)
    })
  }

  test('pressed twice, a draft takes effect once', async ({ assert }) => {
    const s = await seed()
    const draft = await s.prepare('enter', KINDS.enter.input(s))
    assert.deepEqual(await s.apply(draft), {
      kind: 'enter',
      changed: true,
      studentPublicId: s.pupil.publicId,
    })
    const after = await rollSnapshot()
    assert.deepEqual(await s.apply(draft), {
      kind: 'enter',
      changed: false,
      studentPublicId: s.pupil.publicId,
    })
    assert.deepEqual(await rollSnapshot(), after)

    // Applied is final for the operator as well.
    const { publicId, revision } = draft
    await assertRule(
      assert,
      s.asOperator(() => removeMovement(publicId, revision)),
      'movement_applied'
    )
    await assertRule(
      assert,
      s.asOperator(() =>
        updateMovement(publicId, { ...KINDS.enter.input(s), submit: true, revision })
      ),
      'movement_applied'
    )
    await assertRule(
      assert,
      s.asPrincipal(() => returnMovement(publicId, { revision, note: 'Batal' })),
      'movement_applied'
    )
  })

  test('two presses at the same time, on two connections, take effect once', async ({
    assert,
    cleanup,
  }) => {
    const s = await seed()
    const draft = await s.prepare('enter', KINDS.enter.input(s))

    // The first press stays inside its transaction, enrolment written and
    // uncommitted, until the second one waits for the pupil's lock.
    const original = attendance.rollChanged
    cleanup(() => {
      attendance.rollChanged = original
    })
    let calls = 0
    let inside!: () => void
    const written = new Promise<void>((resolve) => (inside = resolve))
    let release!: () => void
    const released = new Promise<void>((resolve) => (release = resolve))
    attendance.rollChanged = async () => {
      calls += 1
      inside()
      await released
    }

    const first = s.apply(draft)
    await written
    let secondDone = false
    const later = s.apply(draft).finally(() => (secondDone = true))
    let waiting = 0
    for (let tries = 0; tries < 100 && waiting === 0; tries += 1) {
      await new Promise((resolve) => setTimeout(resolve, 20))
      const result = await owner().rawQuery(
        `SELECT count(*)::int AS waiting FROM pg_stat_activity
          WHERE datname = current_database() AND wait_event_type = 'Lock'`
      )
      waiting = result.rows[0].waiting
    }
    assert.equal(waiting, 1)
    assert.isFalse(secondDone)
    release()

    const results = await Promise.all([first, later])
    assert.deepEqual(
      results.map((result) => result.changed),
      [true, false]
    )
    assert.equal(calls, 1)
    assert.lengthOf(await stored(s.pupil.id), 1)
  })

  test('an old revision is refused, for the principal and for the operator', async ({ assert }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const draft = await s.prepare('enter', input)
    const opened = draft.revision
    const edited = await s.asOperator(() =>
      updateMovement(draft.publicId, {
        class: s.classes.b.publicId,
        effectiveOn: day(0),
        submit: true,
        revision: opened,
      })
    )
    assert.equal(edited.revision, opened + 1)

    const { publicId } = draft
    for (const work of [
      () => s.asPrincipal(() => applyMovement(publicId, opened)),
      () => s.asPrincipal(() => returnMovement(publicId, { revision: opened, note: 'Cek' })),
      () =>
        s.asOperator(() => updateMovement(publicId, { ...input, submit: true, revision: opened })),
      () => s.asOperator(() => removeMovement(publicId, opened)),
    ]) {
      await assertRule(assert, work(), 'movement_changed')
    }
    assert.lengthOf(await stored(s.pupil.id), 0)

    // Returning counts too: the operator reads the note before writing on.
    const returned = await s.asPrincipal(() =>
      returnMovement(publicId, { revision: edited.revision, note: 'Cek' })
    )
    await assertRule(
      assert,
      s.asOperator(() =>
        updateMovement(publicId, { ...input, submit: true, revision: edited.revision })
      ),
      'movement_changed'
    )
    await s.asOperator(() => removeMovement(publicId, returned.revision))
    assert.lengthOf(await owner().from('student_movements'), 0)
  })

  test('a pupil has one open draft, also when two are made at once', async ({ assert }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const results = await Promise.allSettled([s.prepare('enter', input), s.prepare('enter', input)])
    assert.lengthOf(
      results.filter((result) => result.status === 'fulfilled'),
      1
    )
    const refused = results.find((result) => result.status === 'rejected')!
    assert.equal((refused.reason as StudentRuleError).reason, 'movement_open')
    await assertRule(
      assert,
      s.prepare('delete', { reason: 'never_placed', submit: false }),
      'movement_open',
      null
    )

    const { openMovement, allowedKinds, deleteReasons } = await s.situation()
    assert.equal(openMovement?.kind, 'enter')
    assert.equal(openMovement?.status, 'submitted')
    assert.deepEqual([allowedKinds, deleteReasons], [[], []])
  })

  test('the account that submitted a draft cannot apply it; the last submitter counts', async ({
    assert,
  }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const draft = await s.prepare('enter', input)
    assert.equal(applyBlockedReason(draft, s.operator.user.id), 'own_draft')
    assert.isNull(applyBlockedReason(draft, s.principal.user.id))
    await assertRule(
      assert,
      s.asOperator(() => applyMovement(draft.publicId, draft.revision)),
      'own_draft',
      null
    )

    // The principal's account, acting as an operator, submits it again.
    const again = await s.asPrincipal(() =>
      updateMovement(draft.publicId, { ...input, submit: true, revision: draft.revision })
    )
    await assertRule(assert, s.apply(again), 'own_draft')
    assert.lengthOf(await stored(s.pupil.id), 0)
    const applied = await s.asOperator(() => applyMovement(again.publicId, again.revision))
    assert.isTrue(applied.changed)
  })

  test('only a submitted draft is applied or returned; taking it back stops it', async ({
    assert,
  }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const draft = await s.prepare('enter', { ...input, submit: false })
    await assertRule(assert, s.apply(draft), 'movement_not_submitted')
    await assertRule(
      assert,
      s.asPrincipal(() =>
        returnMovement(draft.publicId, { revision: draft.revision, note: 'Cek' })
      ),
      'movement_not_submitted'
    )

    const save = (movement: StudentMovement, submit: boolean) =>
      s.asOperator(() =>
        updateMovement(movement.publicId, { ...input, submit, revision: movement.revision })
      )
    const submitted = await save(draft, true)
    await assertRule(
      assert,
      s.asPrincipal(() =>
        returnMovement(draft.publicId, { revision: submitted.revision, note: '  ' })
      ),
      'note_required',
      'note'
    )
    const takenBack = await save(submitted, false)
    assert.equal(takenBack.status, 'draft')
    assert.isNull(takenBack.submittedBy)
    await assertRule(assert, s.apply(takenBack), 'movement_not_submitted')

    const resubmitted = await save(takenBack, true)
    const returned = await s.asPrincipal(() =>
      returnMovement(draft.publicId, { revision: resubmitted.revision, note: 'Cek kelasnya' })
    )
    const corrected = await save(returned, false)
    assert.equal(corrected.status, 'returned')
    assert.equal(corrected.returnNote, 'Cek kelasnya')
    await assertRule(assert, s.apply(corrected), 'movement_not_submitted')
  })

  test('a draft and a pupil of another school are out of reach', async ({ assert }) => {
    const s = await seed()
    const draft = await s.prepare('enter', KINDS.enter.input(s))
    const { publicId, revision } = draft
    const asOther = <T>(work: () => Promise<T>) => asSchool(s.other.school, work, s.other.user.id)
    const input = { ...KINDS.enter.input(s), submit: true }
    const attempts: (() => Promise<unknown>)[] = [
      () => applyMovement(publicId, revision),
      () => returnMovement(publicId, { revision, note: 'Cek' }),
      () => updateMovement(publicId, { ...input, revision }),
      () => removeMovement(publicId, revision),
      () => prepareMovement(s.pupil.publicId, { ...input, kind: 'enter' }),
    ]
    for (const work of attempts) {
      await assertNotFound(assert, asOther(work))
    }

    // The other school's own pupil cannot enter this school's class.
    const pupil = await asOther(() => Student.create({ name: 'Murid Lain', gender: 'l' }))
    await assertRule(
      assert,
      asOther(() => prepareMovement(pupil.publicId, { ...input, kind: 'enter' })),
      'class_not_found',
      'class'
    )
    assert.lengthOf(await owner().from('student_movements'), 1)
    assert.lengthOf(await owner().from('enrollments'), 0)
  })

  test('the fields a kind needs are asked for under their own names', async ({ assert }) => {
    const s = await seed()
    const classA = s.classes.a.publicId
    await assertRule(assert, s.prepare('enter', { effectiveOn: day(0) }), 'class_required', 'class')
    await assertRule(assert, s.prepare('enter', { class: classA }), 'date_required', 'effectiveOn')
    await assertRule(
      assert,
      s.prepare('enter', { class: 'bukan-uuid', effectiveOn: day(0) }),
      'class_not_found',
      'class'
    )
    await assertRule(
      assert,
      s.prepare('enter', { class: classA, effectiveOn: day(180) }),
      'outside_school_year',
      'effectiveOn'
    )
    await assertRule(
      assert,
      s.prepare('leave', { effectiveOn: day(0) }),
      'reason_required',
      'reason'
    )
    await assertRule(
      assert,
      s.prepare('leave', { effectiveOn: day(0), reason: 'never_placed' }),
      'reason_required',
      'reason'
    )
    await assertRule(assert, s.prepare('delete'), 'reason_required', 'reason')
    await assertRule(
      assert,
      s.prepare('enter', { class: classA, effectiveOn: day(0), note: 'a'.repeat(501) }),
      'note_too_long',
      'note'
    )
    await owner().from('academic_years').where('id', s.years.currentYear).update({
      closed_at: new Date(),
    })
    await assertRule(
      assert,
      s.prepare('enter', { class: classA, effectiveOn: day(0) }),
      'closed_year',
      'class'
    )
    assert.lengthOf(await owner().from('student_movements'), 0)
  })

  test('a class a draft names cannot be deleted', async ({ assert }) => {
    const s = await seed()
    await s.prepare('enter', { ...KINDS.enter.input(s), submit: false })
    const error = await s
      .asOperator(async () => {
        const row = await SchoolClass.query()
          .where('id', s.classes.a.id)
          .preload('academicYear')
          .firstOrFail()
        await deleteClass(row, row.academicYear)
      })
      .then(
        () => null,
        (thrown: unknown) => thrown
      )
    assert.instanceOf(error, SchoolYearRuleError, String(error))
    assert.equal((error as SchoolYearRuleError).key, 'students.errors.class_in_movement')
  })

  test('leaving waits for the date in WIB, also while UTC is still the day before', async ({
    assert,
    cleanup,
  }) => {
    const s = await seed()
    await s.enrolled(s.classes.a, -100, 179)
    const draft = await s.prepare('leave', { effectiveOn: day(1), reason: 'left' })
    const midnight = day(1)
    const at = (minutes: number) => midnight.plus({ minutes })
    assert.equal(iso(at(30).toUTC()), iso(day(0)))
    cleanup(() => {
      Settings.now = () => Date.now()
    })

    Settings.now = () => at(-30).toMillis()
    assert.equal(applyBlockedReason(draft, s.principal.user.id), 'not_yet')
    await assertRule(assert, s.apply(draft), 'leaving_in_future', 'effectiveOn')
    Settings.now = () => at(30).toMillis()
    assert.isNull(applyBlockedReason(draft, s.principal.user.id))
    const applied = await s.apply(draft)
    assert.isTrue(applied.changed)
    const [row] = await stored(s.pupil.id)
    assert.include(row, { until: iso(midnight), reason: 'left' })
  })

  test('the log names every step of a draft, never its notes', async ({ assert }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const draft = await s.prepare('enter', { ...input, note: NOTE, submit: false })
    const submitted = await s.asOperator(() =>
      updateMovement(draft.publicId, { ...input, note: NOTE, submit: true, revision: 1 })
    )
    await s.apply(submitted)
    const logs = await owner().from('student_data_logs').orderBy('id')
    assert.deepEqual(
      logs.map((row) => [row.action, Number(row.actor_user_id)]),
      [
        ['movement.created', s.operator.user.id],
        ['movement.submitted', s.operator.user.id],
        ['enrollment.created', s.principal.user.id],
        ['movement.applied', s.principal.user.id],
      ]
    )

    const leaving = { effectiveOn: day(0), reason: 'left', note: NOTE } as const
    const first = await s.prepare('leave', leaving)
    const returned = await s.asPrincipal(() =>
      returnMovement(first.publicId, { revision: first.revision, note: NOTE })
    )
    await s.apply(
      await s.asOperator(() =>
        updateMovement(first.publicId, { ...leaving, submit: true, revision: returned.revision })
      )
    )
    const all = await owner().from('student_data_logs').orderBy('id')
    assert.deepEqual(
      all.slice(logs.length).map((row) => row.action),
      [
        'movement.submitted',
        'movement.returned',
        'movement.submitted',
        'enrollment.ended',
        'movement.applied',
      ]
    )
    assert.notInclude(JSON.stringify(all), NOTE)
    const [row] = await stored(s.pupil.id)
    assert.isNull(row.note)
  })
})

test.group('Students | drafts: what each kind does', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a pupil who left enters again; the old enrolment stays', async ({ assert }) => {
    const s = await seed()
    await s.enrolled(s.classes.a, -100, -10, 'left')
    const before = await s.situation()
    assert.equal(before.status, 'left')
    assert.equal(before.leftOn, iso(day(-10)))
    assert.deepEqual(before.allowedKinds, ['enter', 'wrong_input', 'delete'])
    assert.deepEqual(before.deleteReasons, ['parent_request'])

    await assertRule(
      assert,
      s.prepare('enter', { class: s.classes.b.publicId, effectiveOn: day(-10) }),
      'overlap',
      'effectiveOn'
    )
    const draft = await s.prepare('enter', { class: s.classes.b.publicId, effectiveOn: day(-9) })
    await s.apply(draft)
    const rows = await stored(s.pupil.id)
    assert.lengthOf(rows, 2)
    assert.include(rows[0], { until: iso(day(-10)), reason: 'left', movementId: null })
    assert.include(rows[1], {
      classId: s.classes.b.id,
      from: iso(day(-9)),
      until: iso(day(179)),
      reason: null,
      movementId: draft.id,
    })
    const after = await s.situation()
    assert.equal(after.status, 'placed')
    assert.isNull(after.leftOn)
    assert.deepEqual(after.allowedKinds, ['leave', 'move', 'wrong_input'])
  })

  test('a pupil on the roll cannot enter, also when placed after the draft was made', async ({
    assert,
  }) => {
    const s = await seed()
    const input = KINDS.enter.input(s)
    const draft = await s.prepare('enter', input)
    await s.asOperator(() =>
      enrol({ studentId: s.pupil.id, classId: s.classes.b.id, startedOn: day(-3) })
    )
    await assertRule(assert, s.apply(draft), 'already_placed')
    assert.lengthOf(await stored(s.pupil.id), 1)
    const row = await owner().from('student_movements').firstOrFail()
    assert.equal(row.status, 'submitted')
  })

  for (const ending of ['promoted', 'retained', 'graduated'] as const) {
    test(`leaving replaces ${ending} recorded ahead and cancels next year's enrolment`, async ({
      assert,
    }) => {
      const s = await seed()
      await s.enrolled(s.classes.a, -100, 179, ending, { end_note: 'Rapat kelulusan' })
      if (ending !== 'graduated') await s.enrolled(s.classes.next, 186, 540)
      const ahead = await s.situation()
      assert.include(ahead.allowedKinds, 'leave')

      const draft = await s.prepare('leave', {
        effectiveOn: day(-2),
        reason: 'transferred_out',
        note: NOTE,
      })
      await s.apply(draft)
      const rows = await stored(s.pupil.id)
      assert.deepEqual(rows[0], {
        classId: s.classes.a.id,
        from: iso(day(-100)),
        until: iso(day(-2)),
        reason: 'transferred_out',
        // The draft's note stays on the draft; the note of the old ending goes with it.
        note: null,
        // The enrolment keeps its own draft; the log names the one that ended it.
        movementId: null,
        cancelled: false,
      })
      if (ending !== 'graduated') assert.isTrue(rows[1].cancelled)
      const situation = await s.situation()
      assert.equal(situation.status, 'left')
      assert.equal(situation.leftOn, iso(day(-2)))

      const logs = await owner()
        .from('student_data_logs')
        .whereIn('action', ['enrollment.ended', 'enrollment.cancelled'])
      assert.lengthOf(logs, rows.length)
      for (const log of logs) assert.equal(log.changes.byMovementId, draft.id)
    })
  }

  test('leaving is refused over an enrolment that started later, an earlier leaving and a closed year', async ({
    assert,
  }) => {
    const s = await seed()
    await s.enrolled(s.classes.old, -400, -182, 'promoted')
    await s.enrolled(s.classes.a, -180, -20, 'moved_class')
    await s.enrolled(s.classes.b, -19, 179)
    const leave = (on: number) => s.prepare('leave', { effectiveOn: day(on), reason: 'left' })
    await assertRule(assert, leave(-30), 'later_enrollment', 'effectiveOn')
    await assertRule(assert, leave(-450), 'not_on_roll', 'effectiveOn')

    await s.apply(await leave(-1))
    await assertRule(assert, leave(-5), 'already_left', null)

    const closed = await seed()
    await closed.enrolled(closed.classes.old, -400, -182)
    await closed.closePreviousYear()
    await assertRule(
      assert,
      closed.prepare('leave', { effectiveOn: day(-200), reason: 'left' }),
      'closed_year',
      'effectiveOn'
    )
    const { allowedKinds } = await closed.situation()
    assert.deepEqual(allowedKinds, ['enter'])
  })

  test('leaving waits for the last day; on that day the pupil is still placed', async ({
    assert,
  }) => {
    const s = await seed()
    await s.enrolled(s.classes.a, -100, 179)
    const draft = await s.prepare('leave', { effectiveOn: day(1), reason: 'left' })
    assert.equal(applyBlockedReason(draft, s.principal.user.id), 'not_yet')
    assert.isNull(applyBlockedReason(draft, s.principal.user.id, day(1)))
    await assertRule(assert, s.apply(draft), 'leaving_in_future', 'effectiveOn')
    const [untouched] = await stored(s.pupil.id)
    assert.include(untouched, { until: iso(day(179)), reason: null })

    const sooner = await s.asOperator(() =>
      updateMovement(draft.publicId, {
        effectiveOn: day(0),
        reason: 'left',
        submit: true,
        revision: draft.revision,
      })
    )
    await s.apply(sooner)
    const situation = await s.situation()
    assert.equal(situation.status, 'placed')
    assert.isNull(situation.leftOn)
    assert.notInclude(situation.allowedKinds, 'leave')
    assert.notInclude(situation.allowedKinds, 'move')
    assert.deepEqual(situation.deleteReasons, [])
    const tomorrow = await s.asOperator(() => pupilStatuses([s.pupil.id], iso(day(1))))
    assert.equal(tomorrow.get(s.pupil.id), 'left')
  })

  test('moving class ends the old enrolment the day before', async ({ assert }) => {
    const s = await seed()
    await s.enrolled(s.classes.a, -100, 179)
    const move = (schoolClass: ClassRef, on: number) =>
      s.prepare('move', { class: schoolClass.publicId, effectiveOn: day(on) })
    await assertRule(assert, move(s.classes.a, 0), 'same_class', 'class')
    await assertRule(assert, move(s.classes.b, -100), 'move_on_first_day', 'effectiveOn')
    await assertRule(assert, move(s.classes.b, -150), 'not_on_roll', 'effectiveOn')

    const draft = await move(s.classes.b, 5)
    await s.apply(draft)
    const rows = await stored(s.pupil.id)
    assert.include(rows[0], { until: iso(day(4)), reason: 'moved_class', movementId: null })
    assert.include(rows[1], {
      classId: s.classes.b.id,
      from: iso(day(5)),
      until: iso(day(179)),
      movementId: draft.id,
    })
    await assertRule(assert, move(s.classes.b, 2), 'already_ended', 'effectiveOn')

    // Leaving before the move's first day takes the move back.
    await s.apply(await s.prepare('leave', { effectiveOn: day(0), reason: 'left' }))
    const left = await stored(s.pupil.id)
    assert.include(left[0], { until: iso(day(0)), reason: 'left' })
    assert.isTrue(left[1].cancelled)
  })

  test('"Salah input" cancels every enrolment; the pupil may enter again', async ({ assert }) => {
    const s = await seed()
    await assertRule(assert, s.prepare('wrong_input'), 'nothing_to_cancel')
    await s.enrolled(s.classes.old, -400, -182, 'promoted')
    await s.enrolled(s.classes.a, -100, 179)
    await s.apply(await s.prepare('wrong_input'))
    const rows = await stored(s.pupil.id)
    assert.deepEqual(
      rows.map((row) => row.cancelled),
      [true, true]
    )
    const situation = await s.situation()
    assert.equal(situation.status, 'wrong_input')
    assert.deepEqual(situation.allowedKinds, ['enter', 'delete'])
    assert.deepEqual(situation.deleteReasons, ['wrong_input'])

    await s.apply(await s.prepare('enter', { class: s.classes.b.publicId, effectiveOn: day(-100) }))
    const entered = await s.situation()
    assert.equal(entered.status, 'placed')

    await s.enrolled(s.classes.old, -300, -182)
    await owner()
      .from('academic_years')
      .where('id', s.years.previousYear)
      .update({ closed_at: new Date() })
    await assertRule(assert, s.prepare('wrong_input'), 'closed_year')
  })

  test('a pupil whose first day is ahead cannot enter another year, at saving and at applying', async ({
    assert,
  }) => {
    const s = await seed()
    const input = { class: s.classes.a.publicId, effectiveOn: day(0) }
    const draft = await s.prepare('enter', input)
    // Placed in next year's class after the draft was made: no dates overlap.
    await s.enrolled(s.classes.next, 186, 540)
    const rows = await stored(s.pupil.id)
    await assertRule(assert, s.apply(draft), 'movement_not_possible', null)
    const update = s.asOperator(() =>
      updateMovement(draft.publicId, { ...input, submit: true, revision: draft.revision })
    )
    await assertRule(assert, update, 'movement_not_possible', null)
    await s.asOperator(() => removeMovement(draft.publicId, draft.revision))

    const before = await s.situation()
    assert.notInclude(before.allowedKinds, 'enter')
    await assertRule(assert, s.prepare('enter', input), 'movement_not_possible', null)
    assert.deepEqual(await stored(s.pupil.id), rows)

    // The same with an older enrolment that leaving would end.
    await s.enrolled(s.classes.old, -546, -182, 'promoted')
    const { allowedKinds } = await s.situation()
    assert.include(allowedKinds, 'leave')
    assert.notInclude(allowedKinds, 'enter')
    await assertRule(assert, s.prepare('enter', input), 'movement_not_possible', null)
  })

  test('attendance hears which dates changed, inside the same transaction', async ({
    assert,
    cleanup,
  }) => {
    const s = await seed()
    const original = attendance.rollChanged
    cleanup(() => {
      attendance.rollChanged = original
    })
    const heard: RollChange[] = []
    const change = (from: number, to: number) => ({
      studentId: s.pupil.id,
      from: iso(day(from)),
      to: iso(day(to)),
    })
    attendance.rollChanged = async (touched) => {
      await tenantTransaction(async () => {
        heard.push(touched)
      })
    }
    const expectHeard = (...changes: RollChange[]) => assert.deepEqual(heard.splice(0), changes)

    await s.apply(await s.prepare('enter', { class: s.classes.a.publicId, effectiveOn: day(-50) }))
    expectHeard(change(-50, 179))
    await s.apply(await s.prepare('move', { class: s.classes.b.publicId, effectiveOn: day(-20) }))
    expectHeard(change(-20, 179), change(-20, 179))
    await s.apply(await s.prepare('leave', { effectiveOn: day(-10), reason: 'left' }))
    expectHeard(change(-9, 179))
    await s.apply(await s.prepare('wrong_input'))
    expectHeard(change(-50, -21), change(-20, -10))

    // An error in the recount undoes the whole press.
    const draft = await s.prepare('enter', KINDS.enter.input(s))
    attendance.rollChanged = async () => {
      throw new Error('recount failed')
    }
    await assert.rejects(() => s.apply(draft), 'recount failed')
    assert.lengthOf(await stored(s.pupil.id), 2)
    const row = await owner().from('student_movements').where('id', draft.id).firstOrFail()
    assert.equal(row.status, 'submitted')
  })
})

test.group('Students | drafts: leaving before the first day', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  /** Each pupil on no roll with a first day ahead: the years, the enrolments, how many are kept. */
  const CASES: Record<
    string,
    { years?: Years; before: (s: Seed) => Promise<unknown>; kept: number }
  > = {
    'the first enrolment is ahead': {
      before: (s) => s.enrolled(s.classes.a, 5, 179),
      kept: 0,
    },
    'the pupil left before': {
      before: async (s) => {
        await s.enrolled(s.classes.a, -100, -10, 'left')
        await s.enrolled(s.classes.b, 5, 179)
        await s.enrolled(s.classes.next, 186, 540)
      },
      kept: 1,
    },
    'between two years, the old one closed': {
      years: HOLIDAY,
      before: async (s) => {
        await s.enrolled(s.classes.old, -361, -3, 'promoted')
        await s.enrolled(s.classes.a, 5, 369)
        await s.closePreviousYear()
      },
      kept: 1,
    },
    'between two years, new at school': {
      years: HOLIDAY,
      before: (s) => s.enrolled(s.classes.a, 5, 369),
      kept: 0,
    },
  }

  for (const [name, { years, before, kept }] of Object.entries(CASES)) {
    test(`${name}: only what has not started is cancelled`, async ({ assert }) => {
      const s = await seed(years)
      await before(s)
      const rows = await stored(s.pupil.id)
      const { allowedKinds } = await s.situation()
      assert.include(allowedKinds, 'leave')
      assert.notInclude(allowedKinds, 'enter')

      // No date is asked, and one that is sent does not count.
      const draft = await s.prepare('leave', { reason: 'transferred_out', submit: false })
      assert.equal(iso(draft.effectiveOn!), iso(day(0)))
      const submitted = await s.asOperator(() =>
        updateMovement(draft.publicId, {
          effectiveOn: day(-30),
          reason: 'transferred_out',
          submit: true,
          revision: draft.revision,
        })
      )
      assert.equal(iso(submitted.effectiveOn!), iso(day(0)))
      assert.deepEqual(await stored(s.pupil.id), rows)

      const presses = await Promise.all([s.apply(submitted), s.apply(submitted)])
      assert.sameMembers(
        presses.map(({ changed }) => changed),
        [true, false]
      )
      const after = await stored(s.pupil.id)
      assert.deepEqual(after.slice(0, kept), rows.slice(0, kept))
      for (const [index, row] of after.slice(kept).entries()) {
        assert.deepEqual(row, { ...rows[kept + index], cancelled: true })
      }
      const situation = await s.situation()
      assert.equal(situation.status, 'left')
      assert.equal(situation.leftOn, iso(day(0)))
      assert.include(situation.allowedKinds, 'enter')
      assert.notInclude(situation.allowedKinds, 'leave')
      assert.deepEqual(situation.deleteReasons, ['parent_request'])

      const logs = await owner().from('student_data_logs').where('action', 'like', 'enrollment.%')
      assert.lengthOf(logs, rows.length - kept)
      for (const log of logs) {
        assert.equal(log.action, 'enrollment.cancelled')
        assert.equal(log.changes.byMovementId, draft.id)
      }
    })
  }

  test('refused once an enrolment has started; the operator then gives a last day', async ({
    assert,
  }) => {
    const s = await seed()
    const enrollment = await s.enrolled(s.classes.a, 5, 179)
    const draft = await s.prepare('leave', { reason: 'left' })
    // Three days later: the draft is three days old and the pupil started yesterday.
    await owner()
      .from('student_movements')
      .where('id', draft.id)
      .update({ effective_on: iso(day(-3)) })
    await owner()
      .from('enrollments')
      .where('id', enrollment)
      .update({ started_on: iso(day(-1)) })
    await assertRule(assert, s.apply(draft), 'already_started', null)
    const [untouched] = await stored(s.pupil.id)
    assert.include(untouched, { cancelled: false, reason: null })

    const update = (effectiveOn?: DateTime) =>
      s.asOperator(() =>
        updateMovement(draft.publicId, {
          effectiveOn,
          reason: 'left',
          submit: true,
          revision: draft.revision,
        })
      )
    await assertRule(assert, update(), 'date_required', 'effectiveOn')
    await s.apply(await update(day(0)))
    const [ended] = await stored(s.pupil.id)
    assert.include(ended, { until: iso(day(0)), reason: 'left', cancelled: false })
  })

  test('between two years with the old one open, leaving still ends the old enrolment', async ({
    assert,
  }) => {
    const s = await seed(HOLIDAY)
    await s.enrolled(s.classes.old, -361, -3, 'promoted')
    await s.enrolled(s.classes.a, 5, 369)
    const { status, allowedKinds } = await s.situation()
    // The class is read on the first day of the year to come.
    assert.equal(status, 'placed')
    assert.include(allowedKinds, 'leave')
    assert.notInclude(allowedKinds, 'enter')
    const leave = (on: number) => s.prepare('leave', { effectiveOn: day(on), reason: 'left' })
    await assertRule(assert, leave(0), 'not_on_roll', 'effectiveOn')
    await s.apply(await leave(-3))
    const [old, next] = await stored(s.pupil.id)
    assert.include(old, { until: iso(day(-3)), reason: 'left', cancelled: false })
    assert.isTrue(next.cancelled)
    const after = await s.situation()
    assert.equal(after.status, 'left')
    assert.equal(after.leftOn, iso(day(-3)))
  })

  test('between two years a pupil enters the year to come', async ({ assert }) => {
    const s = await seed(HOLIDAY)
    await s.enrolled(s.classes.old, -361, -3, 'left')
    const { status, allowedKinds } = await s.situation()
    assert.equal(status, 'left')
    assert.deepEqual(allowedKinds, ['enter', 'wrong_input', 'delete'])
    const enter = (on: number) =>
      s.prepare('enter', { class: s.classes.a.publicId, effectiveOn: day(on) })
    await assertRule(assert, enter(0), 'outside_school_year', 'effectiveOn')
    await s.apply(await enter(5))
    const after = await s.situation()
    assert.equal(after.status, 'placed')
    assert.isNull(after.leftOn)
    // Leaving is now a cancelled start again, since the old enrolment ended with a leaving.
    assert.include(after.allowedKinds, 'leave')
  })

  test('a graduate stays one: a parent’s request deletes no record, retention does', async ({
    assert,
  }) => {
    const s = await seed()
    await s.enrolled(s.classes.old, -400, -182, 'graduated')
    const graduate = await s.situation()
    assert.equal(graduate.status, 'left')
    assert.deepEqual(graduate.deleteReasons, [])
    assert.notInclude(graduate.allowedKinds, 'delete')
    const request = () => s.prepare('delete', { reason: 'parent_request' })
    await assertRule(assert, request(), 'delete_not_allowed', 'reason')

    await s.enrolled(s.classes.a, 5, 179)
    await s.apply(await s.prepare('leave', { reason: 'left' }))
    const after = await s.situation()
    assert.equal(after.status, 'left')
    assert.equal(after.leftOn, iso(day(0)))
    assert.deepEqual(after.deleteReasons, [])
    await assertRule(assert, request(), 'delete_not_allowed', 'reason')
  })

  test('a graduate who entered again, started and left stays one too', async ({ assert }) => {
    const s = await seed()
    const graduation = await s.enrolled(s.classes.old, -400, -182, 'graduated')
    await s.enrolled(s.classes.a, -100, 179)
    await s.apply(await s.prepare('leave', { effectiveOn: day(-1), reason: 'left' }))
    const after = await s.situation()
    assert.equal(after.status, 'left')
    assert.equal(after.leftOn, iso(day(-1)))
    assert.deepEqual(after.deleteReasons, [])
    assert.notInclude(after.allowedKinds, 'delete')
    const request = () => s.prepare('delete', { reason: 'parent_request' })
    await assertRule(assert, request(), 'delete_not_allowed', 'reason')

    // A graduation that was cancelled is none.
    await owner().from('enrollments').where('id', graduation).update({ cancelled_at: new Date() })
    const { deleteReasons } = await s.situation()
    assert.deepEqual(deleteReasons, ['parent_request'])
  })
})

test.group('Students | pupil status and filters', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the filters in SQL and the status of a row say the same', async ({ assert }) => {
    const s = await seed()
    const cancelled = { cancelled_at: new Date() }
    /** An applied draft as it stands, written past the services. */
    const applied = (id: number, kind: 'leave' | 'wrong_input', on: number | null = null) =>
      owner()
        .table('student_movements')
        .insert({
          public_id: randomUUID(),
          school_id: s.school.id,
          student_id: id,
          kind,
          status: 'applied',
          effective_on: on === null ? null : iso(day(on)),
          reason: kind === 'leave' ? 'left' : null,
          submitted_at: new Date(),
          applied_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
        })
    const cases: Record<string, (id: number) => Promise<unknown>> = {
      'placed today': (id) => s.enrolled(s.classes.a, -100, 179, null, {}, id),
      'placed last day': (id) => s.enrolled(s.classes.a, -100, 0, 'left', {}, id),
      'placed promoted ahead': (id) => s.enrolled(s.classes.a, -100, 179, 'promoted', {}, id),
      'left yesterday': (id) => s.enrolled(s.classes.a, -100, -1, 'left', {}, id),
      'left graduated': (id) => s.enrolled(s.classes.old, -400, -182, 'graduated', {}, id),
      'left with a cancelled one': async (id) => {
        await s.enrolled(s.classes.old, -400, -182, 'deceased', {}, id)
        await s.enrolled(s.classes.a, -100, 179, null, cancelled, id)
      },
      'unplaced never': async () => {},
      'unplaced promoted last year': (id) =>
        s.enrolled(s.classes.old, -400, -182, 'promoted', {}, id),
      'unplaced no reason': (id) => s.enrolled(s.classes.old, -400, -182, null, {}, id),
      'unplaced comes back': async (id) => {
        await s.enrolled(s.classes.a, -100, -10, 'left', {}, id)
        await s.enrolled(s.classes.b, 10, 179, null, {}, id)
      },
      'wrong_input all cancelled': (id) =>
        s.enrolled(s.classes.a, -100, 179, 'left', cancelled, id),
      'left before the first day': async (id) => {
        await s.enrolled(s.classes.a, 5, 179, null, cancelled, id)
        await applied(id, 'leave', -50)
      },
      'left before the first day, promoted before': async (id) => {
        await s.enrolled(s.classes.old, -400, -182, 'promoted', {}, id)
        await applied(id, 'leave', -50)
      },
      'left on the last day itself, no reason': async (id) => {
        await s.enrolled(s.classes.old, -400, -182, null, {}, id)
        await applied(id, 'leave', -182)
      },
      'left again before the first day': async (id) => {
        await s.enrolled(s.classes.old, -400, -182, 'graduated', {}, id)
        await applied(id, 'leave', -50)
      },
      'unplaced enrolled after the leaving': async (id) => {
        await applied(id, 'leave', -50)
        await s.enrolled(s.classes.a, -40, -10, null, {}, id)
      },
      'unplaced comes later after the leaving': async (id) => {
        await applied(id, 'leave', -50)
        await s.enrolled(s.classes.a, 5, 179, null, {}, id)
      },
      'placed after the leaving': async (id) => {
        await applied(id, 'leave', -50)
        await s.enrolled(s.classes.a, -40, 179, null, {}, id)
      },
      'wrong_input after the leaving': async (id) => {
        await s.enrolled(s.classes.a, -40, 179, null, cancelled, id)
        await applied(id, 'leave', -50)
        await applied(id, 'wrong_input')
      },
    }
    await owner().from('students').where('id', s.pupil.id).delete()
    for (const [name, arrange] of Object.entries(cases)) {
      const student = await asSchool(s.school, () => Student.create({ name, gender: 'l' }))
      await arrange(student.id)
    }

    await s.asOperator(async () => {
      const date = iso(day(0))
      const students = await Student.query()
      const statuses = await pupilStatuses(
        students.map((student) => student.id),
        date
      )
      for (const student of students) {
        assert.isTrue(
          student.name.startsWith(statuses.get(student.id)!),
          `${student.name}: ${statuses.get(student.id)}`
        )
      }
      for (const status of PUPIL_STATUSES) {
        const query = Student.query()
        wherePupilStatus(query, status, date)
        const filtered = await query
        assert.sameMembers(
          filtered.map((student) => student.name),
          students
            .filter((student) => statuses.get(student.id) === status)
            .map((student) => student.name)
        )
      }

      const over = async (cutoff: string) => {
        const query = Student.query()
        whereRetentionOver(query, cutoff)
        const kept = await query
        return kept.map((student) => student.name)
      }
      assert.deepEqual(await over(iso(day(-182))), [])
      assert.sameMembers(await over(iso(day(-181))), [
        'left graduated',
        'left with a cancelled one',
        'unplaced promoted last year',
        'unplaced no reason',
        'left on the last day itself, no reason',
      ])
      for (const days of [-182, -181, -50, -49, -10, -9, 0, 1]) {
        const cutoff = iso(day(days))
        const names: string[] = []
        for (const student of students) {
          const history = await pupilHistory(student.id)
          const reasons = deleteReasonsOf(history, { date, cutoff })
          if (reasons.includes('retention_over')) names.push(student.name)
        }
        assert.sameMembers(await over(cutoff), names, cutoff)
      }
      const kept = await over(iso(day(-50)))
      assert.notInclude(kept, 'left again before the first day')
      assert.include(await over(iso(day(-49))), 'left again before the first day')
    })
  })

  test('the retention period is the school’s own setting, five years by default', async ({
    assert,
  }) => {
    const s = await seed()
    assert.equal(await s.asOperator(() => retentionCutoff()), iso(today().minus({ years: 5 })))
    await setGlobalSetting('students.retention.left_years', 1)
    assert.equal(await s.asOperator(() => retentionCutoff()), iso(today().minus({ years: 1 })))

    await setGlobalSetting('students.retention.left_years', 5)
    await owner().table('setting_values').insert({
      key: 'students.retention.left_years',
      level: 'school',
      school_id: s.school.id,
      value: '2',
      created_at: new Date(),
      updated_at: new Date(),
    })
    settings.clearCache()
    const others = () => asSchool(s.other.school, () => retentionCutoff())
    assert.equal(await s.asOperator(() => retentionCutoff()), iso(today().minus({ years: 2 })))
    assert.equal(await others(), iso(today().minus({ years: 5 })))
  })
})

/** The tables that hold one of these texts anywhere in a row, as `table: text`. */
async function tablesHolding(needles: string[]) {
  const tables = await owner().rawQuery(
    `SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name`
  )
  const found: string[] = []
  for (const { table_name: table } of tables.rows) {
    const result = await owner().rawQuery(
      `SELECT DISTINCT needle FROM "${table}" AS r, unnest(?::text[]) AS needle
        WHERE strpos(lower(to_jsonb(r)::text), lower(needle)) > 0`,
      [needles]
    )
    for (const row of result.rows) found.push(`${table}: ${row.needle}`)
  }
  return found
}

async function photoExists(file: StoredFile) {
  const target = await diskFor(file.purpose)
  return target.disk.exists(target.prefix + file.key)
}

/** Everything that may hold data of a pupil who left: photo, custom value, logs, drafts, recent pages. */
async function fillRecord(s: Seed) {
  const file = await putFile(STUDENT_PHOTO_PURPOSE, 'foto uji', {
    extension: 'jpg',
    schoolId: s.school.id,
  })
  const times = { created_at: new Date(), updated_at: new Date() }
  const own = { school_id: s.school.id, student_id: s.pupil.id }
  await owner()
    .table('student_photos')
    .insert({ ...own, storage_key: file.key, uploaded_at: new Date() })
  const [field] = await owner()
    .table('student_custom_fields')
    .insert({
      public_id: randomUUID(),
      school_id: s.school.id,
      label: 'Hobi',
      kind: 'text',
      position: 1,
      ...times,
    })
    .returning('id')
  await owner()
    .table('student_custom_values')
    .insert({ ...own, field_id: field.id, value: `Hobi ${PUPIL.name}`, ...times })
  await owner()
    .table('student_data_logs')
    .insert({
      ...own,
      action: 'student.created',
      subject_type: 'student',
      subject_id: s.pupil.id,
      changes: JSON.stringify({ ...PUPIL, parentWhatsapp: '0812-****-5432' }),
    })

  await s.apply(
    await s.prepare('enter', { class: s.classes.a.publicId, effectiveOn: day(-50), note: NOTE })
  )
  const leave = await s.prepare('leave', { effectiveOn: day(-1), reason: 'left', note: NOTE })
  await s.apply(leave)
  // Ending through the service with a note of its own (P5-08) leaves one on the enrolment.
  await owner().from('enrollments').where('student_id', s.pupil.id).update({ end_note: NOTE })
  const href = [`/murid/${s.pupil.publicId}`, `/murid/draf/${leave.publicId}`]
  for (const path of href) {
    await owner()
      .table('recent_items')
      .insert({
        user_id: s.principal.user.id,
        school_id: s.school.id,
        href: path,
        title: 'Data murid',
        kind: 'record',
        opened_at: new Date(),
        ...times,
      })
  }
  const needles = [
    ...Object.values(PUPIL),
    '81298765432',
    '0812-****-5432',
    NOTE,
    s.pupil.publicId,
    leave.publicId,
    file.key,
  ]
  return { file, needles }
}

test.group('Students | permanent deletion', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('after a deletion no table holds data of the pupil, and the photo file is gone', async ({
    assert,
  }) => {
    const s = await seed()
    const { file, needles } = await fillRecord(s)
    const neighbour = await asSchool(s.school, () =>
      Student.create({ name: 'Tetangga Uji', gender: 'l' })
    )
    const draft = await s.prepare('delete', { reason: 'parent_request', note: NOTE })
    const found = await tablesHolding(needles)
    const holding = new Set(found.map((entry) => entry.split(':')[0]))
    // The scan sees what it must: every place that holds the pupil's data.
    assert.sameMembers(
      [...holding],
      [
        'enrollments',
        'recent_items',
        'student_custom_values',
        'student_data_logs',
        'student_movements',
        'student_photos',
        'students',
      ]
    )
    assert.isTrue(await photoExists(file))

    assert.deepEqual(await s.apply(draft), {
      kind: 'delete',
      changed: true,
      studentPublicId: null,
    })
    assert.deepEqual(await tablesHolding([...needles, draft.publicId]), [])
    assert.isFalse(await photoExists(file))
    for (const table of ['enrollments', 'student_movements', 'student_photos', 'recent_items']) {
      assert.lengthOf(await owner().from(table), 0, table)
    }
    const students = await owner().from('students')
    assert.deepEqual(
      students.map((row) => Number(row.id)),
      [neighbour.id]
    )

    const [log, ...rest] = await owner().from('student_data_logs')
    assert.lengthOf(rest, 0)
    assert.include(log, { action: 'student.deleted', student_id: null })
    assert.equal(Number(log.actor_user_id), s.principal.user.id)
    assert.equal(Number(log.school_id), s.school.id)
    // Who submitted the draft and when, since the draft is gone; nothing of the pupil.
    assert.deepEqual(log.changes, {
      reason: 'parent_request',
      submittedBy: s.operator.user.id,
      submittedAt: draft.submittedAt!.toISO(),
    })

    // The draft went with the pupil: a second press finds nothing.
    await assertNotFound(assert, s.apply(draft))
  })

  test('two deletions pressed at once: one deletes, the other finds nothing', async ({
    assert,
  }) => {
    const s = await seed()
    const draft = await s.prepare('delete', { reason: 'never_placed' })
    const results = await Promise.allSettled([s.apply(draft), s.apply(draft)])
    const refused = results.filter((result) => result.status === 'rejected')
    assert.lengthOf(refused, 1)
    assert.equal(refused[0].reason.code, 'E_ROW_NOT_FOUND')
    assert.lengthOf(await owner().from('student_data_logs').where('action', 'student.deleted'), 1)
  })

  test('a failure in the middle undoes everything and keeps the photo', async ({
    assert,
    cleanup,
  }) => {
    const s = await seed()
    const { file, needles } = await fillRecord(s)
    const draft = await s.prepare('delete', { reason: 'parent_request' })
    const before = await tablesHolding(needles)

    // The database refuses the pupil's row, after the log row and the recent pages.
    const drop = async () => {
      await owner().rawQuery('DROP TRIGGER IF EXISTS test_refuse_delete ON students')
      await owner().rawQuery('DROP FUNCTION IF EXISTS test_refuse_delete()')
    }
    cleanup(drop)
    await owner().rawQuery(`
      CREATE FUNCTION test_refuse_delete() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'refused by the test'; END $$
    `)
    await owner().rawQuery(`
      CREATE TRIGGER test_refuse_delete BEFORE DELETE ON students
        FOR EACH ROW EXECUTE FUNCTION test_refuse_delete()
    `)
    await assert.rejects(() => s.apply(draft), /refused by the test/)
    await drop()

    const assertUntouched = async () => {
      assert.deepEqual(await tablesHolding(needles), before)
      assert.lengthOf(await owner().from('recent_items'), 2)
      assert.lengthOf(await owner().from('student_data_logs').where('action', 'student.deleted'), 0)
      const row = await owner().from('student_movements').where('id', draft.id).firstOrFail()
      assert.equal(row.status, 'submitted')
    }
    await assertUntouched()
    assert.isTrue(await photoExists(file))

    // The file itself cannot be deleted: a folder stands in its place.
    const target = await diskFor(file.purpose)
    await target.disk.delete(target.prefix + file.key)
    await target.disk.put(`${target.prefix}${file.key}/isi.txt`, 'x')
    await assert.rejects(() => s.apply(draft))
    await assertUntouched()

    await target.disk.deleteAll(`${target.prefix}${file.key}`)
    const applied = await s.apply(draft)
    assert.isTrue(applied.changed)
    assert.deepEqual(await tablesHolding(needles), [])
  })

  /** How each reason comes to hold, and what makes it stop before the principal presses. */
  const REASONS: Record<
    DeleteReason,
    { holds: (s: Seed) => Promise<unknown>; ends: (s: Seed) => Promise<unknown> }
  > = {
    retention_over: {
      holds: async (s) => {
        // An ending without a leaving reason counts as well.
        await s.enrolled(s.classes.old, -545, -400)
        await setGlobalSetting('students.retention.left_years', 1)
      },
      ends: () => setGlobalSetting('students.retention.left_years', 5),
    },
    wrong_input: {
      holds: (s) => s.enrolled(s.classes.a, -100, 179, null, { cancelled_at: new Date() }),
      ends: (s) => s.enrolled(s.classes.a, -90, 179),
    },
    parent_request: {
      holds: (s) => s.enrolled(s.classes.a, -100, -1, 'transferred_out'),
      ends: (s) => s.enrolled(s.classes.b, 0, 179),
    },
    never_placed: {
      holds: async () => {},
      ends: (s) => s.enrolled(s.classes.a, 0, 179),
    },
  }

  for (const reason of Object.keys(REASONS) as DeleteReason[]) {
    test(`reason ${reason}: allowed while it holds, refused when it no longer does`, async ({
      assert,
    }) => {
      const s = await seed()
      await REASONS[reason].holds(s)
      const { deleteReasons, allowedKinds } = await s.situation()
      assert.deepEqual(deleteReasons, [reason])
      assert.include(allowedKinds, 'delete')
      for (const other of Object.keys(REASONS) as DeleteReason[]) {
        if (other === reason) continue
        await assertRule(
          assert,
          s.prepare('delete', { reason: other }),
          'delete_not_allowed',
          'reason'
        )
      }

      const draft = await s.prepare('delete', { reason })
      await REASONS[reason].ends(s)
      await assertRule(assert, s.apply(draft), 'delete_not_allowed', 'reason')
      assert.lengthOf(await owner().from('students').where('id', s.pupil.id), 1)
      assert.lengthOf(await owner().from('student_data_logs').where('action', 'student.deleted'), 0)
    })

    test(`reason ${reason}: the pupil is deleted`, async ({ assert }) => {
      const s = await seed()
      await REASONS[reason].holds(s)
      const applied = await s.apply(await s.prepare('delete', { reason }))
      assert.isTrue(applied.changed)
      assert.lengthOf(await owner().from('students'), 0)
      const log = await owner().from('student_data_logs').firstOrFail()
      assert.include(log.changes, { reason, submittedBy: s.operator.user.id })
    })
  }

  test('a pupil on the roll cannot be deleted', async ({ assert }) => {
    const s = await seed()
    await s.enrolled(s.classes.a, -100, 179)
    const { deleteReasons } = await s.situation()
    assert.deepEqual(deleteReasons, [])
    for (const reason of Object.keys(REASONS) as DeleteReason[]) {
      await assertRule(assert, s.prepare('delete', { reason }), 'delete_not_allowed', 'reason')
    }
  })
})

test.group('Students | log retention', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the daily job deletes log rows past the period in every school, never a deletion’s', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const write = (school: School, action: string, at: DateTime) =>
      owner().table('student_data_logs').insert({
        school_id: school.id,
        action,
        subject_type: 'student',
        subject_id: 1,
        changes: '{}',
        created_at: at.toJSDate(),
      })
    for (const { school } of [a, b]) {
      await write(school, 'student.updated', today().minus({ years: 2, days: 2 }))
      await write(school, 'student.deleted', today().minus({ years: 2, days: 2 }))
      await write(school, 'student.updated', today().minus({ years: 1, days: 2 }))
    }
    const job = defaultJobFor('student-data-logs-prune')!
    assert.deepEqual(await job.handle({} as never), { deleted: 2 })
    assert.deepEqual(await job.handle({} as never), { deleted: 0 })

    await setGlobalSetting('students.retention.log_years', 1)
    assert.deepEqual(await job.handle({} as never), { deleted: 2 })
    const left = await owner().from('student_data_logs')
    assert.deepEqual(
      left.map((row) => row.action),
      ['student.deleted', 'student.deleted']
    )
  })

  test('the job is scheduled daily and registered', ({ assert }) => {
    const task = scheduledTasks.find((entry) => entry.id === 'student-data-logs-prune')
    assert.exists(task)
    assert.equal(task!.queue, 'default')
    assert.exists(defaultJobFor(task!.jobName))
  })
})
