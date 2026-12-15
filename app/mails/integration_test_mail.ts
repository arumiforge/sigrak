import { areaUrl } from '#config/hosts'
import { ActionMail, type MailWriter } from '#mails/action_mail'

/** "Kirim email uji" of Integrasi › Email (template `email.integration_test`, D-585). */
export default class IntegrationTestMail extends ActionMail {
  constructor(data: { email: string; name: string; source: string }, w: MailWriter) {
    super(
      data.email,
      w.content(
        'email.integration_test',
        { nama: data.name, sumber: w.t(`integrations.mail.sources.${data.source}`) },
        areaUrl('admin', '/pengaturan/integrasi')
      )
    )
  }
}
