import type { DateTime } from 'luxon'
import { formatDateTime, formatShortDate } from '#services/i18n/format'
import { ActionMail, type MailTranslate, type MailWriter } from '#mails/action_mail'
import type { EarlyAccessKind } from '#models/early_access_application'

/**
 * The early-access mails (RS-32, D-498), written from the message
 * templates (RS-76 part a, D-585) with the Nasional version or the code
 * default (an applicant has no school yet):
 *
 * - received (`email.early_access_received`): the application is on the
 *   waiting list, with the quota note when the places are full;
 * - approved: `email.early_access_approved_new` with an "Atur kata
 *   sandi" link for a new account, `email.early_access_approved_existing`
 *   with a sign-in button for an existing one; a school gets the next step;
 * - declined (`email.early_access_declined`): the decision, the optional
 *   reason, and that they may apply again later.
 */
type Applicant = { email: string; name: string; kind: EarlyAccessKind; schoolName: string | null }

/** `{untuk_siapa}`: "untuk SD Negeri 1" for a school, "Anda" for a teacher. */
export const whose = (applicant: Pick<Applicant, 'kind' | 'schoolName'>, t: MailTranslate) =>
  applicant.kind === 'school' && applicant.schoolName
    ? t('early_access.mail.for_school', { school: applicant.schoolName })
    : t('early_access.mail.for_teacher')

export class EarlyAccessReceivedMail extends ActionMail {
  constructor(data: Applicant & { quotaFull: boolean }, w: MailWriter) {
    super(
      data.email,
      w.content('email.early_access_received', {
        nama: data.name,
        untuk_siapa: whose(data, w.t),
        catatan_kuota: data.quotaFull ? w.t('early_access.mail.received.quota_full') : '',
      })
    )
  }
}

export class EarlyAccessApprovedMail extends ActionMail {
  constructor(
    data: Applicant & {
      betaEndsAt: DateTime
      setup: { url: string; expiresAt: DateTime } | null
      signInUrl: string
    },
    w: MailWriter
  ) {
    const values = {
      nama: data.name,
      untuk_siapa: whose(data, w.t),
      tanggal: formatShortDate(data.betaEndsAt.toJSDate()),
      langkah_sekolah: data.kind === 'school' ? w.t('early_access.mail.approved.school_next') : '',
    }
    super(
      data.email,
      data.setup
        ? w.content(
            'email.early_access_approved_new',
            { ...values, batas_waktu: formatDateTime(data.setup.expiresAt.toJSDate()) },
            data.setup.url
          )
        : w.content('email.early_access_approved_existing', values, data.signInUrl)
    )
  }
}

export class EarlyAccessDeclinedMail extends ActionMail {
  constructor(data: Applicant & { reason: string | null }, w: MailWriter) {
    super(
      data.email,
      w.content('email.early_access_declined', {
        nama: data.name,
        untuk_siapa: whose(data, w.t),
        alasan: data.reason ?? '',
      })
    )
  }
}
