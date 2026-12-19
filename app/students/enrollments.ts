import { DateTime } from 'luxon'
import Enrollment, { type EndReason } from '#models/enrollment'
import Student from '#models/student'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../school_year/academic_years.js'
import SchoolClass from '../school_year/models/school_class.js'
import { logStudentData } from './data_log.js'
import { enrollmentDbError, StudentRuleError } from './errors.js'

/**
 * Dated enrolments (D-615, D-685; attendance design §3): the rules on
 * top of what the database enforces (no overlap per pupil while
 * uncancelled, dates in order and inside the class's school year).
 *
 * **Tenancy only.** These services check nothing but the tenant: row-level
 * security and the tenant transaction keep them inside the context's
 * school. They do not check rights, class scope or ownership. A route
 * must resolve the `public_id`s it receives to rows of its school and
 * check the right and the class scope (attendance design §11.1, D-614)
 * before it calls them with the internal ids.
 *
 * - **On the roll on date T** = an uncancelled enrolment covers T; the
 *   class and grade on T come from it.
 * - **Enrol:** `endedOn` defaults to the last day of the class's school
 *   year. Backdating is allowed (the recount of the dates it touches
 *   comes with RS-94).
 * - **Move class:** the old enrolment ends the day before the new one
 *   starts, in one transaction; the history in the old class stays. An
 *   enrolment that already ended with a reason is not moved.
 * - **End:** a reason and a date; a leaving reason never takes a date
 *   after today; `promoted` and `retained` end only on the year's last day.
 *   An enrolment that already ended with a reason is not ended again.
 * - **"Salah input":** cancels every enrolment of the pupil, which then
 *   counts as never enrolled (D-304, D-614); refused while one of them
 *   lies in a closed school year.
 *
 * Every write runs in the tenant transaction of the context's school
 * (SET LOCAL, D-429), or joins the open one, and writes a
 * `student_data_logs` row per changed enrolment in it. A class of a
 * closed school year is read-only (D-318). Dates are WIB dates (D-165).
 *
 * **Locks.** Every write first locks the pupil's `students` row
 * (`lockStudent`, FOR NO KEY UPDATE), then the enrolment rows it changes,
 * always in that order, so concurrent writes for one pupil (enrol, move,
 * end, "Salah input") run one after the other and each sees the others'
 * rows: the `later_enrollment` check cannot miss an enrolment written at
 * the same time. FOR NO KEY UPDATE, not FOR UPDATE: inserts that reference
 * the pupil (custom values, photos, data logs) take FOR KEY SHARE on the
 * row, which FOR UPDATE would block (and could deadlock with); the weaker
 * lock still conflicts with itself and with any UPDATE of the row. A
 * caller that joins with its own transaction must not lock the pupil's
 * enrolments before calling in.
 */

/** Reasons that take the pupil off the roll for good: never dated after today. */
export const LEAVING_REASONS = [
  'graduated',
  'transferred_out',
  'left',
  'deceased',
  'other',
] as const satisfies readonly EndReason[]

export interface Placement {
  enrollment: Enrollment
  classId: number
  grade: number
  schoolClass: SchoolClass
}

export interface EnrolInput {
  studentId: number
  classId: number
  startedOn: DateTime
  /** Default: the last day of the class's school year. */
  endedOn?: DateTime
  /** The D-304 draft whose *Tetapkan* writes this enrolment (part c). */
  movementId?: number | null
  /** Shared log group of a bulk action (an import). */
  groupId?: string | null
}

export interface MoveInput {
  studentId: number
  /** The new class. */
  classId: number
  /** First day in the new class; the old enrolment ends the day before. */
  startsOn: DateTime
  movementId?: number | null
  groupId?: string | null
}

export interface EndInput {
  studentId: number
  /** Last day on the roll in the class. */
  endedOn: DateTime
  reason: Exclude<EndReason, 'moved_class'>
  note?: string | null
  groupId?: string | null
}

const iso = (date: DateTime) => date.toISODate()!

/** The enrolment fields the log records. */
function snapshot(enrollment: Enrollment) {
  return {
    classId: enrollment.classId,
    startedOn: enrollment.startedOn ? iso(enrollment.startedOn) : null,
    endedOn: enrollment.endedOn ? iso(enrollment.endedOn) : null,
    endReason: enrollment.endReason,
    endNote: enrollment.endNote,
    cancelledAt: enrollment.cancelledAt?.toISO() ?? null,
    movementId: enrollment.movementId,
  }
}

/** `{ field: { from, to } }` for the fields that changed. */
function diff(before: Record<string, unknown>, after: Record<string, unknown>) {
  const changes: Record<string, { from: unknown; to: unknown }> = {}
  for (const key of Object.keys(after)) {
    if (before[key] !== after[key]) changes[key] = { from: before[key], to: after[key] }
  }
  return changes
}

function log(
  action: 'created' | 'ended' | 'cancelled',
  enrollment: Enrollment,
  changes: Record<string, unknown>,
  groupId?: string | null
) {
  return logStudentData({
    action: `enrollment.${action}`,
    subjectType: 'enrollment',
    subjectId: enrollment.id,
    studentId: enrollment.studentId,
    changes,
    groupId,
  })
}

/** Runs a write and turns the mapped database errors into rule errors. */
async function mapped<T>(write: () => Promise<T>): Promise<T> {
  try {
    return await write()
  } catch (error) {
    throw enrollmentDbError(error)
  }
}

/** The class with its year, refusing a closed year (D-318). */
async function openClass(classId: number) {
  const schoolClass = await SchoolClass.query()
    .where('id', classId)
    .preload('academicYear')
    .firstOrFail()
  if (schoolClass.academicYear.isClosed) throw new StudentRuleError('closed_year', 'classId')
  return schoolClass
}

/**
 * Locks the pupil's row for the rest of the transaction (FOR NO KEY
 * UPDATE), scoped to the context's school like every `Student` query. The
 * first lock of every enrolment write; see "Locks" above. Lucid has no
 * `forNoKeyUpdate`, so the lock is set on the underlying knex builder of
 * the same scoped query.
 */
async function lockStudent(studentId: number): Promise<Student> {
  const query = Student.query().where('id', studentId)
  query.knexQuery.forNoKeyUpdate()
  return query.firstOrFail()
}

function coveringQuery(studentId: number, date: DateTime) {
  return Enrollment.query()
    .where('student_id', studentId)
    .whereNull('cancelled_at')
    .where('started_on', '<=', iso(date))
    .where('ended_on', '>=', iso(date))
}

/** The pupil's uncancelled enrolment that covers `date`, with its class, or null. */
export function enrollmentOn(studentId: number, date: DateTime): Promise<Enrollment | null> {
  return tenantTransaction(() => coveringQuery(studentId, date).preload('schoolClass').first())
}

/** Whether the pupil is on the roll on `date`. */
export async function isOnRoll(studentId: number, date: DateTime): Promise<boolean> {
  return (await enrollmentOn(studentId, date)) !== null
}

/** The pupil's class and grade on `date`, or null when not on the roll. */
export async function placementOn(studentId: number, date: DateTime): Promise<Placement | null> {
  const enrollment = await enrollmentOn(studentId, date)
  if (!enrollment) return null
  return {
    enrollment,
    classId: enrollment.classId,
    grade: enrollment.schoolClass.grade,
    schoolClass: enrollment.schoolClass,
  }
}

/** The class's roll on `date`: its uncancelled enrolments covering it, by pupil name. */
export function classRollOn(classId: number, date: DateTime): Promise<Enrollment[]> {
  return tenantTransaction(async () => {
    const rows = await Enrollment.query()
      .where('class_id', classId)
      .whereNull('cancelled_at')
      .where('started_on', '<=', iso(date))
      .where('ended_on', '>=', iso(date))
      .preload('student')
    return rows.sort((a, b) => a.student.name.localeCompare(b.student.name, 'id'))
  })
}

/** The pupil's enrolments, oldest first; cancelled ones only when asked. */
export function enrollmentsOf(
  studentId: number,
  options: { withCancelled?: boolean } = {}
): Promise<Enrollment[]> {
  return tenantTransaction(() => {
    const query = Enrollment.query().where('student_id', studentId)
    if (!options.withCancelled) query.whereNull('cancelled_at')
    return query.orderBy('started_on', 'asc').orderBy('id', 'asc').preload('schoolClass')
  })
}

/**
 * Enrols the pupil in a class from `startedOn` (backdating allowed) to
 * `endedOn`, by default the last day of the class's school year.
 */
export function enrol(input: EnrolInput): Promise<Enrollment> {
  return tenantTransaction(async () => {
    const student = await lockStudent(input.studentId)
    const schoolClass = await openClass(input.classId)
    const enrollment = await mapped(() =>
      Enrollment.create({
        studentId: student.id,
        classId: schoolClass.id,
        startedOn: input.startedOn,
        endedOn: input.endedOn ?? schoolClass.academicYear.endsOn,
        movementId: input.movementId ?? null,
        endReason: null,
        endNote: null,
        cancelledAt: null,
        cancelledBy: null,
      })
    )
    await log('created', enrollment, snapshot(enrollment), input.groupId)
    return enrollment
  })
}

/**
 * Moves the pupil to another class from `startsOn`: the enrolment that
 * covers `startsOn` ends the day before with `moved_class`, and a new
 * one starts in the new class, ending with its school year. One
 * transaction, so either both happen or neither. Refused with
 * `already_ended` when that enrolment already ended with a reason.
 */
export function moveClass(input: MoveInput): Promise<{ ended: Enrollment; started: Enrollment }> {
  return tenantTransaction(async () => {
    await lockStudent(input.studentId)
    const current = await coveringQuery(input.studentId, input.startsOn)
      .forUpdate()
      .preload('schoolClass', (query) => query.preload('academicYear'))
      .first()
    if (!current) throw new StudentRuleError('not_on_roll', 'startsOn')
    // An enrolment that already ended with a reason (the pupil left, or the
    // year's promotion was recorded) is not moved: the move would put the
    // pupil back on the roll after the end date.
    if (current.endReason !== null) throw new StudentRuleError('already_ended', 'startsOn')
    if (current.classId === input.classId) throw new StudentRuleError('same_class', 'classId')
    if (current.schoolClass.academicYear.isClosed) {
      throw new StudentRuleError('closed_year', 'startsOn')
    }
    if (iso(current.startedOn) >= iso(input.startsOn)) {
      throw new StudentRuleError('move_on_first_day', 'startsOn')
    }

    const before = snapshot(current)
    current.merge({
      endedOn: input.startsOn.minus({ days: 1 }),
      endReason: 'moved_class',
      endNote: null,
    })
    await mapped(() => current.save())
    await log('ended', current, diff(before, snapshot(current)), input.groupId)

    const started = await enrol({
      studentId: input.studentId,
      classId: input.classId,
      startedOn: input.startsOn,
      movementId: input.movementId,
      groupId: input.groupId,
    })
    return { ended: current, started }
  })
}

/**
 * Ends the enrolment that covers `endedOn` on that day, with a reason
 * and an optional note. Refused with `already_ended` when that enrolment
 * already ended with a reason: a wrong end is corrected through "Salah
 * input" or the D-304 draft (part c), not by ending again. A leaving
 * reason (`LEAVING_REASONS`) never takes a date after today and is
 * refused while a later enrolment of the pupil stands. `promoted` and
 * `retained` mark how a year ended: they end only on the last day of the
 * class's school year (`not_year_end` otherwise) and may be recorded
 * ahead of time.
 */
export function endEnrollment(input: EndInput): Promise<Enrollment> {
  return tenantTransaction(async () => {
    if ((input.reason as EndReason) === 'moved_class') {
      throw new StudentRuleError('use_move_class', 'reason')
    }
    const leaving = (LEAVING_REASONS as readonly string[]).includes(input.reason)
    if (leaving && iso(input.endedOn) > iso(today())) {
      throw new StudentRuleError('leaving_in_future', 'endedOn')
    }

    await lockStudent(input.studentId)
    const current = await coveringQuery(input.studentId, input.endedOn)
      .forUpdate()
      .preload('schoolClass', (query) => query.preload('academicYear'))
      .first()
    if (!current) throw new StudentRuleError('not_on_roll', 'endedOn')
    if (current.endReason !== null) throw new StudentRuleError('already_ended', 'endedOn')
    if (current.schoolClass.academicYear.isClosed) {
      throw new StudentRuleError('closed_year', 'endedOn')
    }
    if (!leaving && iso(input.endedOn) !== iso(current.schoolClass.academicYear.endsOn)) {
      throw new StudentRuleError('not_year_end', 'endedOn')
    }
    if (leaving) {
      const later = await Enrollment.query()
        .where('student_id', input.studentId)
        .whereNull('cancelled_at')
        .where('started_on', '>', iso(input.endedOn))
        .first()
      if (later) throw new StudentRuleError('later_enrollment', 'endedOn')
    }

    const note = input.note?.trim() || null
    const before = snapshot(current)
    current.merge({ endedOn: input.endedOn, endReason: input.reason, endNote: note })
    await mapped(() => current.save())
    await log('ended', current, diff(before, snapshot(current)), input.groupId)
    return current
  })
}

/**
 * "Salah input" (D-304, D-614): cancels every uncancelled enrolment of
 * the pupil, as the context's user, so the pupil drops out of every
 * roll and recap. The record itself stays (deleting it is a separate
 * action). Refused with `closed_year` while any of those enrolments lies
 * in a closed school year (D-318): a closed year's rolls and recaps stay
 * as they were, so nothing is cancelled.
 */
export function cancelAllEnrollments(
  studentId: number,
  options: { groupId?: string | null } = {}
): Promise<Enrollment[]> {
  return tenantTransaction(async () => {
    const student = await lockStudent(studentId)
    const rows = await Enrollment.query()
      .where('student_id', student.id)
      .whereNull('cancelled_at')
      .orderBy('started_on', 'asc')
      .forUpdate()
      .preload('schoolClass', (query) => query.preload('academicYear'))
    if (rows.length === 0) throw new StudentRuleError('nothing_to_cancel')
    if (rows.some((row) => row.schoolClass.academicYear.isClosed)) {
      throw new StudentRuleError('closed_year')
    }

    const cancelledAt = DateTime.now()
    const cancelledBy = SchoolContext.current()?.userId ?? null
    for (const enrollment of rows) {
      const before = snapshot(enrollment)
      enrollment.merge({ cancelledAt, cancelledBy })
      await enrollment.save()
      await log('cancelled', enrollment, diff(before, snapshot(enrollment)), options.groupId)
    }
    return rows
  })
}
