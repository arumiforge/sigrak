import { areaUrl } from '#config/hosts'
import { ActionMail, type MailWriter } from '#mails/action_mail'

/**
 * "Ada balasan untuk permintaan bantuan Anda" (R2-06): sent only when
 * staff tick "Kirim juga lewat email" on a reply. The mail carries no
 * reply text, only a link to the request in the app. Written from the
 * template `email.help_reply` (D-585).
 */
export default class HelpReplyMail extends ActionMail {
  constructor(data: { email: string; name: string; publicId: string }, w: MailWriter) {
    super(
      data.email,
      w.content(
        'email.help_reply',
        { nama: data.name },
        areaUrl('app', `/bantuan-saya/${data.publicId}`)
      )
    )
  }
}
