import { areaUrl } from '#config/hosts'
import { ActionMail, type MailTranslate } from '#mails/action_mail'

/**
 * "Email uji" from the console's integration settings (D-431): shows
 * the mail settings work. Sent to the staff member who pressed the
 * button, never to a typed address.
 */
export default class IntegrationTestMail extends ActionMail {
  constructor(data: { email: string; name: string; source: string }, t: MailTranslate) {
    super(data.email, {
      subject: t('integrations.mail.test_mail.subject'),
      heading: t('integrations.mail.test_mail.heading', { name: data.name }),
      paragraphs: [
        t('integrations.mail.test_mail.body', {
          source: t(`integrations.mail.sources.${data.source}`),
        }),
      ],
      action: {
        label: t('integrations.mail.test_mail.action'),
        url: areaUrl('admin', '/pengaturan/integrasi'),
      },
      footnotes: [t('integrations.mail.test_mail.ignore')],
    })
  }
}
