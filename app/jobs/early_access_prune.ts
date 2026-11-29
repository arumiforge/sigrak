import { anonymiseDecidedApplications } from '#early_access/retention'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * clears the personal data of decided early-access applications once
 * their retention has passed (RS-32). Running it twice is harmless.
 */
export const earlyAccessPrune = {
  jobName: 'early-access-prune',
  async handle() {
    return { anonymised: await anonymiseDecidedApplications() }
  },
}
