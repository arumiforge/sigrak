import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailWriter } from '#mails/action_mail'
import type { MembershipRole } from '#models/school_membership'

export type InvitationMailData = {
  email: string
  schoolName: string
  role: MembershipRole
  /** The operator's name, or null for an invitation from Tim SIGRAK. */
  inviterName: string | null
  url: string
  expiresAt: DateTime
}

/**
 * "Undangan bergabung": the link into a school (D-182), from the
 * template `email.school_invitation` in force for the school (D-585).
 */
export default class InvitationMail extends ActionMail {
  constructor(data: InvitationMailData, w: MailWriter) {
    super(
      data.email,
      w.content(
        'email.school_invitation',
        {
          nama_sekolah: data.schoolName,
          peran: w.t(`accounts.roles.${data.role}`).toLowerCase(),
          pengundang: data.inviterName ?? w.t('accounts.mail.invitation.staff_inviter'),
          batas_waktu: formatDateTime(data.expiresAt.toJSDate()),
        },
        data.url
      )
    )
  }
}
