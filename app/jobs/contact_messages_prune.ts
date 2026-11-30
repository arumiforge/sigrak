import { pruneContactMessages } from '#publishing/contact_retention'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * deletes contact-form messages 180 days after they were answered, or
 * 365 days after they arrived when nobody marked them (UX-12c). Running
 * it twice is harmless.
 */
export const contactMessagesPrune = {
  jobName: 'contact-messages-prune',
  async handle() {
    return await pruneContactMessages()
  },
}
