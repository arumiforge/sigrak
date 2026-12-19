import { ActionMail, type MailWriter } from '#mails/action_mail'

/**
 * "Kata sandi akun SIGRAK Anda diatur ulang" (template
 * `email.password_reset_notice`, D-688): who reset the password and
 * when. Informs only: no button, and never the new password or link.
 */
export default class PasswordResetNoticeMail extends ActionMail {
  constructor(data: { email: string; name: string; by: string; at: string }, w: MailWriter) {
    super(
      data.email,
      w.content('email.password_reset_notice', { nama: data.name, oleh: data.by, waktu: data.at })
    )
  }
}
