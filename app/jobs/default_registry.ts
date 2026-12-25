import type { Job } from 'bullmq'
import { regionsApplyChanges } from '#jobs/regions_apply_changes'
import { earlyAccessPrune } from '#jobs/early_access_prune'
import { contactMessagesPrune } from '#jobs/contact_messages_prune'
import { letterheadPrune } from '#jobs/letterhead_prune'
import { whatsAppInvitationsPrune } from '#jobs/whatsapp_invitations_prune'
import { schoolRoleEventsPrune } from '#jobs/school_role_events_prune'
import { studentDataLogsPrune } from '#jobs/student_data_logs_prune'
import { applyScheduledSettingChanges } from '#jobs/apply_scheduled_changes'
import { sendMail } from '#jobs/send_mail'
import { generateTimetableDraft } from '#timetable/draft_job'

export type DefaultJobHandler = {
  jobName: string
  handle(job: Job, signal?: AbortSignal): Promise<unknown>
}

/** Every job of the `default` queue (`worker-default`), found by job name. */
const handlers: DefaultJobHandler[] = [
  sendMail,
  generateTimetableDraft,
  regionsApplyChanges,
  earlyAccessPrune,
  contactMessagesPrune,
  letterheadPrune,
  whatsAppInvitationsPrune,
  schoolRoleEventsPrune,
  studentDataLogsPrune,
  applyScheduledSettingChanges,
]

export function defaultJobFor(jobName: string) {
  return handlers.find((handler) => handler.jobName === jobName)
}
