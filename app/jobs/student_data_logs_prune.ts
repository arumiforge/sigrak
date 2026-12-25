import { pruneStudentDataLogs } from '../students/log_retention.js'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * deletes rows of the change log of pupil data that are older than
 * `students.retention.log_years` (RS-91, D-696). Running it twice is
 * harmless.
 */
export const studentDataLogsPrune = {
  jobName: 'student-data-logs-prune',
  async handle() {
    return await pruneStudentDataLogs()
  },
}
