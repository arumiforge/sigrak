import { applyScheduledChanges } from '#configuration/changes'

/**
 * `default` queue job behind the every-minute schedule (app/jobs/schedule.ts):
 * applies approved setting changes whose start time has come (RS-73 part d,
 * D-573). Each change applies in its own transaction under a row lock, so a
 * second run at the same minute does nothing.
 */
export const applyScheduledSettingChanges = {
  jobName: 'apply-scheduled-setting-changes',
  async handle() {
    return await applyScheduledChanges()
  },
}
