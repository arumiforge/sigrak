import { ActionMail, type MailWriter } from '#mails/action_mail'

/**
 * A Darurat usulan waits for Pemilik (template `email.urgent_approval`,
 * D-569, D-592): one mail per active Pemilik account with the type, the
 * proposer's role and the link to the usulan. Never a value, a secret or
 * the proposer's name.
 */
export default class UrgentApprovalMail extends ActionMail {
  constructor(data: { email: string; kind: string; role: string; url: string }, w: MailWriter) {
    super(
      data.email,
      w.content(
        'email.urgent_approval',
        { jenis_usulan: data.kind, peran_pengusul: data.role },
        data.url
      )
    )
  }
}
