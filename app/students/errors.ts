/**
 * A pupil-data rule a change broke (RS-91, D-684). `reason` is stable
 * for callers and tests; `key` is the lang key the message will use
 * (`students.errors.<reason>`, added with the screens in parts b and c);
 * `field` is the form field the message belongs to, or null for a
 * page-level message.
 *
 * A reason mapped from a database error (`overlap`,
 * `outside_school_year`, `ends_before_start`, `class_has_enrollments`)
 * arrives after PostgreSQL
 * aborted the transaction: let it roll back, do not continue in it.
 */
export type StudentRuleReason =
  /** Another uncancelled enrolment of the pupil covers one of the dates (`enrollments_no_overlap`). */
  | 'overlap'
  /** A date lies outside the class's school year (`enrollments_school_year_check`). */
  | 'outside_school_year'
  /** The end date is before the start date (`enrollments_dates_check`). */
  | 'ends_before_start'
  /** The class's school year is closed and read-only (D-318). */
  | 'closed_year'
  /** No uncancelled enrolment covers the date. */
  | 'not_on_roll'
  /** The enrolment covering the date already ended with a reason (left, promoted, …). */
  | 'already_ended'
  /** `promoted` and `retained` end only on the last day of the class's school year. */
  | 'not_year_end'
  /** Moving to the class the pupil is already in. */
  | 'same_class'
  /** Moving on the first day of the enrolment: cancel it and enrol again instead. */
  | 'move_on_first_day'
  /** Leaving with a date after today (design §3). */
  | 'leaving_in_future'
  /** Leaving while a later enrolment of the pupil still stands. */
  | 'later_enrollment'
  /** `moved_class` is written by moving class, not by ending. */
  | 'use_move_class'
  /** The pupil has no uncancelled enrolment to cancel. */
  | 'nothing_to_cancel'
  /** `features.student_custom_columns` is off for the school. */
  | 'custom_columns_off'
  /** The school uses all of `students.custom_columns.max`. */
  | 'custom_columns_full'
  /** A class still has enrolments, so it cannot be deleted (`enrollments_class_school_foreign`). */
  | 'class_has_enrollments'

export class StudentRuleError extends Error {
  readonly key: string

  constructor(
    readonly reason: StudentRuleReason,
    readonly field: string | null = null,
    readonly params: Record<string, string | number> = {}
  ) {
    super(reason)
    this.key = `students.errors.${reason}`
  }
}

/** The PostgreSQL error codes and constraint names the enrolment writes map. */
const DB_REASONS: Record<
  string,
  { code: string; reason: StudentRuleReason; field: string | null }
> = {
  enrollments_no_overlap: { code: '23P01', reason: 'overlap', field: 'startedOn' },
  enrollments_school_year_check: {
    code: '23514',
    reason: 'outside_school_year',
    field: 'startedOn',
  },
  enrollments_dates_check: { code: '23514', reason: 'ends_before_start', field: 'endedOn' },
  // Deleting a class (or a year with its classes) that still has enrolments: ON DELETE RESTRICT.
  enrollments_class_school_foreign: {
    code: '23001',
    reason: 'class_has_enrollments',
    field: null,
  },
}

/**
 * The rule error for a database error of an enrolment write (or of
 * deleting a class that has enrolments), or the error itself when it is
 * none of the mapped ones.
 */
export function enrollmentDbError(error: unknown): unknown {
  const { code, constraint } = (error ?? {}) as { code?: string; constraint?: string }
  const mapped = constraint ? DB_REASONS[constraint] : undefined
  if (mapped && mapped.code === code) return new StudentRuleError(mapped.reason, mapped.field)
  return error
}
