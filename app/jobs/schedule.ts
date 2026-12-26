import type { QueueName } from '#config/queue'
import { regionsApplyChanges } from '#jobs/regions_apply_changes'
import { earlyAccessPrune } from '#jobs/early_access_prune'
import { contactMessagesPrune } from '#jobs/contact_messages_prune'
import { letterheadPrune } from '#jobs/letterhead_prune'
import { whatsAppInvitationsPrune } from '#jobs/whatsapp_invitations_prune'
import { schoolRoleEventsPrune } from '#jobs/school_role_events_prune'
import { studentDataLogsPrune } from '#jobs/student_data_logs_prune'
import { applyScheduledSettingChanges } from '#jobs/apply_scheduled_changes'
import { settings } from '#configuration/settings'

/** The time zone of a task that runs at a set time: `locale.timezone` (D-165). */
const TIMEZONE_KEY = 'locale.timezone'

export type ScheduledTask = {
  /** Stable id of the BullMQ job scheduler; renaming it drops the old schedule. */
  id: string
  queue: QueueName
  jobName: string
} & (
  | {
      /** Once a day at the `time_of_day` setting of this key, in `locale.timezone`. */
      dailyAt: string
    }
  | {
      /** Cron pattern (minute hour day month weekday), read in `tz`. */
      pattern: string
      tz: string
    }
)

/** A task as BullMQ gets it: the cron pattern and its time zone. */
export type ResolvedTask = {
  id: string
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
    dailyAt: 'jobs.schedule.regions_apply_changes',
    queue: 'default',
    jobName: regionsApplyChanges.jobName,
  },
  {
    // Applicant data retention (RS-32, app/early_access/retention.ts).
    id: 'early-access-prune',
    dailyAt: 'jobs.schedule.early_access_prune',
    queue: 'default',
    jobName: earlyAccessPrune.jobName,
  },
  {
    // Contact-form message retention (UX-12c, app/publishing/contact_retention.ts).
    id: 'contact-messages-prune',
    dailyAt: 'jobs.schedule.contact_messages_prune',
    queue: 'default',
    jobName: contactMessagesPrune.jobName,
  },
  {
    // Letterhead files nothing names, daily at 03:30 WIB (RS-76 part b, D-586).
    id: 'letterhead-prune',
    pattern: '30 3 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: letterheadPrune.jobName,
  },
  {
    // WhatsApp invitations never used, daily at 03:45 WIB (RS-92, D-688, app/accounts/invitation_retention.ts).
    id: 'whatsapp-invitations-prune',
    pattern: '45 3 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: whatsAppInvitationsPrune.jobName,
  },
  {
    // Role changes and password resets after 30 days, daily at 04:00 WIB (RS-92, D-693, app/school_roles/event_retention.ts).
    id: 'school-role-events-prune',
    pattern: '0 4 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: schoolRoleEventsPrune.jobName,
  },
  {
    // Old rows of the change log of pupil data, daily at 04:15 WIB (RS-91, D-696, app/students/log_retention.ts).
    id: 'student-data-logs-prune',
    pattern: '15 4 * * *',
    tz: 'Asia/Jakarta',
    queue: 'default',
    jobName: studentDataLogsPrune.jobName,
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

/**
 * The tasks with their cron patterns: a daily task's time comes from
 * its setting (`HH:MM`), so a changed time applies on the scheduler's
 * next sync. One stamps query for all the settings.
 */
export async function resolveSchedules(
  tasks: ScheduledTask[] = scheduledTasks
): Promise<ResolvedTask[]> {
  const keys = [TIMEZONE_KEY, ...tasks.flatMap((task) => ('dailyAt' in task ? [task.dailyAt] : []))]
  const values = await settings.getMany(keys)
  const timezone = values[TIMEZONE_KEY] as string
  return tasks.map((task) => {
    const base = { id: task.id, queue: task.queue, jobName: task.jobName }
    if (!('dailyAt' in task)) return { ...base, pattern: task.pattern, tz: task.tz }
    const [hour, minute] = (values[task.dailyAt] as string).split(':').map(Number)
    return { ...base, pattern: `${minute} ${hour} * * *`, tz: timezone }
  })
}
