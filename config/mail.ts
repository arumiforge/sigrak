import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'
import { JSONTransport } from '@adonisjs/mail/transports/json'
import type { InferMailers } from '@adonisjs/mail/types'

/**
 * Transactional mail only: invitations and password reset links
 * (D-110). The code names no provider (D-431): `smtp` is Gmail SMTP for
 * now (smtp.gmail.com:587, STARTTLS, an App Password), and another
 * provider is a settings change. `json` renders the message and sends
 * nothing; it is the default outside production, and tests also swap
 * in the fake mailer.
 *
 * Mail from the app is queued (`mail.sendLater`, start/mail.ts) and
 * sent by `worker-default`. Two sends skip the queue and go out at
 * once from the process that asks: "Kirim email uji" in the console
 * and `node ace staff:reset-password`, which must know whether the
 * mail left. Both pick the mailer the way worker-default does: while
 * MAIL_MAILER is empty, the SMTP values set in the console (D-431,
 * app/integrations/mail.ts `mailerFor`); with none there, the `json`
 * default sends nothing.
 */
const mailConfig = defineConfig({
  default: env.get('MAIL_MAILER', 'json'),

  from: {
    address: env.get('MAIL_FROM_ADDRESS', `no-reply@${env.get('APP_DOMAIN')}`),
    name: env.get('MAIL_FROM_NAME', 'SIGRAK'),
  },

  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST', 'smtp.gmail.com'),
      port: env.get('SMTP_PORT', 587),
      secure: false,
      requireTLS: true,
      auth: {
        type: 'login',
        user: env.get('SMTP_USERNAME', ''),
        pass: env.get('SMTP_PASSWORD')?.release() ?? '',
      },
      // The same limits as the console mailer (app/integrations/mail.ts),
      // so a stalled mail server fails a send instead of holding it.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    }),
    json: () => new JSONTransport(),
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
