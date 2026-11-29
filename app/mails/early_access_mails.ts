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
const t = (key: string, values?: Record<string, unknown>) =>
  i18nManager.locale('id').t(`early_access.mail.${key}`, values)

type Applicant = { email: string; name: string; kind: EarlyAccessKind; schoolName: string | null }

const whose = (applicant: Applicant) =>
  applicant.kind === 'school' && applicant.schoolName
    ? t('for_school', { school: applicant.schoolName })
    : t('for_teacher')

export class EarlyAccessReceivedMail extends ActionMail {
  constructor(data: Applicant & { quotaFull: boolean }) {
    const values = { name: data.name, whose: whose(data) }
    super(data.email, {
      subject: t('received.subject'),
      heading: t('received.heading', values),
      paragraphs: [
        t('received.body', values),
        ...(data.quotaFull ? [t('received.quota_full')] : []),
        t('received.free_month'),
      ],
      footnotes: [t('received.ignore')],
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
      subject: t('approved.subject'),
      heading: t('approved.heading', values),
      paragraphs: [
        t('approved.body', values),
        t('approved.free_month', values),
        data.setup ? t('approved.how_new') : t('approved.how_existing'),
        ...(data.kind === 'school' ? [t('approved.school_next')] : []),
      ],
      action: data.setup
        ? { label: t('approved.action_new'), url: data.setup.url }
        : { label: t('approved.action_existing'), url: data.signInUrl },
      footnotes: data.setup ? [t('approved.expires', values)] : [],
    })
  }
}

export class EarlyAccessDeclinedMail extends ActionMail {
  constructor(data: Applicant & { reason: string | null }) {
    const values = { name: data.name, whose: whose(data), reason: data.reason ?? '' }
    super(data.email, {
      subject: t('declined.subject'),
      heading: t('declined.heading', values),
      paragraphs: [
        t('declined.body', values),
        ...(data.reason ? [t('declined.reason', values)] : []),
        t('declined.again'),
      ],
      footnotes: [t('declined.thanks')],
    })
  }
}
