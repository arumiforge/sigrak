import { DateTime } from 'luxon'
import Enrollment, { type EndReason } from '#models/enrollment'
import Student from '#models/student'
import type { LeaveReason } from '#models/student_movement'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../school_year/academic_years.js'
import SchoolClass from '../school_year/models/school_class.js'
import { attendance } from './attendance_hook.js'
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
 * - **Leave school** (`leaveSchool`, the D-304 draft): as ending with a
 *   leaving reason, but it also replaces an ending recorded ahead of time
 *   and cancels the enrolments that have not started yet (D-697). A pupil
 *   on no roll whose first day is still ahead ends nothing: only those
 *   enrolments are cancelled (`leaveBeforeFirstDay`).
 * - **"Salah input":** cancels every enrolment of the pupil, which then
 *   counts as never enrolled (D-304, D-614); refused while one of them
 *   lies in a closed school year.
 *
 * Every write runs in the tenant transaction of the context's school
 * (SET LOCAL, D-429), or joins the open one, and writes a
 * `student_data_logs` row per changed enrolment in it. It also tells the
 * attendance hook which dates changed (`attendance_hook.ts`, D-697). A
 * class of a closed school year is read-only (D-318). Dates are WIB dates (D-165).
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

export interface LeaveInput {
  studentId: number
  /** Last day on the roll; today or earlier. */
  endedOn: DateTime
  reason: LeaveReason
  /** The draft that makes the pupil leave; named in the log, never on the enrolment. */
  movementId?: number | null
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
  origin: { groupId?: string | null; movementId?: number | null } = {}
) {
  return logStudentData({
    action: `enrollment.${action}`,
    subjectType: 'enrollment',
    subjectId: enrollment.id,
    studentId: enrollment.studentId,
    // `movement_id` names the draft that wrote an enrolment; the draft that
    // ended or cancelled one is named here only (D-697).
    changes:
      action === 'created' || !origin.movementId
        ? changes
        : { ...changes, byMovementId: origin.movementId },
    groupId: origin.groupId,
  })
}

/** Tells attendance which dates of the pupil's roll a write touched. */
function rollChanged(studentId: number, from: DateTime, to: DateTime) {
  if (iso(from) > iso(to)) return Promise.resolve()
  return attendance.rollChanged({ studentId, from: iso(from), to: iso(to) })
}

/** After an enrolment got another last day: the dates between the old and the new one. */
function endChanged(enrollment: Enrollment, oldEnd: DateTime) {
  const [first, last] =
    iso(enrollment.endedOn) < iso(oldEnd)
      ? [enrollment.endedOn, oldEnd]
      : [oldEnd, enrollment.endedOn]
  return rollChanged(enrollment.studentId, first.plus({ days: 1 }), last)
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
export async function lockStudent(studentId: number): Promise<Student> {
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
    await log('created', enrollment, snapshot(enrollment), input)
    await rollChanged(student.id, enrollment.startedOn, enrollment.endedOn)
    return enrollment
  })
}

/**
 * Throws when the enrolment that covers `startsOn` (with its class and
 * year loaded; null when there is none) cannot be moved to `classId`
 * from that day. Shared with the check of a draft (`movements.ts`).
 */
export function assertMovable(
  current: Enrollment | null,
  classId: number,
  startsOn: DateTime
): asserts current is Enrollment {
  if (!current) throw new StudentRuleError('not_on_roll', 'startsOn')
  // An enrolment that already ended with a reason (the pupil left, or the
  // year's promotion was recorded) is not moved: the move would put the
  // pupil back on the roll after the end date.
  if (current.endReason !== null) throw new StudentRuleError('already_ended', 'startsOn')
  if (current.classId === classId) throw new StudentRuleError('same_class', 'classId')
  if (current.schoolClass.academicYear.isClosed) {
    throw new StudentRuleError('closed_year', 'startsOn')
  }
  if (iso(current.startedOn) >= iso(startsOn)) {
    throw new StudentRuleError('move_on_first_day', 'startsOn')
  }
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
    assertMovable(current, input.classId, input.startsOn)

    const before = snapshot(current)
    const oldEnd = current.endedOn
    current.merge({
      endedOn: input.startsOn.minus({ days: 1 }),
      endReason: 'moved_class',
      endNote: null,
    })
    await mapped(() => current.save())
    await log('ended', current, diff(before, snapshot(current)), input)
    await endChanged(current, oldEnd)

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

    return writeEnd(current, input)
  })
}

async function writeEnd(current: Enrollment, input: EndInput | LeaveInput) {
  const before = snapshot(current)
  const oldEnd = current.endedOn
  current.merge({
    endedOn: input.endedOn,
    endReason: input.reason,
    // The note of a draft stays on the draft (D-697).
    endNote: ('note' in input && input.note?.trim()) || null,
  })
  await mapped(() => current.save())
  await log('ended', current, diff(before, snapshot(current)), {
    groupId: input.groupId,
    movementId: 'movementId' in input ? input.movementId : null,
  })
  await endChanged(current, oldEnd)
  return current
}

/** Cancels one locked enrolment as the context's user. */
async function writeCancel(
  enrollment: Enrollment,
  cancelledAt: DateTime,
  origin: { groupId?: string | null; movementId?: number | null }
) {
  const before = snapshot(enrollment)
  enrollment.merge({ cancelledAt, cancelledBy: SchoolContext.current()?.userId ?? null })
  await enrollment.save()
  await log('cancelled', enrollment, diff(before, snapshot(enrollment)), origin)
  await rollChanged(enrollment.studentId, enrollment.startedOn, enrollment.endedOn)
}

/**
 * Whether an enrolment ended because the pupil left. Every leaving
 * reason counts, except `graduated` while its last day is not over: that
 * ending is recorded ahead of time and may still be replaced (D-697).
 */
function hasLeft(enrollment: Enrollment, now = today()): boolean {
  const { endReason, endedOn } = enrollment
  if (!endReason || !(LEAVING_REASONS as readonly string[]).includes(endReason)) return false
  return endReason !== 'graduated' || iso(endedOn) < iso(now)
}

const inClosedYear = (row: Enrollment) => row.schoolClass.academicYear.isClosed

const coversDay = (row: Enrollment, day: string) =>
  iso(row.startedOn) <= day && iso(row.endedOn) >= day

/**
 * How a pupil with these uncancelled enrolments (oldest first, with
 * class and year) can leave now (D-697), or null:
 *
 * - `last_day`: the last enrolment that started ends on a day to choose;
 * - `before_first_day`: there is none to end (the pupil left or graduated
 *   before, that year is closed, or nothing started yet), the pupil is on
 *   no roll today, and enrolments that have not started are cancelled.
 */
export function leavingWay(
  rows: Enrollment[],
  now = today()
): 'last_day' | 'before_first_day' | null {
  const day = iso(now)
  const started = rows.findLast((row) => iso(row.startedOn) <= day)
  if (started && !hasLeft(started, now) && !inClosedYear(started)) return 'last_day'
  if (started && coversDay(started, day)) return null
  const planned = rows.filter((row) => iso(row.startedOn) > day)
  return planned.length > 0 && !planned.some(inClosedYear) ? 'before_first_day' : null
}

/**
 * Whether a stored leaving draft dated `effectiveOn` ends nothing: the
 * pupil was on no roll that day, so it was made before the first day.
 */
export function isBeforeFirstDay(rows: Enrollment[], effectiveOn: DateTime): boolean {
  return !rows.some((row) => coversDay(row, iso(effectiveOn)))
}

/**
 * The enrolments a leaving before the first day cancels: those after
 * `since`, the day the draft was submitted. Throws `already_started`
 * when one of them has started since. Shared with the check of a draft.
 */
export function planBeforeFirstDay(rows: Enrollment[], since: DateTime, now = today()) {
  const planned = rows.filter((row) => iso(row.startedOn) > iso(since))
  if (planned.length === 0) throw new StudentRuleError('not_on_roll', 'endedOn')
  if (planned.some((row) => iso(row.startedOn) <= iso(now))) {
    throw new StudentRuleError('already_started')
  }
  if (planned.some(inClosedYear)) throw new StudentRuleError('closed_year')
  return planned
}

/**
 * What leaving on `endedOn` would change among the pupil's uncancelled
 * enrolments (`rows`, with class and year): the one that ends and the
 * ones not started yet that get cancelled. Throws when leaving on that
 * day is not possible; whether the day has come is not checked here, so
 * a draft may name a later one. Shared with the check of a draft.
 */
export function planLeaving(rows: Enrollment[], endedOn: DateTime, now = today()) {
  const day = iso(endedOn)
  const current = rows.find((row) => coversDay(row, day))
  if (!current) throw new StudentRuleError('not_on_roll', 'endedOn')
  if (hasLeft(current, now)) throw new StudentRuleError('already_left')
  const later = rows.filter((row) => iso(row.startedOn) > day)
  if (later.some((row) => iso(row.startedOn) <= iso(now))) {
    throw new StudentRuleError('later_enrollment', 'endedOn')
  }
  if ([current, ...later].some(inClosedYear)) {
    throw new StudentRuleError('closed_year', 'endedOn')
  }
  return { current, later }
}

/**
 * The pupil leaves the school with `endedOn` as the last day (D-697):
 * the enrolment covering it ends there, also when an ending was recorded
 * ahead of time (`promoted`, `retained`, `graduated`, `moved_class`),
 * and enrolments that have not started yet are cancelled. Refused with
 * `already_left` when the pupil left before, `later_enrollment` when an
 * enrolment started between that day and today, and `leaving_in_future`
 * before the day has come.
 */
export function leaveSchool(
  input: LeaveInput
): Promise<{ ended: Enrollment; cancelled: Enrollment[] }> {
  return tenantTransaction(async () => {
    if (iso(input.endedOn) > iso(today())) {
      throw new StudentRuleError('leaving_in_future', 'endedOn')
    }
    await lockStudent(input.studentId)
    const rows = await standingEnrollments(input.studentId).forUpdate()
    const { current, later } = planLeaving(rows, input.endedOn)

    const cancelledAt = DateTime.now()
    for (const enrollment of later) await writeCancel(enrollment, cancelledAt, input)
    return { ended: await writeEnd(current, input), cancelled: later }
  })
}

/**
 * The pupil leaves before the first day (D-697): the enrolments after
 * `since` that have not started are cancelled, and the older ones stay as
 * they are, also in a closed year. See `planBeforeFirstDay`.
 */
export function leaveBeforeFirstDay(input: {
  studentId: number
  /** The day the draft was submitted, its `effective_on`. */
  since: DateTime
  movementId?: number | null
}): Promise<Enrollment[]> {
  return tenantTransaction(async () => {
    await lockStudent(input.studentId)
    const rows = await standingEnrollments(input.studentId).forUpdate()
    const planned = planBeforeFirstDay(rows, input.since)
    const cancelledAt = DateTime.now()
    for (const enrollment of planned) await writeCancel(enrollment, cancelledAt, input)
    return planned
  })
}

/** The pupil's uncancelled enrolments with class and year, oldest first. */
export function standingEnrollments(studentId: number) {
  return Enrollment.query()
    .where('student_id', studentId)
    .whereNull('cancelled_at')
    .orderBy('started_on', 'asc')
    .preload('schoolClass', (query) => query.preload('academicYear'))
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
  options: { groupId?: string | null; movementId?: number | null } = {}
): Promise<Enrollment[]> {
  return tenantTransaction(async () => {
    const student = await lockStudent(studentId)
    const rows = await standingEnrollments(student.id).forUpdate()
    if (rows.length === 0) throw new StudentRuleError('nothing_to_cancel')
    if (rows.some(inClosedYear)) {
      throw new StudentRuleError('closed_year')
    }

    const cancelledAt = DateTime.now()
    for (const enrollment of rows) await writeCancel(enrollment, cancelledAt, options)
    return rows
  })
}
