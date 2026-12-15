import type { DateTime } from 'luxon'
import { formatDateTime, formatShortDate } from '#services/i18n/format'
import { ActionMail, type MailTranslate } from '#mails/action_mail'
import type { EarlyAccessKind } from '#models/early_access_application'

/**
 * The three early-access mails (RS-32, D-498), all plain Indonesian
 * from resources/lang/id/early_access.json:
 *
 * - received: the application is on the waiting list;
 * - approved: the account is ready, with an "Atur kata sandi" link for
 *   a new account or a sign-in button for an existing one;
 * - declined: the decision, the optional reason, and that they may
 *   apply again later.
 */
type Applicant = { email: string; name: string; kind: EarlyAccessKind; schoolName: string | null }

const whose = (applicant: Applicant, t: MailTranslate) =>
  applicant.kind === 'school' && applicant.schoolName
    ? t('early_access.mail.for_school', { school: applicant.schoolName })
    : t('early_access.mail.for_teacher')

export class EarlyAccessReceivedMail extends ActionMail {
  constructor(data: Applicant & { quotaFull: boolean }, t: MailTranslate) {
    const values = { name: data.name, whose: whose(data, t) }
    super(data.email, {
      subject: t('early_access.mail.received.subject'),
      heading: t('early_access.mail.received.heading', values),
      paragraphs: [
        t('early_access.mail.received.body', values),
        ...(data.quotaFull ? [t('early_access.mail.received.quota_full')] : []),
        t('early_access.mail.received.free_month'),
      ],
      footnotes: [t('early_access.mail.received.ignore')],
    })
  }
}

export class EarlyAccessApprovedMail extends ActionMail {
  constructor(
    data: Applicant & {
      betaEndsAt: DateTime
      /** A new account: the set-password link and its expiry; null for an existing account. */
      setup: { url: string; expiresAt: DateTime } | null
      signInUrl: string
    },
    t: MailTranslate
  ) {
    const values = {
      name: data.name,
      whose: whose(data, t),
      date: formatShortDate(data.betaEndsAt.toJSDate()),
      expires_at: data.setup ? formatDateTime(data.setup.expiresAt.toJSDate()) : '',
    }
    super(data.email, {
      subject: t('early_access.mail.approved.subject'),
      heading: t('early_access.mail.approved.heading', values),
      paragraphs: [
        t('early_access.mail.approved.body', values),
        t('early_access.mail.approved.free_month', values),
        data.setup
          ? t('early_access.mail.approved.how_new')
          : t('early_access.mail.approved.how_existing'),
        ...(data.kind === 'school' ? [t('early_access.mail.approved.school_next')] : []),
      ],
      action: data.setup
        ? { label: t('early_access.mail.approved.action_new'), url: data.setup.url }
        : { label: t('early_access.mail.approved.action_existing'), url: data.signInUrl },
      footnotes: data.setup ? [t('early_access.mail.approved.expires', values)] : [],
    })
  }
}

export class EarlyAccessDeclinedMail extends ActionMail {
  constructor(data: Applicant & { reason: string | null }, t: MailTranslate) {
    const values = { name: data.name, whose: whose(data, t), reason: data.reason ?? '' }
    super(data.email, {
      subject: t('early_access.mail.declined.subject'),
      heading: t('early_access.mail.declined.heading', values),
      paragraphs: [
        t('early_access.mail.declined.body', values),
        ...(data.reason ? [t('early_access.mail.declined.reason', values)] : []),
        t('early_access.mail.declined.again'),
      ],
      footnotes: [t('early_access.mail.declined.thanks')],
    })
  }
}
