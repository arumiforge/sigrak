import { settings } from '#configuration/settings'
import { staffTransaction } from '#tenancy/tenant_transaction'

/** Beyond this PostgreSQL's dates run out; a typing mistake must not stop the job. */
const MAX_YEARS = 1000

/**
 * Retention of the change log of pupil data (UU PDP, D-696, D-697): a
 * `student_data_logs` row goes `students.retention.log_years` years
 * after it was written, in every school. Rows that record a deletion
 * (`student.deleted`) stay; they hold no personal data. No role may
 * delete these rows; the database function does it, and refuses a period
 * under one year.
 *
 * Daily job `student-data-logs-prune` (app/jobs/schedule.ts), as staff,
 * the only role that may call the function.
 */
export async function pruneStudentDataLogs() {
  const years = await settings.get<number>('students.retention.log_years')
  const result = await staffTransaction((trx) =>
    trx.rawQuery('SELECT prune_student_data_logs(?) AS deleted', [Math.min(years, MAX_YEARS)])
  )
  return { deleted: Number(result.rows[0].deleted) }
}
