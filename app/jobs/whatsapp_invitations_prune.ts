import { pruneWhatsAppInvitations } from '#accounts/invitation_retention'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * deletes WhatsApp invitations never used, 7 days after they expired by
 * default, so the invitee's number is not kept (RS-92, D-688). Running
 * it twice is harmless.
 */
export const whatsAppInvitationsPrune = {
  jobName: 'whatsapp-invitations-prune',
  async handle() {
    return await pruneWhatsAppInvitations()
  },
}
