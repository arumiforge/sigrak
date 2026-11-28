import { RegionChangeQueue } from '#regions/region_change_queue'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * applies the accepted region changes whose day has come (D-466). The
 * same work as `node ace regions:apply-changes`; running it twice is
 * harmless.
 */
export const regionsApplyChanges = {
  jobName: 'regions-apply-changes',
  async handle() {
    return { applied: await RegionChangeQueue.applyDue() }
  },
}
