import { createHash } from 'node:crypto'
import { checkCopy, type CopyRule } from '#services/i18n/copy_checks'

/**
 * Message template bodies (RS-76 part a, D-585): the stored shape, the
 * `{nama_field}` rules, the checks a body must pass, the preview
 * segments and the render to a mail or a WhatsApp text.
 *
 * A body is plain text with fields; every text is untrusted (staff
 * write it, values come from users): the mail views escape it and the
 * WhatsApp link encodes it. Nothing here produces markup.
 */

export type TemplateChannel = 'email' | 'whatsapp'

export type EmailBody = {
  subject: string
  heading: string
  paragraphs: string[]
  /** Null when the mail has no button. */
  actionLabel: string | null
  footnotes: string[]
}

export type WhatsAppBody = { text: string }

export type TemplateBody = EmailBody | WhatsAppBody

/** A preview part: fixed text, or a field (with the record's value when one was picked). */
export type Segment =
  { type: 'text'; value: string } | { type: 'field'; name: string; label: string; filled?: string }

/** One problem of a body: where, which rule and the message key with its params. */
export interface TemplateProblem {
  /** `subject`, `heading`, `paragraphs.0`, `actionLabel`, `footnotes.0`, `text`, or `body` for the whole. */
  path: string
  rule: string
  messageKey: string
  params?: Record<string, string>
}

/** The longest text of a body (D-585), as for text overrides. */
export const TEMPLATE_TEXT_MAX = 2000
/** At most this many paragraphs and closing notes per mail. */
export const MAX_PARAGRAPHS = 12
export const MAX_FOOTNOTES = 6

const FIELD = /\{([a-z][a-z0-9_]*)\}/g
const PROBLEM_PREFIX = 'configuration.templates.problems'

/** The texts of a mail that are one line each (D-585). */
const ONE_LINE: ReadonlySet<string> = new Set(['subject', 'heading', 'actionLabel'])

/**
 * A web or email address in fixed text (D-585): links come only from
 * fields. A scheme (`https://`), `www.`, an email address, or a
 * domain-like word: labels joined by dots ending in a lowercase top-level
 * part of two letters or more (`sigrak.com`, `sekolah.sch.id`, `wa.me`).
 * Normal sentences put a space after a full stop, and abbreviations
 * (`dll.`, `s.d.`) and numbers (`1.000`, `08.00`) do not end that way.
 */
const ADDRESS = [
  /\b[a-z][a-z0-9+.-]*:\/\//i,
  /\bwww\./i,
  /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/i,
  /(?<![\p{L}\p{N}])[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?(?:\.[\p{L}\p{N}-]+)*\.[a-z]{2,24}(?![\p{L}\p{N}])/u,
]

/** Fixed text that names a web or email address (fullwidth look-alikes folded first). */
export function hasAddress(text: string) {
  const folded = text.normalize('NFKC')
  return ADDRESS.some((pattern) => pattern.test(folded))
}

export function isEmailBody(body: TemplateBody): body is EmailBody {
  return 'subject' in body
}

/** A text as the flow keeps it: line ends unified and outer spaces trimmed. */
export function normaliseText(value: string) {
  return value.replace(/\r\n?/g, '\n').trim()
}

const isStringList = (value: unknown, max: number): value is string[] =>
  Array.isArray(value) && value.length <= max && value.every((item) => typeof item === 'string')

/**
 * A stored body of `channel` from untrusted JSON, with every text
 * normalised and the keys in a fixed order; null when the shape is not
 * the channel's (unknown keys, wrong types, too many items).
 */
export function parseBody(channel: TemplateChannel, value: unknown): TemplateBody | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
  if (channel === 'whatsapp') {
    if (keys.length !== 1 || typeof record.text !== 'string') return null
    return { text: normaliseText(record.text) }
  }
  const allowed = ['subject', 'heading', 'paragraphs', 'actionLabel', 'footnotes']
  if (keys.some((key) => !allowed.includes(key)) || keys.length !== allowed.length) return null
  if (typeof record.subject !== 'string' || typeof record.heading !== 'string') return null
  if (record.actionLabel !== null && typeof record.actionLabel !== 'string') return null
  if (!isStringList(record.paragraphs, MAX_PARAGRAPHS)) return null
  if (!isStringList(record.footnotes, MAX_FOOTNOTES)) return null
  return {
    subject: normaliseText(record.subject),
    heading: normaliseText(record.heading),
    paragraphs: record.paragraphs.map(normaliseText),
    actionLabel: record.actionLabel === null ? null : normaliseText(record.actionLabel as string),
    footnotes: record.footnotes.map(normaliseText),
  }
}

/** Every text of a body with its path, in reading order (as `template_draft.ts`). */
export function textsOf(body: TemplateBody): { path: string; value: string }[] {
  if (!isEmailBody(body)) return [{ path: 'text', value: body.text }]
  return [
    { path: 'subject', value: body.subject },
    { path: 'heading', value: body.heading },
    ...body.paragraphs.map((value, index) => ({ path: `paragraphs.${index}`, value })),
    ...(body.actionLabel === null ? [] : [{ path: 'actionLabel', value: body.actionLabel }]),
    ...body.footnotes.map((value, index) => ({ path: `footnotes.${index}`, value })),
  ]
}

/** The well-formed `{nama_field}` names of a text, each once, in order of first use. */
export function fieldsOf(text: string): string[] {
  const names: string[] = []
  for (const match of text.matchAll(FIELD)) {
    if (!names.includes(match[1])) names.push(match[1])
  }
  return names
}

/** A brace that is not part of a well-formed `{nama_field}`. */
export function hasMalformedField(text: string) {
  return /[{}]/.test(text.replace(FIELD, ''))
}

/** Two bodies say the same once stored. */
export function sameBody(a: TemplateBody, b: TemplateBody) {
  return canonicalJson(a) === canonicalJson(b)
}

/** The JSON of a body with its keys in a fixed order (hashes and comparisons). */
export function canonicalJson(body: TemplateBody) {
  if (!isEmailBody(body)) return JSON.stringify({ text: body.text })
  return JSON.stringify({
    subject: body.subject,
    heading: body.heading,
    paragraphs: body.paragraphs,
    actionLabel: body.actionLabel,
    footnotes: body.footnotes,
  })
}

/** sha256 (hex) of a body (`template_versions.default_hash` of the code default). */
export function bodyHash(body: TemplateBody) {
  return createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex')
}

/** The lang key the copy rules read a path as: labels for the heading and the button. */
function copyKeyOf(path: string) {
  const part = path.split('.')[0]
  if (part === 'heading') return 'templates.message.heading'
  if (part === 'actionLabel') return 'templates.message.action'
  if (part === 'subject') return 'templates.message.subject'
  if (part === 'footnotes') return 'templates.message.note'
  return 'templates.message.body'
}

/** Copy rules the field rules here already cover, or that read `{}` as a mistake. */
const COVERED: ReadonlySet<CopyRule> = new Set([
  'empty',
  'too_long',
  'double_braces',
  'unbalanced_braces',
  'placeholder_name',
  'placeholders',
])

const names = (list: string[]) => list.map((name) => `{${name}}`).join(', ')

/** A problem of `rule` at `path`, with the message key of the template problems. */
export function templateProblem(
  path: string,
  rule: string,
  params?: Record<string, string>
): TemplateProblem {
  return { path, rule, messageKey: `${PROBLEM_PREFIX}.${rule}`, ...(params ? { params } : {}) }
}

/**
 * The problems of one text of a template (D-585, D-586): not empty, at
 * most 2,000 characters, one line when `oneLine`, no web or email
 * address, only well-formed fields of `known`, and the copy rules
 * (D-563) read as `copyKey`. `fields` lists the fields it uses.
 */
export function textProblems(
  path: string,
  value: string,
  options: { known: ReadonlySet<string>; oneLine: boolean; copyKey: string }
): { problems: TemplateProblem[]; fields: string[] } {
  const problems: TemplateProblem[] = []
  if (value === '') return { problems: [templateProblem(path, 'empty')], fields: [] }
  if (value.length > TEMPLATE_TEXT_MAX) {
    return {
      problems: [
        templateProblem(path, 'too_long', {
          max: String(TEMPLATE_TEXT_MAX),
          count: String(value.length - TEMPLATE_TEXT_MAX),
        }),
      ],
      fields: [],
    }
  }
  if (options.oneLine && /[\r\n]/.test(value)) problems.push(templateProblem(path, 'line_break'))
  if (hasAddress(value)) problems.push(templateProblem(path, 'address_in_text'))
  if (hasMalformedField(value)) {
    problems.push(templateProblem(path, 'malformed_field', { example: '{nama_field}' }))
  }
  const found = fieldsOf(value)
  const unknown = found.filter((name) => !options.known.has(name))
  if (unknown.length > 0)
    problems.push(templateProblem(path, 'unknown_field', { names: names(unknown) }))
  for (const problem of checkCopy(value, options.copyKey)) {
    if (COVERED.has(problem.rule)) continue
    problems.push({
      path,
      rule: problem.rule,
      messageKey: problem.messageKey,
      ...(problem.params ? { params: problem.params } : {}),
    })
  }
  return { problems, fields: found }
}

/** The problem of required fields a body left out, or none. */
export function requiredFieldProblems(
  fields: readonly { name: string; required: boolean }[],
  used: ReadonlySet<string>
): TemplateProblem[] {
  const missing = fields
    .filter((field) => field.required && !used.has(field.name))
    .map((field) => field.name)
  return missing.length > 0
    ? [templateProblem('body', 'required_field', { names: names(missing) })]
    : []
}

/**
 * Every problem of a body against its template (D-585): no empty text,
 * at most 2,000 characters per text, the subject, heading and button
 * label on one line, no web or email address in fixed text (links come
 * only from fields), only whitelisted and well-formed
 * fields, the required fields kept, a mail with at least one paragraph,
 * a button label exactly when the mail has a button, and the copy rules
 * (D-563) on each text. The body is the parsed one (`parseBody`).
 */
export function bodyProblems(
  body: TemplateBody,
  template: { fields: readonly { name: string; required: boolean }[]; hasAction: boolean }
): TemplateProblem[] {
  const problems: TemplateProblem[] = []
  const known = new Set(template.fields.map((field) => field.name))
  const used = new Set<string>()
  for (const { path, value } of textsOf(body)) {
    const checked = textProblems(path, value, {
      known,
      oneLine: ONE_LINE.has(path),
      copyKey: copyKeyOf(path),
    })
    problems.push(...checked.problems)
    for (const name of checked.fields) used.add(name)
  }
  if (isEmailBody(body)) {
    if (body.paragraphs.length === 0) problems.push(templateProblem('body', 'no_paragraph'))
    if (template.hasAction && body.actionLabel === null) {
      problems.push(templateProblem('body', 'action_missing'))
    }
    if (!template.hasAction && body.actionLabel !== null) {
      problems.push(templateProblem('body', 'action_unexpected'))
    }
  }
  problems.push(...requiredFieldProblems(template.fields, used))
  return problems
}

/** The problem of a body that is not the channel's shape. */
export function invalidBodyProblem(): TemplateProblem {
  return { path: 'body', rule: 'invalid_body', messageKey: `${PROBLEM_PREFIX}.invalid_body` }
}

/* ----------------------------------------------------------------------
 * Preview and render
 * -------------------------------------------------------------------- */

/**
 * A text cut into fixed parts and fields. With `values`, a field the
 * record gives carries its value (`filled`); the rest stay chips.
 */
export function segmentsOf(
  text: string,
  labels: ReadonlyMap<string, string>,
  values?: Readonly<Record<string, string>>
): Segment[] {
  const segments: Segment[] = []
  let last = 0
  for (const match of text.matchAll(FIELD)) {
    const at = match.index ?? 0
    if (at > last) segments.push({ type: 'text', value: text.slice(last, at) })
    const name = match[1]
    const filled = values && Object.hasOwn(values, name) ? values[name] : undefined
    segments.push({
      type: 'field',
      name,
      label: labels.get(name) ?? name,
      ...(filled === undefined ? {} : { filled }),
    })
    last = at + match[0].length
  }
  if (last < text.length) segments.push({ type: 'text', value: text.slice(last) })
  return segments
}

/** The preview of a whole body, by path. */
export function previewOf(
  body: TemplateBody,
  labels: ReadonlyMap<string, string>,
  values?: Readonly<Record<string, string>>
) {
  const preview: Record<string, Segment[]> = {}
  for (const { path, value } of textsOf(body)) preview[path] = segmentsOf(value, labels, values)
  return preview
}

export type FieldValues = Readonly<Record<string, string | null | undefined>>

const valueOf = (values: FieldValues, name: string) => {
  const value = values[name]
  return typeof value === 'string' ? value : ''
}

/** Fills every field; a field without a value is left empty. */
export function fillFields(text: string, values: FieldValues) {
  return text.replace(FIELD, (_match, name: string) => valueOf(values, name))
}

/**
 * A paragraph or closing note stays unless it has fields and every one
 * of them is empty ("Catatan dari Tim SIGRAK: {alasan}" without a
 * reason, a sentence field such as `{catatan_kuota}` left out).
 */
function keeps(text: string, values: FieldValues) {
  const found = fieldsOf(text)
  return found.length === 0 || found.some((name) => valueOf(values, name).trim() !== '')
}

/** The mail a body makes with these values; the button only when the template has one and a URL is given. */
export function renderEmail(body: EmailBody, values: FieldValues, actionUrl?: string) {
  return {
    subject: fillFields(body.subject, values),
    heading: fillFields(body.heading, values),
    paragraphs: body.paragraphs
      .filter((text) => keeps(text, values))
      .map((text) => fillFields(text, values)),
    ...(body.actionLabel !== null && actionUrl
      ? { action: { label: fillFields(body.actionLabel, values), url: actionUrl } }
      : {}),
    footnotes: body.footnotes
      .filter((text) => keeps(text, values))
      .map((text) => fillFields(text, values)),
  }
}

/** The WhatsApp text a body makes with these values. */
export function renderText(body: WhatsAppBody, values: FieldValues) {
  return fillFields(body.text, values)
}
