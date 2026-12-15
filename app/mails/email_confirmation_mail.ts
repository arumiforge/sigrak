import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailTranslate } from '#mails/action_mail'

/**
 * "Konfirmasi email": the link sent after a self sign-up, and again
 * from Akun (D-469).
 */
export default class EmailConfirmationMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    t: MailTranslate
  ) {
    const values = { name: data.name, expires_at: formatDateTime(data.expiresAt.toJSDate()) }
    super(data.email, {
      subject: t('auth.mail.confirm.subject'),
      heading: t('auth.mail.confirm.heading', values),
      paragraphs: [t('auth.mail.confirm.body')],
      action: { label: t('auth.mail.confirm.action'), url: data.url },
      footnotes: [t('auth.mail.confirm.expires', values), t('auth.mail.confirm.ignore')],
    })
  }
}
