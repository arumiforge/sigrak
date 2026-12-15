import type { DateTime } from 'luxon'
import { formatDateTime } from '#services/i18n/format'
import { ActionMail, type MailTranslate } from '#mails/action_mail'

/**
 * "Buat kata sandi konsol": the one-time link of a new Tim SIGRAK
 * account, also sent again by an admin (R2-01).
 */
export default class StaffInvitationMail extends ActionMail {
  constructor(
    data: { email: string; name: string; url: string; expiresAt: DateTime },
    t: MailTranslate
  ) {
    const values = { name: data.name, expires_at: formatDateTime(data.expiresAt.toJSDate()) }
    super(data.email, {
      subject: t('staff.mail.subject'),
      heading: t('staff.mail.heading', values),
      paragraphs: [t('staff.mail.body')],
      action: { label: t('staff.mail.action'), url: data.url },
      footnotes: [t('staff.mail.expires', values), t('staff.mail.ignore')],
    })
  }
}
