import { ActionMail, type MailWriter } from '#mails/action_mail'

/**
 * "Konfirmasi email" for an account the operator or Tim SIGRAK made
 * with a username and an optional email (template
 * `email.school_account_confirmation`, D-688): says which school and
 * who made it, so a mistyped address knows to ignore it.
 */
export default class SchoolAccountConfirmationMail extends ActionMail {
  constructor(
    data: { email: string; name: string; school: string; by: string; url: string; expires: string },
    w: MailWriter
  ) {
    super(
      data.email,
      w.content(
        'email.school_account_confirmation',
        { nama: data.name, nama_sekolah: data.school, oleh: data.by, batas_waktu: data.expires },
        data.url
      )
    )
  }
}
