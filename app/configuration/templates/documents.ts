import { createHash } from 'node:crypto'
import i18nManager from '@adonisjs/i18n/services/main'
import type { MailTranslate } from '#mails/action_mail'
import {
  normaliseText,
  requiredFieldProblems,
  templateProblem,
  textProblems,
  type TemplateProblem,
} from './body.js'
import type { TemplateFieldDef } from './registry.js'

/**
 * Document templates (RS-76 part b, D-586): the parts of the shared
 * print frame Tim SIGRAK words for every school (Nasional only), and the
 * school's own letterhead and signers.
 *
 * - `print_frame.footer` `{ text }`: the footer line, with the fields
 *   `{nama_sekolah}`, `{tanggal_cetak}`, `{halaman}` (required) and
 *   `{jumlah_halaman}`.
 * - `print_frame.signature` `{ placeDate, acknowledgement }`: the place
 *   and date line above a signature (`{tempat}`, `{tanggal}`) and the
 *   word before the principal's ("Mengetahui,").
 * - `school_letterhead` `{ file: { path, sha256, mime, width, height,
 *   bytes } }`: the stored image (D-031).
 * - `school_signers` `{ signers: [{ role, title, name, nip }] }`: the
 *   principal first, at most two more; no scanned signature ever.
 *
 * The frame parts are kept in `template_versions` as `template_key`
 * `print_frame` with their `part`; the school templates under their own
 * key with the school's id. Their code defaults come from the lang file
 * through a translate function (`texts.translatorFor` when rendering);
 * the default hash from the lang file alone, as for message templates.
 * A school template has no code default: without a version the school
 * has no letterhead and no signers.
 */

export const DOCUMENT_KIND = 'document'

export const FOOTER_KEY = 'print_frame.footer'
export const SIGNATURE_KEY = 'print_frame.signature'
export const LETTERHEAD_KEY = 'school_letterhead'
export const SIGNERS_KEY = 'school_signers'

export const FRAME_KEYS = [FOOTER_KEY, SIGNATURE_KEY] as const
export const SCHOOL_TEMPLATE_KEYS = [LETTERHEAD_KEY, SIGNERS_KEY] as const
export const DOCUMENT_KEYS = [...FRAME_KEYS, ...SCHOOL_TEMPLATE_KEYS] as const

export type FrameKey = (typeof FRAME_KEYS)[number]
export type SchoolTemplateKey = (typeof SCHOOL_TEMPLATE_KEYS)[number]
export type DocumentKey = (typeof DOCUMENT_KEYS)[number]

export type FooterBody = { text: string }
export type SignatureBody = { placeDate: string; acknowledgement: string }
export type SignerRole = 'principal' | 'other'
export type Signer = { role: SignerRole; title: string; name: string; nip: string | null }
export type SignersBody = { signers: Signer[] }
export type LetterheadMime = 'image/png' | 'image/jpeg'
export type LetterheadFile = {
  /** The storage key (purpose `letterhead`). */
  path: string
  sha256: string
  mime: LetterheadMime
  width: number
  height: number
  bytes: number
}
export type LetterheadBody = { file: LetterheadFile }
export type DocumentBody = FooterBody | SignatureBody | SignersBody | LetterheadBody

/** The letterhead rules of D-031, as the page shows them (`rules`). */
export const LETTERHEAD_RULES = {
  minWidth: 2000,
  minRatio: 4,
  maxRatio: 8,
  maxBytes: 2 * 1024 * 1024,
  types: ['image/png', 'image/jpeg'] as LetterheadMime[],
}

/** The widest letterhead taken, in pixels (at most 8000 × 2000 at the narrowest ratio). */
export const LETTERHEAD_MAX_WIDTH = 8000

/** The principal and at most two more (D-586). */
export const MAX_SIGNERS = 3
/** A title or a name on one short line (the account forms' name length). */
export const SIGNER_TEXT_MAX = 150
export const SIGNER_NAME_MIN = 2

/** The copy rules read every document text as a sentence (a title keeps its capitals). */
const COPY_KEY = 'templates.document.body'

export interface DocumentTemplateDef {
  key: DocumentKey
  /** `national`: Nasional only, Tim SIGRAK; `school`: one school, its operator and principal. */
  scope: 'national' | 'school'
  /** `template_versions.template_key` and `part`. */
  templateKey: string
  part: string | null
  fields: readonly TemplateFieldDef[]
  /** The stored shape from untrusted JSON, normalised; null for another shape. */
  parse(value: unknown): DocumentBody | null
  problems(body: DocumentBody): TemplateProblem[]
  /** The code default, or null for a school template (none until the school sets one). */
  defaultBody(t: MailTranslate): DocumentBody | null
}

const field = (name: string, required = false): TemplateFieldDef => ({ name, required })

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const hasKeys = (record: Record<string, unknown>, keys: readonly string[]) => {
  const own = Object.keys(record)
  return own.length === keys.length && own.every((key) => keys.includes(key))
}

/** Every text of a frame part against its fields (one line each). */
function frameProblems(
  texts: { path: string; value: string }[],
  fields: readonly TemplateFieldDef[]
): TemplateProblem[] {
  const known = new Set(fields.map((entry) => entry.name))
  const used = new Set<string>()
  const problems: TemplateProblem[] = []
  for (const { path, value } of texts) {
    const checked = textProblems(path, value, { known, oneLine: true, copyKey: COPY_KEY })
    problems.push(...checked.problems)
    for (const name of checked.fields) used.add(name)
  }
  return [...problems, ...requiredFieldProblems(fields, used)]
}

const FOOTER_FIELDS = [
  field('nama_sekolah'),
  field('tanggal_cetak'),
  field('halaman', true),
  field('jumlah_halaman'),
]
const SIGNATURE_FIELDS = [field('tempat'), field('tanggal')]

/** A NIP as typed: without spaces, null when empty. */
export function normaliseNip(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') return null
  const digits = value.replace(/\s+/g, '')
  return digits === '' ? null : digits
}

function parseSigners(value: unknown): SignersBody | null {
  if (!isRecord(value) || !hasKeys(value, ['signers']) || !Array.isArray(value.signers)) {
    return null
  }
  // A few more than allowed still parse, so the count is a problem with a message.
  if (value.signers.length > MAX_SIGNERS + 5) return null
  const signers: Signer[] = []
  for (const row of value.signers) {
    if (!isRecord(row) || !hasKeys(row, ['role', 'title', 'name', 'nip'])) return null
    if (row.role !== 'principal' && row.role !== 'other') return null
    if (typeof row.title !== 'string' || typeof row.name !== 'string') return null
    if (row.nip !== null && typeof row.nip !== 'string') return null
    signers.push({
      role: row.role,
      title: normaliseText(row.title),
      name: normaliseText(row.name),
      nip: normaliseNip(row.nip),
    })
  }
  return { signers }
}

/**
 * The signers' rules (D-586): one to three, the principal first and only
 * first; a title on one line, at most 150 characters, with the copy
 * rules and no field or address; a name on one line of 2 to 150
 * characters (the account forms' rule) without braces; a NIP of exactly
 * 18 digits or none.
 */
export function signersProblems(body: SignersBody): TemplateProblem[] {
  const problems: TemplateProblem[] = []
  if (body.signers.length === 0 || body.signers.length > MAX_SIGNERS) {
    problems.push(templateProblem('signers', 'signers_count', { max: String(MAX_SIGNERS) }))
  }
  const none = new Set<string>()
  body.signers.forEach((signer, index) => {
    const at = `signers.${index}`
    if (signer.role !== (index === 0 ? 'principal' : 'other')) {
      problems.push(templateProblem(`${at}.role`, 'signer_role'))
    }
    if (signer.title.length > SIGNER_TEXT_MAX) {
      problems.push(
        templateProblem(`${at}.title`, 'too_long', {
          max: String(SIGNER_TEXT_MAX),
          count: String(signer.title.length - SIGNER_TEXT_MAX),
        })
      )
    } else {
      problems.push(
        ...textProblems(`${at}.title`, signer.title, {
          known: none,
          oneLine: true,
          copyKey: COPY_KEY,
        }).problems
      )
    }
    const name = signer.name
    if (name === '') problems.push(templateProblem(`${at}.name`, 'empty'))
    else if (name.length > SIGNER_TEXT_MAX) {
      problems.push(
        templateProblem(`${at}.name`, 'too_long', {
          max: String(SIGNER_TEXT_MAX),
          count: String(name.length - SIGNER_TEXT_MAX),
        })
      )
    } else {
      if (name.length < SIGNER_NAME_MIN) {
        problems.push(templateProblem(`${at}.name`, 'name_too_short', { min: '2' }))
      }
      if (/[\r\n]/.test(name)) problems.push(templateProblem(`${at}.name`, 'line_break'))
      if (/[{}]/.test(name)) {
        problems.push(templateProblem(`${at}.name`, 'name_braces'))
      }
    }
    if (signer.nip !== null && !/^\d{18}$/.test(signer.nip)) {
      problems.push(templateProblem(`${at}.nip`, 'nip_digits'))
    }
  })
  return problems
}

const SHA256 = /^[0-9a-f]{64}$/
const LETTERHEAD_PATH = /^letterheads\/s\d{1,10}\/\d{4}\/\d{2}\/[0-9a-f]{64}\.(png|jpg)$/

function parseLetterhead(value: unknown): LetterheadBody | null {
  if (!isRecord(value) || !hasKeys(value, ['file']) || !isRecord(value.file)) return null
  const file = value.file
  if (!hasKeys(file, ['path', 'sha256', 'mime', 'width', 'height', 'bytes'])) return null
  if (typeof file.path !== 'string' || !LETTERHEAD_PATH.test(file.path)) return null
  if (typeof file.sha256 !== 'string' || !SHA256.test(file.sha256)) return null
  if (!file.path.includes(file.sha256)) return null
  if (file.mime !== 'image/png' && file.mime !== 'image/jpeg') return null
  for (const name of ['width', 'height', 'bytes'] as const) {
    if (!Number.isSafeInteger(file[name]) || (file[name] as number) <= 0) return null
  }
  return {
    file: {
      path: file.path,
      sha256: file.sha256,
      mime: file.mime,
      width: file.width as number,
      height: file.height as number,
      bytes: file.bytes as number,
    },
  }
}

/** The D-031 rules on an image's facts; `path` is the form field the problems name. */
export function imageProblems(
  facts: { mime: string | null; width: number | null; height: number | null; bytes: number },
  path = 'letterhead'
): TemplateProblem[] {
  const rules = LETTERHEAD_RULES
  const problems: TemplateProblem[] = []
  if (!facts.mime || !(rules.types as string[]).includes(facts.mime)) {
    problems.push(templateProblem(path, 'image_type'))
  }
  if (facts.bytes > rules.maxBytes) {
    problems.push(templateProblem(path, 'image_too_big', { max: '2 MB' }))
  }
  if (!facts.mime) return problems
  if (!facts.width || !facts.height) {
    problems.push(templateProblem(path, 'image_unreadable'))
    return problems
  }
  if (facts.width < rules.minWidth) {
    problems.push(
      templateProblem(path, 'image_too_narrow', {
        min: String(rules.minWidth),
        width: String(facts.width),
      })
    )
  }
  // Not a D-031 rule: bounds the memory Typst needs to decode the image.
  if (facts.width > LETTERHEAD_MAX_WIDTH) {
    problems.push(
      templateProblem(path, 'image_too_wide', {
        max: String(LETTERHEAD_MAX_WIDTH),
        width: String(facts.width),
      })
    )
  }
  const ratio = facts.width / facts.height
  if (ratio < rules.minRatio || ratio > rules.maxRatio) {
    problems.push(
      templateProblem(path, 'image_ratio', {
        min: String(rules.minRatio),
        max: String(rules.maxRatio),
        ratio: (Math.round(ratio * 10) / 10).toString().replace('.', ','),
      })
    )
  }
  return problems
}

const DEFAULTS = 'configuration.templates.documents.defaults'

const DEFINITIONS: DocumentTemplateDef[] = [
  {
    key: FOOTER_KEY,
    scope: 'national',
    templateKey: 'print_frame',
    part: 'footer',
    fields: FOOTER_FIELDS,
    parse(value) {
      if (!isRecord(value) || !hasKeys(value, ['text']) || typeof value.text !== 'string') {
        return null
      }
      return { text: normaliseText(value.text) }
    },
    problems(body) {
      return frameProblems([{ path: 'text', value: (body as FooterBody).text }], FOOTER_FIELDS)
    },
    defaultBody: (t) => ({
      text: t(`${DEFAULTS}.footer`, {
        school: '{nama_sekolah}',
        printed: '{tanggal_cetak}',
        page: '{halaman}',
        pages: '{jumlah_halaman}',
      }),
    }),
  },
  {
    key: SIGNATURE_KEY,
    scope: 'national',
    templateKey: 'print_frame',
    part: 'signature',
    fields: SIGNATURE_FIELDS,
    parse(value) {
      if (!isRecord(value) || !hasKeys(value, ['placeDate', 'acknowledgement'])) return null
      if (typeof value.placeDate !== 'string' || typeof value.acknowledgement !== 'string') {
        return null
      }
      return {
        placeDate: normaliseText(value.placeDate),
        acknowledgement: normaliseText(value.acknowledgement),
      }
    },
    problems(body) {
      const signature = body as SignatureBody
      return frameProblems(
        [
          { path: 'placeDate', value: signature.placeDate },
          { path: 'acknowledgement', value: signature.acknowledgement },
        ],
        SIGNATURE_FIELDS
      )
    },
    defaultBody: (t) => ({
      placeDate: t(`${DEFAULTS}.place_date`, { place: '{tempat}', date: '{tanggal}' }),
      acknowledgement: t(`${DEFAULTS}.acknowledgement`),
    }),
  },
  {
    key: LETTERHEAD_KEY,
    scope: 'school',
    templateKey: LETTERHEAD_KEY,
    part: null,
    fields: [],
    parse: parseLetterhead,
    problems(body) {
      const { file } = body as LetterheadBody
      return imageProblems({
        mime: file.mime,
        width: file.width,
        height: file.height,
        bytes: file.bytes,
      })
    },
    defaultBody: () => null,
  },
  {
    key: SIGNERS_KEY,
    scope: 'school',
    templateKey: SIGNERS_KEY,
    part: null,
    fields: [],
    parse: parseSigners,
    problems: (body) => signersProblems(body as SignersBody),
    defaultBody: () => null,
  },
]

const BY_KEY = new Map<string, DocumentTemplateDef>(DEFINITIONS.map((entry) => [entry.key, entry]))

export const documentRegistry = {
  all(): readonly DocumentTemplateDef[] {
    return DEFINITIONS
  },
  has(key: unknown): key is DocumentKey {
    return typeof key === 'string' && BY_KEY.has(key)
  },
  get(key: string): DocumentTemplateDef {
    const definition = BY_KEY.get(key)
    if (!definition) throw new Error(`Unknown document template ${key}`)
    return definition
  },
  /** The parts of the print frame (Nasional only). */
  frame(): readonly DocumentTemplateDef[] {
    return DEFINITIONS.filter((entry) => entry.scope === 'national')
  },
}

export function isFrameKey(key: unknown): key is FrameKey {
  return documentRegistry.has(key) && documentRegistry.get(key).scope === 'national'
}

export function isSchoolTemplateKey(key: unknown): key is SchoolTemplateKey {
  return documentRegistry.has(key) && documentRegistry.get(key).scope === 'school'
}

/** The registry key of a stored row (`print_frame` + `footer` → `print_frame.footer`). */
export function documentKeyOf(templateKey: string, part: string | null): string {
  return part === null ? templateKey : `${templateKey}.${part}`
}

/** The JSON of a document body as stored (the parse fixes the key order). */
export function documentJson(body: DocumentBody) {
  return JSON.stringify(body)
}

const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex')

/** The raw lang-file translate function (no text overrides): the hash's source. */
function rawTranslate(): MailTranslate {
  const i18n = i18nManager.locale('id')
  return (key, values) => i18n.t(key, values)
}

/** The code default of a document template from the lang file alone (null for a school's). */
export function documentFileDefaultOf(key: string): DocumentBody | null {
  return documentRegistry.get(key).defaultBody(rawTranslate())
}

/**
 * sha256 of the lang-file default, for `default_hash` and the status of
 * a version; a school template has no default, so its hash is fixed.
 */
export function documentDefaultHashOf(key: string) {
  const fileDefault = documentFileDefaultOf(key)
  return sha256(fileDefault === null ? `${key}:none` : documentJson(fileDefault))
}

/** Every problem of a body for a document template (a wrong shape is `invalid_body`). */
export function documentBodyProblems(key: string, value: unknown): TemplateProblem[] {
  const definition = documentRegistry.get(key)
  const body = definition.parse(value)
  if (!body) return [templateProblem('body', 'invalid_body')]
  return definition.problems(body)
}

/** Whether a letterhead's storage key lies in the school's own folder (`letterheads/s<id>/`). */
export function isSchoolLetterheadPath(path: string, schoolId: number) {
  return path.startsWith(`letterheads/s${schoolId}/`)
}

/** The image URL of a letterhead file for the school's own pages. */
export function letterheadImageUrl(file: Pick<LetterheadFile, 'sha256'>) {
  return `/pengaturan-sekolah/kop/${file.sha256}/gambar`
}

/**
 * A side of a school template item or version as the school's pages
 * show it: a letterhead as `{ imageUrl, width, height }`, signers as
 * stored, anything else (or nothing) as it is.
 */
export function templateSideView(key: string, value: unknown): unknown {
  if (value === null || value === undefined) return null
  if (key !== LETTERHEAD_KEY) return value
  const body = parseLetterhead(value)
  if (!body) return null
  return {
    imageUrl: letterheadImageUrl(body.file),
    width: body.file.width,
    height: body.file.height,
  }
}

/** The lang key of a document field's label (its own: `{tanggal}` is the signature's date). */
export const documentFieldLabelKey = (name: string) =>
  `configuration.templates.documents.fields.${name}`

/** A document template's fields with their labels, for the editor. */
export function documentFieldsWithLabels(
  definition: DocumentTemplateDef,
  t: (key: string) => string
) {
  return definition.fields.map((entry) => ({
    name: entry.name,
    label: t(documentFieldLabelKey(entry.name)),
    required: entry.required,
  }))
}
