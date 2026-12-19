import i18nManager from '@adonisjs/i18n/services/main'
import type { MailTranslate } from '#mails/action_mail'
import { bodyHash, type TemplateBody, type TemplateChannel } from './body.js'

/**
 * The message templates the code knows (RS-76 part a, D-585): each
 * mail or WhatsApp text staff may rewrite, its channel, its fields (the
 * whitelist, with the ones a body must keep), whether the mail has a
 * button, whether a Wilayah version reaches it, and its code default.
 *
 * The code default is built from the lang file through a translate
 * function, with each field written as `{nama_field}`: rendering passes
 * `texts.translatorFor`, so a text override still reaches the mail
 * while no version exists; the default's hash (`defaultHashOf`) is taken
 * from the lang file alone, so an override never marks a version as
 * "Bawaan berubah".
 */

export interface TemplateFieldDef {
  name: string
  /** The body must keep it (an expiry the reader needs, the school invited to). */
  required: boolean
}

/** Where "Pratinjau untuk" finds real records for a template. */
export type PreviewSource = 'contact_message' | 'early_access' | 'staff_self' | null

export interface MessageTemplateDef {
  key: string
  channel: TemplateChannel
  fields: readonly TemplateFieldDef[]
  /** The mail has one button (its URL comes from the code). */
  hasAction: boolean
  /**
   * Sent on behalf of one school (`writerFor(schoolId)`), so a Wilayah
   * version reaches it; the others go to a person and take Nasional only
   * (D-585).
   */
  regional: boolean
  previewSource: PreviewSource
  defaultBody(t: MailTranslate): TemplateBody
}

const field = (name: string, required = false): TemplateFieldDef => ({ name, required })

/** A mail with a sign-in or confirmation link that expires. */
function linkMail(prefix: string): (t: MailTranslate) => TemplateBody {
  return (t) => ({
    subject: t(`${prefix}.subject`),
    heading: t(`${prefix}.heading`, { name: '{nama}' }),
    paragraphs: [t(`${prefix}.body`)],
    actionLabel: t(`${prefix}.action`),
    footnotes: [t(`${prefix}.expires`, { expires_at: '{batas_waktu}' }), t(`${prefix}.ignore`)],
  })
}

const EA = 'early_access.mail'
/** Mail texts kept with the template texts (RS-92). */
const CT = 'configuration.templates.email'

const DEFINITIONS: MessageTemplateDef[] = [
  {
    key: 'email.email_confirmation',
    channel: 'email',
    fields: [field('nama'), field('batas_waktu', true)],
    hasAction: true,
    regional: false,
    previewSource: null,
    defaultBody: linkMail('auth.mail.confirm'),
  },
  {
    key: 'email.password_reset',
    channel: 'email',
    fields: [field('nama'), field('batas_waktu', true)],
    hasAction: true,
    regional: false,
    previewSource: null,
    defaultBody: linkMail('auth.mail.reset'),
  },
  {
    // An account made by the operator or Tim SIGRAK with an optional email (RS-92, D-688). The
    // address is not confirmed yet and may be mistyped, so the mail carries no name (UU PDP).
    key: 'email.school_account_confirmation',
    channel: 'email',
    fields: [field('nama_sekolah', true), field('oleh'), field('batas_waktu', true)],
    hasAction: true,
    regional: true,
    previewSource: null,
    defaultBody: (t) => {
      const values = {
        school: '{nama_sekolah}',
        by: '{oleh}',
        expires_at: '{batas_waktu}',
      }
      return {
        subject: t(`${CT}.school_account_confirmation.subject`),
        heading: t(`${CT}.school_account_confirmation.heading`, values),
        paragraphs: [t(`${CT}.school_account_confirmation.body`, values)],
        actionLabel: t(`${CT}.school_account_confirmation.action`),
        footnotes: [
          t(`${CT}.school_account_confirmation.expires`, values),
          t(`${CT}.school_account_confirmation.ignore`, values),
        ],
      }
    },
  },
  {
    // After a reset by the operator or Tim SIGRAK (RS-92, D-688): who and when, never the
    // new password or its link; only to a confirmed email.
    key: 'email.password_reset_notice',
    channel: 'email',
    fields: [field('nama'), field('oleh', true), field('waktu', true)],
    hasAction: false,
    regional: true,
    previewSource: null,
    defaultBody: (t) => {
      const values = { name: '{nama}', by: '{oleh}', at: '{waktu}' }
      return {
        subject: t(`${CT}.password_reset_notice.subject`),
        heading: t(`${CT}.password_reset_notice.heading`, values),
        paragraphs: [
          t(`${CT}.password_reset_notice.body`, values),
          t(`${CT}.password_reset_notice.next`),
          t(`${CT}.password_reset_notice.unexpected`),
        ],
        actionLabel: null,
        footnotes: [t(`${CT}.password_reset_notice.never`)],
      }
    },
  },
  {
    key: 'email.school_invitation',
    channel: 'email',
    fields: [
      field('nama_sekolah', true),
      field('peran'),
      field('pengundang'),
      field('batas_waktu', true),
    ],
    hasAction: true,
    regional: true,
    previewSource: null,
    defaultBody: (t) => {
      const values = {
        school: '{nama_sekolah}',
        role: '{peran}',
        inviter: '{pengundang}',
        expires_at: '{batas_waktu}',
      }
      return {
        subject: t('accounts.mail.invitation.subject', values),
        heading: t('accounts.mail.invitation.heading', values),
        paragraphs: [
          t('accounts.mail.invitation.body', values),
          t('accounts.mail.invitation.how', values),
        ],
        actionLabel: t('accounts.mail.invitation.action'),
        footnotes: [
          t('accounts.mail.invitation.expires', values),
          t('accounts.mail.invitation.ignore'),
        ],
      }
    },
  },
  {
    key: 'email.staff_invitation',
    channel: 'email',
    fields: [field('nama'), field('batas_waktu', true)],
    hasAction: true,
    regional: false,
    previewSource: 'staff_self',
    defaultBody: (t) => ({
      subject: t('staff.mail.subject'),
      heading: t('staff.mail.heading', { name: '{nama}' }),
      paragraphs: [t('staff.mail.body')],
      actionLabel: t('staff.mail.action'),
      footnotes: [t('staff.mail.expires', { expires_at: '{batas_waktu}' }), t('staff.mail.ignore')],
    }),
  },
  {
    key: 'email.early_access_received',
    channel: 'email',
    fields: [field('nama'), field('untuk_siapa'), field('catatan_kuota')],
    hasAction: false,
    regional: false,
    previewSource: 'early_access',
    defaultBody: (t) => {
      const values = { name: '{nama}', whose: '{untuk_siapa}' }
      return {
        subject: t(`${EA}.received.subject`),
        heading: t(`${EA}.received.heading`, values),
        paragraphs: [
          t(`${EA}.received.body`, values),
          '{catatan_kuota}',
          t(`${EA}.received.free_month`),
        ],
        actionLabel: null,
        footnotes: [t(`${EA}.received.ignore`)],
      }
    },
  },
  {
    key: 'email.early_access_approved_new',
    channel: 'email',
    fields: [
      field('nama'),
      field('untuk_siapa'),
      field('tanggal'),
      field('batas_waktu', true),
      field('langkah_sekolah'),
    ],
    hasAction: true,
    regional: false,
    previewSource: 'early_access',
    defaultBody: (t) => {
      const values = {
        name: '{nama}',
        whose: '{untuk_siapa}',
        date: '{tanggal}',
        expires_at: '{batas_waktu}',
      }
      return {
        subject: t(`${EA}.approved.subject`),
        heading: t(`${EA}.approved.heading`, values),
        paragraphs: [
          t(`${EA}.approved.body`, values),
          t(`${EA}.approved.free_month`, values),
          t(`${EA}.approved.how_new`),
          '{langkah_sekolah}',
        ],
        actionLabel: t(`${EA}.approved.action_new`),
        footnotes: [t(`${EA}.approved.expires`, values)],
      }
    },
  },
  {
    key: 'email.early_access_approved_existing',
    channel: 'email',
    fields: [field('nama'), field('untuk_siapa'), field('tanggal'), field('langkah_sekolah')],
    hasAction: true,
    regional: false,
    previewSource: 'early_access',
    defaultBody: (t) => {
      const values = { name: '{nama}', whose: '{untuk_siapa}', date: '{tanggal}' }
      return {
        subject: t(`${EA}.approved.subject`),
        heading: t(`${EA}.approved.heading`, values),
        paragraphs: [
          t(`${EA}.approved.body`, values),
          t(`${EA}.approved.free_month`, values),
          t(`${EA}.approved.how_existing`),
          '{langkah_sekolah}',
        ],
        actionLabel: t(`${EA}.approved.action_existing`),
        footnotes: [],
      }
    },
  },
  {
    key: 'email.early_access_declined',
    channel: 'email',
    fields: [field('nama'), field('untuk_siapa'), field('alasan')],
    hasAction: false,
    regional: false,
    previewSource: 'early_access',
    defaultBody: (t) => {
      const values = { name: '{nama}', whose: '{untuk_siapa}', reason: '{alasan}' }
      return {
        subject: t(`${EA}.declined.subject`),
        heading: t(`${EA}.declined.heading`, values),
        paragraphs: [
          t(`${EA}.declined.body`, values),
          t(`${EA}.declined.reason`, values),
          t(`${EA}.declined.again`),
        ],
        actionLabel: null,
        footnotes: [t(`${EA}.declined.thanks`)],
      }
    },
  },
  {
    key: 'email.integration_test',
    channel: 'email',
    fields: [field('nama'), field('sumber')],
    hasAction: true,
    regional: false,
    previewSource: 'staff_self',
    defaultBody: (t) => ({
      subject: t('integrations.mail.test_mail.subject'),
      heading: t('integrations.mail.test_mail.heading', { name: '{nama}' }),
      paragraphs: [t('integrations.mail.test_mail.body', { source: '{sumber}' })],
      actionLabel: t('integrations.mail.test_mail.action'),
      footnotes: [t('integrations.mail.test_mail.ignore')],
    }),
  },
  {
    key: 'email.help_reply',
    channel: 'email',
    fields: [field('nama')],
    hasAction: true,
    regional: true,
    previewSource: null,
    defaultBody: (t) => ({
      subject: t('help.mail.subject', { name: '{nama}' }),
      heading: t('help.mail.heading', { name: '{nama}' }),
      paragraphs: [t('help.mail.body', { name: '{nama}' })],
      actionLabel: t('help.mail.action'),
      footnotes: [t('help.mail.footnote')],
    }),
  },
  {
    // Darurat (D-569, D-592): to every active Pemilik; the type and role only, never a value.
    key: 'email.urgent_approval',
    channel: 'email',
    fields: [field('jenis_usulan', true), field('peran_pengusul')],
    hasAction: true,
    regional: false,
    previewSource: null,
    defaultBody: (t) => {
      const values = { kind: '{jenis_usulan}', role: '{peran_pengusul}' }
      return {
        subject: t('configuration.approvals.urgent_mail.subject'),
        heading: t('configuration.approvals.urgent_mail.heading'),
        paragraphs: [
          t('configuration.approvals.urgent_mail.body', values),
          t('configuration.approvals.urgent_mail.how'),
        ],
        actionLabel: t('configuration.approvals.urgent_mail.action'),
        footnotes: [t('configuration.approvals.urgent_mail.footnote')],
      }
    },
  },
  {
    key: 'whatsapp.contact_reply',
    channel: 'whatsapp',
    fields: [field('nama')],
    hasAction: false,
    regional: false,
    previewSource: 'contact_message',
    defaultBody: (t) => ({
      text: t('configuration.templates.whatsapp.contact_reply', { name: '{nama}' }),
    }),
  },
  {
    key: 'whatsapp.early_access_reply',
    channel: 'whatsapp',
    fields: [field('nama')],
    hasAction: false,
    regional: false,
    previewSource: 'early_access',
    defaultBody: (t) => ({
      text: t('configuration.templates.whatsapp.early_access_reply', { name: '{nama}' }),
    }),
  },
  {
    // A WhatsApp invitation link (RS-92, D-688): the operator or Tim SIGRAK sends it from their own WhatsApp.
    key: 'whatsapp.school_invitation',
    channel: 'whatsapp',
    fields: [
      field('nama'),
      field('nama_sekolah', true),
      field('peran'),
      field('tautan', true),
      field('batas_waktu', true),
    ],
    hasAction: false,
    regional: true,
    previewSource: null,
    defaultBody: (t) => ({
      text: t('configuration.templates.whatsapp.school_invitation', {
        name: '{nama}',
        school: '{nama_sekolah}',
        role: '{peran}',
        link: '{tautan}',
        expires_at: '{batas_waktu}',
      }),
    }),
  },
  {
    // A set-password link after a reset (RS-92, D-688), for an account without an email.
    key: 'whatsapp.password_link',
    channel: 'whatsapp',
    fields: [field('nama'), field('tautan', true), field('batas_waktu', true)],
    hasAction: false,
    regional: true,
    previewSource: null,
    defaultBody: (t) => ({
      text: t('configuration.templates.whatsapp.password_link', {
        name: '{nama}',
        link: '{tautan}',
        expires_at: '{batas_waktu}',
      }),
    }),
  },
]

const BY_KEY = new Map(DEFINITIONS.map((definition) => [definition.key, definition]))

/** The keys a template may have: `email.<name>` or `whatsapp.<name>`. */
export const TEMPLATE_KEY_SHAPE = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/

export const templateRegistry = {
  all(): readonly MessageTemplateDef[] {
    return DEFINITIONS
  },
  has(key: unknown): key is string {
    return typeof key === 'string' && BY_KEY.has(key)
  },
  get(key: string): MessageTemplateDef {
    const definition = BY_KEY.get(key)
    if (!definition) throw new Error(`Unknown message template ${key}`)
    return definition
  },
}

/** The lang keys of a template's name and description (`configuration.json`). */
export const templateNameKey = (key: string) => `configuration.templates.items.${key}.name`
export const templateDescriptionKey = (key: string) =>
  `configuration.templates.items.${key}.description`
/** The lang key of a field's label. */
export const fieldLabelKey = (name: string) => `configuration.templates.fields.${name}`

/** The raw lang-file translate function (no text overrides): the hash's source. */
function rawTranslate(): MailTranslate {
  const i18n = i18nManager.locale('id')
  return (key, values) => i18n.t(key, values)
}

/** The code default of a template from the lang file alone. */
export function fileDefaultOf(key: string): TemplateBody {
  return templateRegistry.get(key).defaultBody(rawTranslate())
}

/** sha256 of the lang-file default, for `default_hash` and the status of a version. */
export function defaultHashOf(key: string) {
  return bodyHash(fileDefaultOf(key))
}

/** The fields of a template with their labels, as the editor shows them. */
export function fieldsWithLabels(definition: MessageTemplateDef, t: MailTranslate) {
  return definition.fields.map((entry) => ({
    name: entry.name,
    label: t(fieldLabelKey(entry.name)),
    required: entry.required,
  }))
}

/** Field name → label. */
export function labelMapOf(definition: MessageTemplateDef, t: MailTranslate) {
  return new Map(fieldsWithLabels(definition, t).map((entry) => [entry.name, entry.label]))
}
