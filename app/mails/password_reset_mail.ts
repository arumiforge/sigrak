import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailWriter } from '#mails/action_mail'

/** "Buat kata sandi baru" (template `email.password_reset`, D-585). */
export default class PasswordResetMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    w: MailWriter
  ) {
    super(
      data.email,
      w.content(
        'email.password_reset',
        { nama: data.name, batas_waktu: formatDateTime(data.expiresAt.toJSDate()) },
        data.url
      )
    )
  }
}
