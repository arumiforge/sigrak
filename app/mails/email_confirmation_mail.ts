import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailWriter } from '#mails/action_mail'

/** "Konfirmasi email" after sign-up (template `email.email_confirmation`, D-585). */
export default class EmailConfirmationMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    w: MailWriter
  ) {
    super(
      data.email,
      w.content(
        'email.email_confirmation',
        { nama: data.name, batas_waktu: formatDateTime(data.expiresAt.toJSDate()) },
        data.url
      )
    )
  }
}
