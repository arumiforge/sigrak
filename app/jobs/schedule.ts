import type { QueueName } from '#config/queue'
import { regionsApplyChanges } from '#jobs/regions_apply_changes'
import { earlyAccessPrune } from '#jobs/early_access_prune'
import { contactMessagesPrune } from '#jobs/contact_messages_prune'
import { applyScheduledSettingChanges } from '#jobs/apply_scheduled_changes'

export type ScheduledTask = {
  /** Stable id of the BullMQ job scheduler; renaming it drops the old schedule. */
  id: string
  /** Cron pattern (minute hour day month weekday), read in `tz`. */
  pattern: string
  tz: string
  queue: QueueName
  jobName: string
}

/**
 * Every scheduled task (D-388 `scheduler` role). The scheduler process
 * writes these as BullMQ job schedulers on start and every few minutes;
 * the queue's own worker runs each job. A schedule removed here is
 * removed from Redis on the next sync. The IP allowlist export runs on
 * the host (deploy/server/sigrak-ip-allowlist-sync.timer), not here.
 */
export const scheduledTasks: ScheduledTask[] = [
  {
    // Shortly after midnight WIB (D-466).
    id: 'regions-apply-changes',
    pattern: '5 0 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: regionsApplyChanges.jobName,
  },
  {
    // Applicant data retention (RS-32, app/early_access/retention.ts).
    id: 'early-access-prune',
    pattern: '20 1 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: earlyAccessPrune.jobName,
  },
  {
    // Contact-form message retention (UX-12c, app/publishing/contact_retention.ts).
    id: 'contact-messages-prune',
    pattern: '35 1 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: contactMessagesPrune.jobName,
  },
  {
    // Scheduled setting changes (RS-73 part d, app/configuration/changes.ts).
    id: 'apply-scheduled-setting-changes',
    pattern: '* * * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: applyScheduledSettingChanges.jobName,
  },
]
