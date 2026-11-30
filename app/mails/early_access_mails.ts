import i18nManager from '@adonisjs/i18n/services/main'
import type { DateTime } from 'luxon'
import { formatDateTime, formatShortDate } from '#services/i18n/format'
import { ActionMail } from '#mails/action_mail'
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
const id = () => i18nManager.locale('id')

type Applicant = { email: string; name: string; kind: EarlyAccessKind; schoolName: string | null }

const whose = (applicant: Applicant) =>
  applicant.kind === 'school' && applicant.schoolName
    ? id().t('early_access.mail.for_school', { school: applicant.schoolName })
    : id().t('early_access.mail.for_teacher')

export class EarlyAccessReceivedMail extends ActionMail {
  constructor(data: Applicant & { quotaFull: boolean }) {
    const values = { name: data.name, whose: whose(data) }
    super(data.email, {
      subject: id().t('early_access.mail.received.subject'),
      heading: id().t('early_access.mail.received.heading', values),
      paragraphs: [
        id().t('early_access.mail.received.body', values),
        ...(data.quotaFull ? [id().t('early_access.mail.received.quota_full')] : []),
        id().t('early_access.mail.received.free_month'),
      ],
      footnotes: [id().t('early_access.mail.received.ignore')],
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
    }
  ) {
    const values = {
      name: data.name,
      whose: whose(data),
      date: formatShortDate(data.betaEndsAt.toJSDate()),
      expires_at: data.setup ? formatDateTime(data.setup.expiresAt.toJSDate()) : '',
    }
    super(data.email, {
      subject: id().t('early_access.mail.approved.subject'),
      heading: id().t('early_access.mail.approved.heading', values),
      paragraphs: [
        id().t('early_access.mail.approved.body', values),
        id().t('early_access.mail.approved.free_month', values),
        data.setup
          ? id().t('early_access.mail.approved.how_new')
          : id().t('early_access.mail.approved.how_existing'),
        ...(data.kind === 'school' ? [id().t('early_access.mail.approved.school_next')] : []),
      ],
      action: data.setup
        ? { label: id().t('early_access.mail.approved.action_new'), url: data.setup.url }
        : { label: id().t('early_access.mail.approved.action_existing'), url: data.signInUrl },
      footnotes: data.setup ? [id().t('early_access.mail.approved.expires', values)] : [],
    })
  }
}

export class EarlyAccessDeclinedMail extends ActionMail {
  constructor(data: Applicant & { reason: string | null }) {
    const values = { name: data.name, whose: whose(data), reason: data.reason ?? '' }
    super(data.email, {
      subject: id().t('early_access.mail.declined.subject'),
      heading: id().t('early_access.mail.declined.heading', values),
      paragraphs: [
        id().t('early_access.mail.declined.body', values),
        ...(data.reason ? [id().t('early_access.mail.declined.reason', values)] : []),
        id().t('early_access.mail.declined.again'),
      ],
      footnotes: [id().t('early_access.mail.declined.thanks')],
    })
  }
}
