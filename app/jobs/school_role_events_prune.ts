import { pruneSchoolRoleEvents } from '../school_roles/event_retention.js'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * deletes role changes and password resets 30 days after they were
 * written, read or unread (RS-92, D-693). Running it twice is harmless.
 */
export const schoolRoleEventsPrune = {
  jobName: 'school-role-events-prune',
  async handle() {
    return await pruneSchoolRoleEvents()
  },
}
