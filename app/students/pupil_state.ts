import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { DateTime } from 'luxon'
import { settings } from '#configuration/settings'
import Enrollment from '#models/enrollment'
import type Student from '#models/student'
import StudentMovement, {
  type DeleteReason,
  type MovementKind,
  type MovementStatus,
} from '#models/student_movement'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../school_year/academic_years.js'
import { LEAVING_REASONS, leavingWay, standingEnrollments } from './enrollments.js'
import { rollDate, runningYear } from './roll.js'

/**
 * Where a pupil stands, computed from the enrolments and never stored
 * (D-697), and what may be drafted for the pupil now (D-695, D-696).
 * Lists, the pupil page and the drafts all ask here, so the rules live
 * in one place. The SQL filters and the functions on loaded rows say the
 * same; tests hold them together.
 *
 * `date` is the roll date (`rollDate`): today, or the first day of a
 * school year that has not started. A pupil whose last day is today is
 * still `placed` until tomorrow.
 *
 * Reads tenancy only: the caller checks the right and the class scope.
 */

/**
 * - `placed`: an uncancelled enrolment covers the date.
 * - `left`: no uncancelled enrolment on or after the date, and either the
 *   latest one ended with a leaving reason, or the newest applied draft is
 *   a leaving dated on or after that last day (a pupil who left before the
 *   first day; possibly no enrolment remains).
 * - `wrong_input`: not `left`, there are enrolments, and every one is cancelled.
 * - `unplaced`: everyone else.
 */
export const PUPIL_STATUSES = ['placed', 'unplaced', 'left', 'wrong_input'] as const
export type PupilStatus = (typeof PUPIL_STATUSES)[number]

export type StudentQuery = ModelQueryBuilderContract<typeof Student, Student>

/** The enrolment fields the status needs. */
type Span = Pick<Enrollment, 'startedOn' | 'endedOn' | 'endReason'>

/** What the status, the retention and the drafts are computed from. */
export interface PupilHistory<Row extends Span = Span> {
  /** The uncancelled enrolments, oldest first. */
  rows: Row[]
  /** How many enrolments were cancelled. */
  cancelled: number
  /** `effective_on` (`YYYY-MM-DD`) of the newest applied draft when that is a leaving, else null. */
  leaving: string | null
}

const iso = (date: DateTime) => date.toISODate()!

const covers = (row: Span, date: string) => iso(row.startedOn) <= date && iso(row.endedOn) >= date

/** The retention period never reaches past what PostgreSQL's dates can hold. */
const MAX_YEARS = 1000

/* ----------------------------------------------------------------------
 * Status
 * -------------------------------------------------------------------- */

/** The leaving draft that still counts: none of the pupil's enrolments ends after it. */
function standingLeaving({ rows, leaving }: PupilHistory): string | null {
  const latest = rows.at(-1)
  return leaving && (!latest || leaving >= iso(latest.endedOn)) ? leaving : null
}

/**
 * The day the retention counts from, and for a pupil who left the day of
 * leaving: the last day of the latest uncancelled enrolment, or the day of
 * a leaving draft after it. Null when the pupil has neither.
 */
function lastDayOf(history: PupilHistory): string | null {
  const latest = history.rows.at(-1)
  return standingLeaving(history) ?? (latest ? iso(latest.endedOn) : null)
}

export function statusOf(history: PupilHistory, date: string): PupilStatus {
  const { rows, cancelled } = history
  if (rows.some((row) => covers(row, date))) return 'placed'
  const latest = rows.at(-1)
  if (latest && iso(latest.endedOn) >= date) return 'unplaced'
  if (standingLeaving(history)) return 'left'
  if (!latest) return cancelled > 0 ? 'wrong_input' : 'unplaced'
  const leaving = (LEAVING_REASONS as readonly (string | null)[]).includes(latest.endReason)
  return leaving ? 'left' : 'unplaced'
}

const leavingDay = (movement: StudentMovement | null) =>
  movement?.kind === 'leave' ? iso(movement.effectiveOn!) : null

/** The status of each of these pupils on `date`, by pupil id (two queries, for a list page). */
export function pupilStatuses(
  studentIds: number[],
  date: string
): Promise<Map<number, PupilStatus>> {
  return tenantTransaction(async () => {
    const histories = new Map<number, PupilHistory>(
      studentIds.map((id) => [id, { rows: [], cancelled: 0, leaving: null }])
    )
    if (studentIds.length > 0) {
      const rows = await Enrollment.query()
        .select('id', 'student_id', 'started_on', 'ended_on', 'end_reason', 'cancelled_at')
        .whereIn('student_id', studentIds)
        .orderBy('started_on', 'asc')
      for (const row of rows) {
        const history = histories.get(row.studentId)!
        if (row.cancelledAt) history.cancelled += 1
        else history.rows.push(row)
      }
      // One draft per pupil is open at a time, so the highest id was applied last.
      const newest = await StudentMovement.query()
        .distinctOn('student_id')
        .select('student_id', 'kind', 'effective_on')
        .whereIn('student_id', studentIds)
        .where('status', 'applied')
        .orderBy([
          { column: 'student_id', order: 'asc' },
          { column: 'id', order: 'desc' },
        ])
      for (const movement of newest) {
        histories.get(movement.studentId)!.leaving = leavingDay(movement)
      }
    }
    return new Map([...histories].map(([id, history]) => [id, statusOf(history, date)]))
  })
}

/** Pupils with (or without) an uncancelled enrolment covering `date`, in `classIds` when given. */
export function whereOnRoll(query: StudentQuery, date: string, classIds?: number[], on = true) {
  query[on ? 'whereExists' : 'whereNotExists']((roll) => {
    roll
      .from('enrollments')
      .whereColumn('enrollments.student_id', 'students.id')
      .whereColumn('enrollments.school_id', 'students.school_id')
      .whereNull('enrollments.cancelled_at')
      .where('enrollments.started_on', '<=', date)
      .where('enrollments.ended_on', '>=', date)
    if (classIds) roll.whereIn('enrollments.class_id', classIds)
  })
}

/** From the pupil's uncancelled enrolments; the enrolments never overlap, so the last to end is the latest. */
const STANDING = `FROM enrollments e
  WHERE e.student_id = students.id AND e.school_id = students.school_id
    AND e.cancelled_at IS NULL`

const LAST_DAY = `(SELECT max(e.ended_on) ${STANDING})`

/** `leaving` of `PupilHistory`. */
const LEAVING_DAY = `(SELECT CASE WHEN m.kind = 'leave' THEN m.effective_on END
  FROM student_movements m
  WHERE m.student_id = students.id AND m.school_id = students.school_id
    AND m.status = 'applied'
  ORDER BY m.id DESC LIMIT 1)`

/** `standingLeaving`; never NULL. */
const LEAVING_STANDS = `COALESCE(${LEAVING_DAY} >= COALESCE(${LAST_DAY}, '-infinity'::date), false)`

/** Never NULL, so `NOT` works on it. */
const LEFT = `(COALESCE(${LAST_DAY} < ?::date, true) AND (
  COALESCE((SELECT e.end_reason IN (${LEAVING_REASONS.map(() => '?').join(', ')})
    ${STANDING} ORDER BY e.ended_on DESC LIMIT 1), false)
  OR ${LEAVING_STANDS}))`

/** Without an enrolment that stands, a leaving draft always means the pupil left. */
const WRONG_INPUT = `(NOT EXISTS (SELECT 1 ${STANDING}) AND ${LEAVING_DAY} IS NULL AND EXISTS (
  SELECT 1 FROM enrollments e
   WHERE e.student_id = students.id AND e.school_id = students.school_id))`

/**
 * Narrows a `students` query to the pupils whose applied leaving draft
 * still counts, whatever their enrolments say: also those who left before
 * the first day. The import asks this (D-687).
 */
export function whereLeavingStands(query: StudentQuery) {
  query.whereRaw(LEAVING_STANDS)
}

/**
 * Narrows a `students` query to the pupils who left and come back after
 * `date`: the next enrolment to start was written by an entering draft, or
 * the one before it ended with a leaving reason. Nobody places them
 * earlier than the principal approved (D-695).
 */
export function whereEntersLater(query: StudentQuery, date: string) {
  query.whereRaw(
    `EXISTS (
      SELECT 1 FROM (SELECT e.movement_id ${STANDING} AND e.started_on > ?::date
        ORDER BY e.started_on LIMIT 1) next
      WHERE EXISTS (SELECT 1 FROM student_movements m
          WHERE m.id = next.movement_id AND m.school_id = students.school_id AND m.kind = 'enter')
        OR (SELECT e.end_reason ${STANDING} AND e.started_on <= ?::date
          ORDER BY e.started_on DESC LIMIT 1) IN (${LEAVING_REASONS.map(() => '?').join(', ')}))`,
    [date, date, ...LEAVING_REASONS]
  )
}

/** Narrows a `students` query to the pupils with this status on `date`. */
export function wherePupilStatus(query: StudentQuery, status: PupilStatus, date: string) {
  const left = [date, ...LEAVING_REASONS]
  if (status === 'placed') whereOnRoll(query, date)
  else if (status === 'left') query.whereRaw(LEFT, left)
  else if (status === 'wrong_input') query.whereRaw(WRONG_INPUT)
  else {
    whereOnRoll(query, date, undefined, false)
    query.whereRaw(`NOT ${LEFT}`, left).whereRaw(`NOT ${WRONG_INPUT}`)
  }
}

/* ----------------------------------------------------------------------
 * Retention and deleting (D-696)
 * -------------------------------------------------------------------- */

/**
 * A pupil whose last day is before this day (`YYYY-MM-DD`) was kept long
 * enough: today minus the school's `students.retention.left_years`.
 */
export async function retentionCutoff(now = today()): Promise<string> {
  const schoolId = SchoolContext.current()?.schoolId
  if (schoolId === null || schoolId === undefined) throw new MissingSchoolContextException()
  const years = await settings.get<number>('students.retention.left_years', { schoolId })
  return iso(now.minus({ years: Math.min(years, MAX_YEARS) }))
}

/**
 * Narrows a `students` query to the pupils whose retention is over
 * ("Boleh dihapus"): the last day of the latest uncancelled enrolment,
 * whatever ended it, or the day of a later leaving draft lies before
 * `cutoff`. GREATEST skips a NULL, so a pupil with neither stays out.
 */
export function whereRetentionOver(query: StudentQuery, cutoff: string) {
  query.whereRaw(`GREATEST(${LAST_DAY}, ${LEAVING_DAY}) < ?::date`, [cutoff])
}

/** The reasons to delete the pupil's record that hold now. */
export function deleteReasonsOf(
  history: PupilHistory,
  when: { date: string; cutoff: string }
): DeleteReason[] {
  const status = statusOf(history, when.date)
  const graduated = history.rows.some((row) => row.endReason === 'graduated')
  const lastDay = lastDayOf(history)
  const reasons: DeleteReason[] = []
  if (lastDay && lastDay < when.cutoff) reasons.push('retention_over')
  if (status === 'wrong_input') reasons.push('wrong_input')
  // A graduate's record waits for the retention period (D-696), also after entering again.
  if (status === 'left' && !graduated) reasons.push('parent_request')
  if (!lastDay && history.cancelled === 0) reasons.push('never_placed')
  return reasons
}

/* ----------------------------------------------------------------------
 * Drafts
 * -------------------------------------------------------------------- */

/** The days the rules are read on. */
export interface RuleDays {
  now: ReturnType<typeof today>
  /** The roll date. */
  date: string
  /** The retention cutoff. */
  cutoff: string
}

/** Today, the roll date and the retention cutoff of the context's school. */
export function ruleDays(now = today()): Promise<RuleDays> {
  return tenantTransaction(async () => ({
    now,
    date: rollDate(await runningYear(now), now),
    cutoff: await retentionCutoff(now),
  }))
}

/** The first enrolment (with class) a leaving before the first day cancels. */
export interface PlannedStart {
  className: string
  /** `YYYY-MM-DD` */
  startsOn: string
}

/** The first of these enrolments that has not started, for a pupil on no roll today. */
export function plannedStart(rows: Enrollment[], now: RuleDays['now']): PlannedStart | null {
  const day = iso(now)
  if (rows.some((row) => covers(row, day))) return null
  const next = rows.find((row) => iso(row.startedOn) > day)
  return next ? { className: next.schoolClass.name, startsOn: iso(next.startedOn) } : null
}

/** Whether an enrolment is still to start: then the pupil is not entered again, leaving cancels it. */
export function hasStartAhead(rows: Enrollment[], now: RuleDays['now']): boolean {
  return rows.some((row) => iso(row.startedOn) > iso(now))
}

/**
 * The last day the leaving form suggests (`YYYY-MM-DD`): today, or the
 * last day of the enrolment that would end when that is over already, as
 * between two school years.
 */
export function suggestedLastDay(rows: Enrollment[], now: RuleDays['now']): string {
  const day = iso(now)
  if (leavingWay(rows, now) !== 'last_day') return day
  const lastDay = iso(rows.findLast((row) => iso(row.startedOn) <= day)!.endedOn)
  return lastDay < day ? lastDay : day
}

/** The pupil's history with class and year, in the open tenant transaction (or its own). */
export function pupilHistory(studentId: number): Promise<PupilHistory<Enrollment>> {
  return tenantTransaction(async () => {
    const rows = await standingEnrollments(studentId)
    const counted = await Enrollment.query()
      .where('student_id', studentId)
      .whereNotNull('cancelled_at')
      .count('* as total')
      .first()
    // One draft is open at a time, so the highest id was applied last.
    const newest = await StudentMovement.query()
      .select('id', 'kind', 'effective_on')
      .where('student_id', studentId)
      .where('status', 'applied')
      .orderBy('id', 'desc')
      .first()
    return {
      rows,
      cancelled: Number(counted?.$extras.total ?? 0),
      leaving: leavingDay(newest),
    }
  })
}

/**
 * The kinds of draft that may start for a pupil without an open draft.
 * Class and dates are checked when the draft is saved. A pupil whose
 * first day is still ahead is not entered again: leaving cancels that.
 */
export function allowedKindsOf(history: PupilHistory<Enrollment>, days: RuleDays): MovementKind[] {
  const { rows } = history
  const closed = (row: Enrollment) => row.schoolClass.academicYear.isClosed
  const placement = rows.find((row) => covers(row, days.date))
  const leaving = leavingWay(rows, days.now)

  const kinds: MovementKind[] = []
  if (!placement && !hasStartAhead(rows, days.now)) kinds.push('enter')
  if (leaving) kinds.push('leave')
  if (placement && placement.endReason === null && !closed(placement)) kinds.push('move')
  if (rows.length > 0 && !rows.some(closed)) kinds.push('wrong_input')
  if (deleteReasonsOf(history, days).length > 0) kinds.push('delete')
  return kinds
}

export interface PupilSituation {
  status: PupilStatus
  /** The last day, or the day of a later leaving draft (`YYYY-MM-DD`), of a pupil who left. */
  leftOn: string | null
  openMovement: { publicId: string; kind: MovementKind; status: MovementStatus } | null
  /** What the operator may start now; empty while a draft is open. */
  allowedKinds: MovementKind[]
  /** The reasons a `delete` draft may name; empty unless `delete` is allowed. */
  deleteReasons: DeleteReason[]
}

/** Everything the pupil page says about drafts, before the reader's right is applied. */
export function pupilSituation(studentId: number): Promise<PupilSituation> {
  return tenantTransaction(async () => {
    const days = await ruleDays()
    const history = await pupilHistory(studentId)
    const open = await StudentMovement.query()
      .select('id', 'public_id', 'kind', 'status')
      .where('student_id', studentId)
      .whereNot('status', 'applied')
      .first()
    const status = statusOf(history, days.date)
    return {
      status,
      leftOn: status === 'left' ? lastDayOf(history) : null,
      openMovement: open ? { publicId: open.publicId, kind: open.kind, status: open.status } : null,
      allowedKinds: open ? [] : allowedKindsOf(history, days),
      deleteReasons: open ? [] : deleteReasonsOf(history, days),
    }
  })
}
