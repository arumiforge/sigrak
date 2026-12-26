/**
 * A pupil-data rule a change broke (RS-91, D-685). `reason` is stable
 * for callers and tests; `key` is its lang key
 * (`students.errors.<reason>` in resources/lang/id/students.json);
 * `field` is the form field the message belongs to, or null for a
 * page-level message.
 *
 * A reason mapped from a database error (`overlap`,
 * `outside_school_year`, `ends_before_start`, `class_has_enrollments`,
 * `nisn_taken`, `nis_taken`, and for drafts `movement_open`,
 * `movement_applied`, `own_draft`, `class_in_movement`, `class_not_found`)
 * may arrive after PostgreSQL aborted the
 * transaction: let it roll back, do not continue in it.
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
  /** A leaving before the first day: an enrolment it would cancel has started since (D-697). */
  | 'already_started'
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
  /** The pupil already left the school, so cannot leave again. */
  | 'already_left'
  /** Entering a pupil who is on the roll. */
  | 'already_placed'
  /** The class of a draft does not exist in this school (any more) (`student_movements_class_school_foreign`). */
  | 'class_not_found'
  /** A draft names the class, so it cannot be deleted (`student_movements_class_school_foreign`). */
  | 'class_in_movement'
  /** A draft without the class its kind needs. */
  | 'class_required'
  /** A draft without the date its kind needs. */
  | 'date_required'
  /** A leaving or deleting draft without a (known) reason. */
  | 'reason_required'
  /** The chosen reason to delete does not hold for the pupil (any more) (D-696). */
  | 'delete_not_allowed'
  /** Returning a draft without a note. */
  | 'note_required'
  /** A note over the longest length. */
  | 'note_too_long'
  /** A new draft of a kind that does not fit the pupil now, or of no known kind. */
  | 'movement_not_possible'
  /** The pupil already has a draft that is not applied (`student_movements_one_open_per_student`). */
  | 'movement_open'
  /** The draft is applied and final (`student_movements_applied_final`). */
  | 'movement_applied'
  /** The draft changed after the page was opened (its `revision` is another one). */
  | 'movement_changed'
  /** Applying or returning a draft that does not wait for the principal. */
  | 'movement_not_submitted'
  /** The account that submitted a draft cannot apply it (`student_movements_two_people_check`, D-695). */
  | 'own_draft'
  /** Another pupil of the school has this NISN (`students_school_nisn_unique`). */
  | 'nisn_taken'
  /** Another pupil of the school has this NIS, ignoring letter case (`students_school_nis_unique`). */
  | 'nis_taken'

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

interface MappedReason {
  reason: StudentRuleReason
  field: string | null
}

/** What the enrolment, pupil and draft writes map: constraint name, then PostgreSQL error code. */
const DB_REASONS: Record<string, Record<string, MappedReason>> = {
  enrollments_no_overlap: { '23P01': { reason: 'overlap', field: 'startedOn' } },
  enrollments_school_year_check: {
    '23514': { reason: 'outside_school_year', field: 'startedOn' },
  },
  enrollments_dates_check: { '23514': { reason: 'ends_before_start', field: 'endedOn' } },
  // Deleting a class (or a year with its classes) that still has enrolments: ON DELETE RESTRICT.
  enrollments_class_school_foreign: {
    '23001': { reason: 'class_has_enrollments', field: null },
  },
  // A pupil write that clashes with another pupil of the school (D-687).
  students_school_nisn_unique: { '23505': { reason: 'nisn_taken', field: 'nisn' } },
  students_school_nis_unique: { '23505': { reason: 'nis_taken', field: 'nis' } },
  // Drafts (D-697).
  student_movements_one_open_per_student: { '23505': { reason: 'movement_open', field: null } },
  student_movements_class_school_foreign: {
    // Deleting a class a draft names: ON DELETE RESTRICT.
    '23001': { reason: 'class_in_movement', field: null },
    // Saving a draft for a class deleted meanwhile.
    '23503': { reason: 'class_not_found', field: 'classId' },
  },
  student_movements_applied_final: { '23514': { reason: 'movement_applied', field: null } },
  student_movements_two_people_check: { '23514': { reason: 'own_draft', field: null } },
}

/**
 * Drops PostgreSQL's `detail` (and `where`) from a database error: for a
 * unique or CHECK violation on pupil tables it repeats the values of the
 * row (a NISN, a name, a parent number), which must reach neither the
 * application log nor an answer (D-687, D-608).
 */
function withoutDetail(error: unknown): unknown {
  if (error && typeof error === 'object') {
    for (const key of ['detail', 'where'] as const) {
      if (key in error) delete (error as Record<string, unknown>)[key]
    }
  }
  return error
}

/**
 * The rule error for a database error of a pupil or enrolment write (or
 * of deleting a class that has enrolments), or the error itself, without
 * its PostgreSQL `detail`, when it is none of the mapped ones.
 */
export function enrollmentDbError(error: unknown): unknown {
  const { code, constraint } = (error ?? {}) as { code?: string; constraint?: string }
  const mapped = constraint && code ? DB_REASONS[constraint]?.[code] : undefined
  if (mapped) return new StudentRuleError(mapped.reason, mapped.field)
  return withoutDetail(error)
}

/** `enrollmentDbError` under the name pupil writes read better with. */
export const studentDbError = enrollmentDbError
