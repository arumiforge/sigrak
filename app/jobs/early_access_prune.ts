import { pruneApplications } from '#early_access/retention'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * deletes declined early-access applications after 90 days and clears
 * the personal data of approved ones 5 years after the account stopped
 * being active (RS-32, D-502). Running it twice is harmless.
 */
export const earlyAccessPrune = {
  jobName: 'early-access-prune',
  async handle() {
    return await pruneApplications()
  },
}
