import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailTranslate } from '#mails/action_mail'

/**
 * "Atur kata sandi baru": the one-time link from Lupa kata sandi
 * (D-183).
 */
export default class PasswordResetMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    t: MailTranslate
  ) {
    const values = { name: data.name, expires_at: formatDateTime(data.expiresAt.toJSDate()) }
    super(data.email, {
      subject: t('auth.mail.reset.subject'),
      heading: t('auth.mail.reset.heading', values),
      paragraphs: [t('auth.mail.reset.body')],
      action: { label: t('auth.mail.reset.action'), url: data.url },
      footnotes: [t('auth.mail.reset.expires', values), t('auth.mail.reset.ignore')],
    })
  }
}
