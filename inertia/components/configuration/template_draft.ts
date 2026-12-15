/**
 * Pure parts of the Templat console (RS-76 parts a and b, D-585, D-586,
 * admin-panel.md §14): the shapes the controller sends, a message or
 * document body as the server stores it, the `{nama_field}` rules, the
 * local checks, the chip preview, the URLs and the body of a proposal.
 * No React here, so the unit tests load it as it is.
 */

import type { SourceView } from '~/lib/console_context'

export type TemplateKind = 'message' | 'document' | 'ai_content'
export type TemplateChannel = 'email' | 'whatsapp'

/** Where the template in force comes from, for the target shown. */
export type TemplateSource = 'default' | 'national' | 'region'

/** A version waiting for a look: the code default changed after it was saved (D-583). */
export type TemplateStatus = 'active' | 'default_changed'

export type EmailBody = {
  subject: string
  heading: string
  paragraphs: string[]
  /** Null when the mail has no button. */
  actionLabel: string | null
  footnotes: string[]
}

export type WhatsAppBody = { text: string }

/** One line of text: a WhatsApp message, or the print frame's footer (`print_frame.footer`, D-586). */
export type TextBody = WhatsAppBody

/** The print frame's signature captions (`print_frame.signature`, D-586). */
export type SignatureBody = { placeDate: string; acknowledgement: string }

export type TemplateBody = EmailBody | TextBody | SignatureBody

/** A field of the code whitelist, with its Indonesian label. */
export type TemplateField = { name: string; label: string; required: boolean }

/** A preview part: fixed text, or a field as a chip (with the record's value when one was picked). */
export type Segment =
  { type: 'text'; value: string } | { type: 'field'; name: string; label: string; filled?: string }

/** One problem of `POST /templat/periksa`, already in Indonesian. */
export type TemplateProblem = { path: string; rule: string; message: string }

/** One row of `GET /templat` (`rows`). */
export type TemplateRow = {
  key: string
  /** Absent in part a, where every row is a message. */
  kind?: TemplateKind
  /** Null for a document template (D-586). */
  channel: TemplateChannel | null
  nameKey: string
  descriptionKey: string
  source: 'default' | 'national'
  /**
   * Sent on behalf of one school, so it takes a Wilayah version (D-585);
   * false or absent (a document part, D-586): Nasional only, no Wilayah
   * context anywhere.
   */
  regional?: boolean
  /** How many Wilayah set their own version. */
  regionOverrides: number
  /** Wilayah versions flagged "Templat bawaan berubah", no longer delivered. */
  regionFlagged?: number
  status: TemplateStatus | null
  updatedAt: string | null
  /** Where the body comes from for the console context (RS-77). */
  contextSource?: SourceView | null
  /** The editor to open for the console context: a Wilayah's own, else Nasional. */
  contextHref?: string
}

export type TemplateKindEntry = { kind: TemplateKind; available: boolean }

export type TemplateFilters = {
  q: string
  channel: TemplateChannel | ''
  /** `message` when empty (the controller's default). */
  kind?: TemplateKind | ''
}

export type TargetLevel = 'global' | 'province' | 'regency' | 'district'

/** Nasional (`global`) or one Wilayah. */
export type TemplateTarget = {
  level: TargetLevel
  regionId: number | null
  regionName: string | null
}

/** `template` of `GET /templat/:key`. */
export type TemplateDetail = {
  key: string
  /** Absent in part a, where every template is a message. */
  kind?: TemplateKind
  /** Null for a document template (D-586). */
  channel: TemplateChannel | null
  nameKey: string
  descriptionKey: string
  /**
   * Sent on behalf of one school, so it takes a Wilayah version (D-585);
   * false or absent (a document part, D-586): Nasional only, and the
   * editor offers no Wilayah context.
   */
  regional?: boolean
  fields: TemplateField[]
  defaultBody: TemplateBody
  currentBody: TemplateBody
  /**
   * `region` covers the target's own version and one inherited from a
   * higher Wilayah; this names the higher Wilayah, null otherwise.
   */
  source: TemplateSource
  sourceRegionName: string | null
  status: TemplateStatus | null
  version: number | null
  startsAt: string | null
}

export type PreviewRecord = { id: number | string; label: string }

export const TEMPLATES_PATH = '/templat'
export const CHECK_PATH = '/templat/periksa'
export const PREVIEW_PATH = '/templat/pratinjau'

/** The longest fixed text the server keeps, per text (D-585). */
export const TEMPLATE_TEXT_MAX = 2000

/** The most paragraphs and closing notes a mail keeps (the server refuses more). */
export const ITEM_MAX = { paragraphs: 12, footnotes: 6 } as const

/** The kinds in the order of admin-panel.md §14. */
export const TEMPLATE_KINDS: readonly TemplateKind[] = ['message', 'document', 'ai_content']

const FIELD = /\{([a-z][a-z0-9_]*)\}/g

export function isEmailBody(body: TemplateBody): body is EmailBody {
  return 'subject' in body
}

export function isSignatureBody(body: TemplateBody): body is SignatureBody {
  return 'placeDate' in body
}

/** A document template (D-586): the print frame's parts. */
export function isDocument(template: { kind?: TemplateKind; channel: TemplateChannel | null }) {
  return template.kind === 'document' || template.channel === null
}

/** A text as the server stores it: uniform line endings, trimmed. */
export function normaliseText(value: string) {
  return value.replace(/\r\n?/g, '\n').trim()
}

/** The body as the server stores it: every text trimmed, list items kept in order. */
export function normaliseBody(body: TemplateBody): TemplateBody {
  if (isSignatureBody(body)) {
    return {
      placeDate: normaliseText(body.placeDate),
      acknowledgement: normaliseText(body.acknowledgement),
    }
  }
  if (!isEmailBody(body)) return { text: normaliseText(body.text) }
  return {
    subject: normaliseText(body.subject),
    heading: normaliseText(body.heading),
    paragraphs: body.paragraphs.map(normaliseText),
    actionLabel: body.actionLabel === null ? null : normaliseText(body.actionLabel),
    footnotes: body.footnotes.map(normaliseText),
  }
}

/** A copy the editor may change freely. */
export function cloneBody(body: TemplateBody): TemplateBody {
  if (isSignatureBody(body)) return { ...body }
  return isEmailBody(body)
    ? { ...body, paragraphs: [...body.paragraphs], footnotes: [...body.footnotes] }
    : { ...body }
}

/**
 * Every text of a body with its path, in reading order: `subject`,
 * `heading`, `paragraphs.0`…, `actionLabel`, `footnotes.0`…; `text` for
 * WhatsApp and the print footer; `placeDate`, `acknowledgement` for the
 * signature captions. A mail without a button has no `actionLabel` path.
 */
export function textsOf(body: TemplateBody): { path: string; value: string }[] {
  if (isSignatureBody(body)) {
    return [
      { path: 'placeDate', value: body.placeDate },
      { path: 'acknowledgement', value: body.acknowledgement },
    ]
  }
  if (!isEmailBody(body)) return [{ path: 'text', value: body.text }]
  return [
    { path: 'subject', value: body.subject },
    { path: 'heading', value: body.heading },
    ...body.paragraphs.map((value, index) => ({ path: `paragraphs.${index}`, value })),
    ...(body.actionLabel === null ? [] : [{ path: 'actionLabel', value: body.actionLabel }]),
    ...body.footnotes.map((value, index) => ({ path: `footnotes.${index}`, value })),
  ]
}

/** The text at a path, or null when the body has none there. */
export function textAt(body: TemplateBody, path: string): string | null {
  return textsOf(body).find((entry) => entry.path === path)?.value ?? null
}

/** The body with the text at `path` replaced. */
export function withText(body: TemplateBody, path: string, value: string): TemplateBody {
  if (isSignatureBody(body)) {
    if (path === 'placeDate') return { ...body, placeDate: value }
    if (path === 'acknowledgement') return { ...body, acknowledgement: value }
    return body
  }
  if (!isEmailBody(body)) return path === 'text' ? { text: value } : body
  const [part, at] = path.split('.')
  const index = Number(at)
  if (part === 'subject') return { ...body, subject: value }
  if (part === 'heading') return { ...body, heading: value }
  if (part === 'actionLabel') return { ...body, actionLabel: value }
  if (part === 'paragraphs' || part === 'footnotes') {
    const list = [...body[part]]
    if (!Number.isInteger(index) || index < 0 || index >= list.length) return body
    list[index] = value
    return { ...body, [part]: list }
  }
  return body
}

/** Adds an empty paragraph or closing note at the end. */
export function withItemAdded(body: EmailBody, part: 'paragraphs' | 'footnotes'): EmailBody {
  return { ...body, [part]: [...body[part], ''] }
}

/** Removes one paragraph or closing note. */
export function withItemRemoved(
  body: EmailBody,
  part: 'paragraphs' | 'footnotes',
  index: number
): EmailBody {
  return { ...body, [part]: body[part].filter((_, at) => at !== index) }
}

/** The well-formed `{nama_field}` names of a text, each once, in order of first use. */
export function fieldsOf(text: string): string[] {
  const names: string[] = []
  for (const match of text.matchAll(FIELD)) {
    if (!names.includes(match[1])) names.push(match[1])
  }
  return names
}

/** Whether a text has a brace that is not part of a well-formed `{nama_field}`. */
export function hasMalformedField(text: string) {
  return /[{}]/.test(text.replace(FIELD, ''))
}

/** What a local check found, before the words are put in (the page translates `rule`). */
export type LocalProblem =
  | { path: string; rule: 'empty' }
  | { path: string; rule: 'too_long'; count: number }
  | { path: string; rule: 'malformed_field' }
  | { path: string; rule: 'unknown_field'; names: string[] }
  | { path: null; rule: 'required_field'; names: string[] }
  | { path: null; rule: 'no_paragraph' }

/**
 * The checks the form runs before the server's (D-585): no empty text
 * (subject, heading, button label, WhatsApp text, any paragraph or
 * note), at most 2,000 characters per text, fields only from the
 * whitelist and well-formed, required fields (the button link) kept,
 * and a mail keeps at least one paragraph. The server runs these and the
 * D-563 copy checks again.
 */
export function localProblemsOf(body: TemplateBody, fields: readonly TemplateField[]) {
  const problems: LocalProblem[] = []
  const known = new Set(fields.map((field) => field.name))
  const used = new Set<string>()
  for (const { path, value } of textsOf(body)) {
    const text = normaliseText(value)
    if (text === '') problems.push({ path, rule: 'empty' })
    if (text.length > TEMPLATE_TEXT_MAX) {
      problems.push({ path, rule: 'too_long', count: text.length - TEMPLATE_TEXT_MAX })
    }
    if (hasMalformedField(text)) problems.push({ path, rule: 'malformed_field' })
    const names = fieldsOf(text)
    for (const name of names) used.add(name)
    const unknown = names.filter((name) => !known.has(name))
    if (unknown.length > 0) problems.push({ path, rule: 'unknown_field', names: unknown })
  }
  if (isEmailBody(body) && body.paragraphs.length === 0) {
    problems.push({ path: null, rule: 'no_paragraph' })
  }
  const missing = fields.filter((field) => field.required && !used.has(field.name))
  if (missing.length > 0) {
    problems.push({ path: null, rule: 'required_field', names: missing.map((field) => field.name) })
  }
  return problems
}

/** A text cut into fixed parts and fields, as chips with their labels (no record picked). */
export function segmentsOf(text: string, fields: readonly TemplateField[]): Segment[] {
  const labels = new Map(fields.map((field) => [field.name, field.label]))
  const segments: Segment[] = []
  let last = 0
  for (const match of text.matchAll(FIELD)) {
    const at = match.index ?? 0
    if (at > last) segments.push({ type: 'text', value: text.slice(last, at) })
    segments.push({ type: 'field', name: match[1], label: labels.get(match[1]) ?? match[1] })
    last = at + match[0].length
  }
  if (last < text.length) segments.push({ type: 'text', value: text.slice(last) })
  return segments
}

/** The chip preview of a whole body, by path, like `POST /templat/pratinjau` answers. */
export function localPreviewOf(body: TemplateBody, fields: readonly TemplateField[]) {
  const preview: Record<string, Segment[]> = {}
  for (const { path, value } of textsOf(body)) {
    preview[path] = segmentsOf(normaliseText(value), fields)
  }
  return preview
}

/** Two bodies say the same once stored. */
export function sameBody(a: TemplateBody, b: TemplateBody) {
  return JSON.stringify(normaliseBody(a)) === JSON.stringify(normaliseBody(b))
}

/**
 * Whether saving the draft would change anything here. A version whose
 * code default changed is written again even unchanged (D-583); with no
 * version at this level, the code default itself is no change.
 */
export function draftChanges(
  template: TemplateDetail,
  target: TemplateTarget,
  draft: TemplateBody
) {
  if (ownsVersion(template, target) && template.status === 'default_changed') return true
  return !sameBody(draft, template.currentBody)
}

type SourceOf = Pick<TemplateDetail, 'source'> & Partial<Pick<TemplateDetail, 'sourceRegionName'>>

/**
 * Whether this level holds its own version: Nasional for `global`, else
 * the Wilayah itself (a version inherited from a higher Wilayah is not its own).
 */
export function ownsVersion(template: SourceOf, target: TemplateTarget) {
  if (target.level === 'global') return template.source === 'national'
  return template.source === 'region' && !template.sourceRegionName
}

/** "Kembalikan ke bawaan" applies when this level holds its own version. */
export function canReset(template: SourceOf, target: TemplateTarget) {
  return ownsVersion(template, target)
}

/**
 * Puts `{name}` where the caret is (or over the selection) and returns
 * the new text and the caret after the field.
 */
export function insertField(text: string, start: number, end: number, name: string) {
  const from = Math.max(0, Math.min(start, text.length))
  const to = Math.max(from, Math.min(end, text.length))
  const field = `{${name}}`
  return { text: text.slice(0, from) + field + text.slice(to), caret: from + field.length }
}

/** The lang key of a template's name, as the server names it (package items carry only the key). */
export function templateNameOf(key: string) {
  return `configuration.templates.items.${key}.name`
}

/** The list URL for these filters (as the controller reads them). */
export function templatesHref(filters: Partial<TemplateFilters>) {
  const params = new URLSearchParams()
  // `message` is the controller's default, so it stays out of the URL.
  if (filters.kind && filters.kind !== 'message') params.set('kind', filters.kind)
  const q = filters.q?.trim()
  if (q) params.set('q', q)
  // The channel filter belongs to messages only.
  if (filters.channel && (!filters.kind || filters.kind === 'message')) {
    params.set('channel', filters.channel)
  }
  const query = params.toString()
  return query ? `${TEMPLATES_PATH}?${query}` : TEMPLATES_PATH
}

export function hasFilters(filters: Partial<TemplateFilters>) {
  return Boolean(filters.q?.trim() || filters.channel)
}

/** The console context of a target in the URL (`?konteks=wilayah-3319`, admin-panel.md §5). */
export function contextOf(target: Pick<TemplateTarget, 'level' | 'regionId'>) {
  return target.level === 'global' || target.regionId === null ? null : `wilayah-${target.regionId}`
}

/**
 * The editor URL of a template, Nasional or for one Wilayah. A template
 * that takes no Wilayah version (`regional` false, D-585) always opens
 * on Nasional.
 */
export function templateHref(
  key: string,
  target?: Pick<TemplateTarget, 'level' | 'regionId'>,
  regional = true
) {
  const path = `${TEMPLATES_PATH}/${encodeURIComponent(key)}`
  const context = target && regional ? contextOf(target) : null
  return context ? `${path}?konteks=${context}` : path
}

/**
 * The Wilayah marks of a list row: how many Wilayah set their own
 * version, and how many of those wait for a look because the code
 * default changed. Both 0 for a Nasional-only template (D-585).
 */
export function regionMarksOf(
  row: Pick<TemplateRow, 'regional' | 'regionOverrides' | 'regionFlagged'>
) {
  if (!row.regional) return { overrides: 0, flagged: 0 }
  return {
    overrides: Math.max(0, row.regionOverrides),
    flagged: Math.max(0, row.regionFlagged ?? 0),
  }
}

/**
 * The body of `POST /templat`: the target, the body as a JSON string
 * (or `reset: 1` back to the code default for this level), and the start
 * time (WIB `datetime-local`) when set.
 */
export function proposalOf(
  key: string,
  target: TemplateTarget,
  body: TemplateBody | null,
  startsAt = ''
) {
  return {
    key,
    level: target.level,
    ...(target.level !== 'global' && target.regionId !== null
      ? { region_id: target.regionId }
      : {}),
    ...(body === null ? { reset: 1 } : { body: JSON.stringify(normaliseBody(body)) }),
    ...(startsAt ? { starts_at: startsAt } : {}),
  }
}

/** A path's name for people: the lang key under `templates.paths.*` and its number from 1. */
export function pathLabelOf(path: string): { key: string; number: number | null } {
  const [part, at] = path.split('.')
  const index = at === undefined ? null : Number(at)
  const known = [
    'subject',
    'heading',
    'paragraphs',
    'actionLabel',
    'footnotes',
    'text',
    'placeDate',
    'acknowledgement',
  ]
  const name = known.includes(part) ? part : 'other'
  const keyName =
    name === 'actionLabel' ? 'action_label' : name === 'placeDate' ? 'place_date' : name
  return {
    key: `templates.paths.${keyName}`,
    number: index !== null && Number.isInteger(index) ? index + 1 : null,
  }
}

const PART_RANK: Record<string, number> = {
  text: 0,
  placeDate: 0,
  acknowledgement: 1,
  subject: 0,
  heading: 1,
  paragraphs: 2,
  actionLabel: 3,
  footnotes: 4,
}

/** Reading order of a path: part first, then the item number. */
function pathRank(path: string) {
  const [part, at] = path.split('.')
  return (PART_RANK[part] ?? 9) * 1000 + (at === undefined ? 0 : Number(at) || 0)
}

type BodyLike = unknown

function asBody(value: BodyLike): TemplateBody | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  if (typeof record.text === 'string') return { text: record.text }
  if (typeof record.placeDate === 'string' || typeof record.acknowledgement === 'string') {
    return {
      placeDate: typeof record.placeDate === 'string' ? record.placeDate : '',
      acknowledgement: typeof record.acknowledgement === 'string' ? record.acknowledgement : '',
    }
  }
  if (typeof record.subject !== 'string') return null
  const list = (items: unknown) =>
    Array.isArray(items) ? items.filter((item): item is string => typeof item === 'string') : []
  return {
    subject: record.subject,
    heading: typeof record.heading === 'string' ? record.heading : '',
    paragraphs: list(record.paragraphs),
    actionLabel: typeof record.actionLabel === 'string' ? record.actionLabel : null,
    footnotes: list(record.footnotes),
  }
}

/**
 * The texts that differ between two bodies, by path, for Ringkasan,
 * Persetujuan and Riwayat versi. A side that is not a body (null: the
 * code default) reads as null at every path; a path missing on one side
 * (a paragraph added or removed) is null there.
 */
export function bodyDiff(old: BodyLike, next: BodyLike) {
  const before = asBody(old)
  const after = asBody(next)
  const oldTexts = new Map(before ? textsOf(before).map((e) => [e.path, e.value]) : [])
  const newTexts = new Map(after ? textsOf(after).map((e) => [e.path, e.value]) : [])
  const order = [...new Set([...newTexts.keys(), ...oldTexts.keys()])].sort(
    (a, b) => pathRank(a) - pathRank(b)
  )
  return order
    .map((path) => ({
      path,
      old: oldTexts.get(path) ?? null,
      next: newTexts.get(path) ?? null,
    }))
    .filter((entry) => entry.old !== entry.next)
}
