/** Dates of a pupil's roll that an enrolment write touched, both included. */
export interface RollChange {
  studentId: number
  /** `YYYY-MM-DD`. */
  from: string
  /** `YYYY-MM-DD`. */
  to: string
}

/**
 * The one place where enrolment writes meet attendance (D-615, D-697).
 * `enrollments.ts` calls `rollChanged` for every date range it adds to
 * or takes off a pupil's roll (enrol, move, end, leave, cancel), inside
 * the same tenant transaction, so the import is covered as well.
 *
 * Attendance does not exist yet, so nothing happens here. RS-94 writes
 * the recount request for these dates in this function; it must use the
 * open transaction (`tenantTransaction` joins it), so that a write that
 * is rolled back asks for no recount.
 *
 * An object, so that a test can put its own function in place.
 */
export const attendance = {
  async rollChanged(_change: RollChange): Promise<void> {},
}
