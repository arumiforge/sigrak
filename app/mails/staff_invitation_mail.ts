import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailWriter } from '#mails/action_mail'

/** A new Tim SIGRAK account's "Buat kata sandi" link (template `email.staff_invitation`, D-585). */
export default class StaffInvitationMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    w: MailWriter
  ) {
    super(
      data.email,
      w.content(
        'email.staff_invitation',
        { nama: data.name, batas_waktu: formatDateTime(data.expiresAt.toJSDate()) },
        data.url
      )
    )
  }
}
