import { BaseMail } from '@adonisjs/mail'

/**
 * The translate function of a mail: `texts.translatorFor(schoolId)`
 * (D-581), so a Nasional text override, and for a school's mail its own
 * term, reaches the mail. The caller awaits it and passes it in; the
 * strings are plain text: the HTML view escapes them (`{{ }}`), the
 * plain-text view writes them as they are (`{{{ }}}`), since HTML
 * escapes would show as `&amp;` in a text/plain part.
 */
export type MailTranslate = (key: string, values?: Record<string, unknown>) => string

/**
 * What a transactional mail says: a title, a few paragraphs, one button (or none)
 * and a closing note. Every string comes from resources/lang/id (with
 * the text overrides, `MailTranslate`) and is filled in before the mail
 * is queued, so the worker only renders.
 */
export type ActionMailContent = {
  subject: string
  heading: string
  paragraphs: string[]
  /** The one button; a mail that only informs (RS-32) has none. */
  action?: { label: string; url: string }
  footnotes: string[]
}

/**
 * One layout for every transactional mail (resources/views/emails/
 * action_html.edge and action_text.edge). Sent through the queue with
 * `mail.sendLater()`.
 */
export abstract class ActionMail extends BaseMail {
  constructor(
    readonly recipient: string,
    readonly content: ActionMailContent
  ) {
    super()
  }

  prepare() {
    this.message
      .to(this.recipient)
      .subject(this.content.subject)
      .htmlView('emails/action_html', this.content)
      .textView('emails/action_text', this.content)
  }
}
