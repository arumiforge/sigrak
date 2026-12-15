import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { texts } from '#configuration/texts'
import {
  bodyProblems,
  canonicalJson,
  invalidBodyProblem,
  parseBody,
  type TemplateBody,
  type TemplateProblem,
} from './body.js'
import {
  documentBodyProblems,
  documentDefaultHashOf,
  documentJson,
  documentRegistry,
  isSchoolLetterheadPath,
  LETTERHEAD_KEY,
  type DocumentBody,
  type LetterheadBody,
} from './documents.js'
import {
  documentInForce,
  documentVersionOf,
  retireDocument,
  writeDocumentVersion,
  type DocumentTarget,
} from './document_store.js'
import { defaultHashOf, templateRegistry } from './registry.js'
import {
  REGION_LEVELS,
  retireTemplate,
  templateInForce,
  templateVersionOf,
  writeTemplateVersion,
  type TemplateRegion,
  type TemplateStatus,
  type TemplateTarget as MessageTarget,
} from './store.js'

/**
 * The template subject of the change flow (RS-76 part a, D-585):
 * `{ subject: 'template', key, target, body | clear }`. The key names a
 * message template of the registry; the target is Nasional (`global`)
 * or one Wilayah (`province`, `regency`, `district` with its region);
 * the body is the channel's shape, a clear is "Kembalikan ke bawaan".
 * Only Tim SIGRAK proposes it, and anyone but Pemilik waits for Pemilik.
 *
 * Document templates (RS-76 part b, D-586) take the same subject: a
 * frame part (`print_frame.footer`, `print_frame.signature`) at Nasional
 * only, by Tim SIGRAK; a school's letterhead or signers
 * (`school_letterhead`, `school_signers`) at that school only, by its
 * operator or principal. The helpers below dispatch on the key, so the
 * change flow treats both kinds alike.
 */

/** Nasional, one Wilayah (message templates) or one school (its letterhead and signers). */
export type TemplateTarget = MessageTarget | { level: 'school'; schoolId: number }

/** Any template body: a message's or a document's. */
export type AnyTemplateBody = TemplateBody | DocumentBody

/** A key of either registry. */
export function isTemplateKey(key: unknown): key is string {
  return templateRegistry.has(key) || documentRegistry.has(key)
}

export function isDocumentKey(key: unknown): key is string {
  return documentRegistry.has(key)
}

export interface TemplateChangeInput {
  subject: 'template'
  key: string
  target: TemplateTarget
  /** The new body (the channel's shape); ignored when `clear` is set. */
  body?: unknown
  /** Retire the version at the target: the level above (or the code default) applies again. */
  clear?: boolean
  /** The target's version when the change was drafted. */
  baseVersion?: number
}

export function isTemplateInput(input: unknown): input is TemplateChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'template'
  )
}

/** The scope columns of a template target, as `setting_change_items` keeps them. */
export function templateColumnsOf(target: TemplateTarget) {
  return {
    level: target.level,
    region_id: target.level === 'global' || target.level === 'school' ? null : target.regionId,
    school_id: target.level === 'school' ? target.schoolId : null,
    user_id: null,
    staff_user_id: null,
  }
}

/** The target of stored item or version columns; null for a level a template never takes. */
export function templateTargetOf(columns: {
  level: string
  region_id: number | string | null
  school_id?: number | string | null
}): TemplateTarget | null {
  if (columns.level === 'school') {
    if (columns.school_id === null || columns.school_id === undefined) return null
    return columns.region_id === null || columns.region_id === undefined
      ? { level: 'school', schoolId: Number(columns.school_id) }
      : null
  }
  if (columns.school_id !== null && columns.school_id !== undefined) return null
  if (columns.level === 'global') return columns.region_id === null ? { level: 'global' } : null
  if (!(REGION_LEVELS as readonly string[]).includes(columns.level)) return null
  if (columns.region_id === null) return null
  return { level: columns.level as 'province', regionId: Number(columns.region_id) }
}

export type TemplateRefusal =
  'unknown_template' | 'level_not_allowed' | 'invalid_value' | 'copy_check'

/**
 * What the key, target and body allow, apart from rights: a key of the
 * registry, Nasional or (for a template sent on behalf of a school) a
 * Wilayah level with a region id, and (unless
 * the item clears) a body of the channel's shape that passes every
 * template rule. `problems` says which rules a body fails.
 */
export function templateStructuralRefusal(input: {
  key: unknown
  target: unknown
  body?: unknown
  clear?: boolean
}): { reason: TemplateRefusal; problems?: TemplateProblem[] } | null {
  if (documentRegistry.has(input.key))
    return documentStructuralRefusal({ ...input, key: input.key })
  if (!templateRegistry.has(input.key)) return { reason: 'unknown_template' }
  const target = input.target as { level?: unknown; regionId?: unknown } | null
  if (
    !target ||
    (target.level !== 'global' && !(REGION_LEVELS as readonly unknown[]).includes(target.level))
  ) {
    return { reason: 'level_not_allowed' }
  }
  // Only a template sent on behalf of one school takes a Wilayah version (D-585).
  if (target.level !== 'global' && !templateRegistry.get(input.key).regional) {
    return { reason: 'level_not_allowed' }
  }
  if (
    target.level !== 'global' &&
    (!Number.isSafeInteger(target.regionId) || (target.regionId as number) <= 0)
  ) {
    return { reason: 'invalid_value' }
  }
  if (input.clear) return null
  const problems = templateBodyProblems(input.key, input.body)
  return problems.length > 0 ? { reason: 'copy_check', problems } : null
}

/** A document template's target: Nasional for a frame part, one school for a school's (D-586). */
function documentStructuralRefusal(input: {
  key: string
  target: unknown
  body?: unknown
  clear?: boolean
}): { reason: TemplateRefusal; problems?: TemplateProblem[] } | null {
  const definition = documentRegistry.get(input.key)
  const target = input.target as { level?: unknown; schoolId?: unknown } | null
  const wanted = definition.scope === 'national' ? 'global' : 'school'
  if (!target || target.level !== wanted) return { reason: 'level_not_allowed' }
  if (
    wanted === 'school' &&
    (!Number.isSafeInteger(target.schoolId) || (target.schoolId as number) <= 0)
  ) {
    return { reason: 'invalid_value' }
  }
  if (input.clear) return null
  const problems = templateBodyProblems(input.key, input.body)
  if (problems.length > 0) return { reason: 'copy_check', problems }
  // A letterhead names a file of its own school only, whatever the body says.
  if (input.key === LETTERHEAD_KEY) {
    const file = (documentRegistry.get(LETTERHEAD_KEY).parse(input.body) as LetterheadBody).file
    if (!isSchoolLetterheadPath(file.path, target.schoolId as number)) {
      return { reason: 'invalid_value' }
    }
  }
  return null
}

/** Every problem of a body for a template (a shape that is not the channel's is `invalid_body`). */
export function templateBodyProblems(key: string, value: unknown): TemplateProblem[] {
  if (documentRegistry.has(key)) return documentBodyProblems(key, value)
  const definition = templateRegistry.get(key)
  const body = parseBody(definition.channel, value)
  if (!body) return [invalidBodyProblem()]
  return bodyProblems(body, definition)
}

/** The body of an input as stored (texts normalised), or the value as given when unreadable. */
export function normalisedBodyOf(key: string, value: unknown): AnyTemplateBody | unknown {
  if (documentRegistry.has(key)) return documentRegistry.get(key).parse(value) ?? value
  if (!templateRegistry.has(key)) return value
  return parseBody(templateRegistry.get(key).channel, value) ?? value
}

/* ----------------------------------------------------------------------
 * Either kind, by key
 * -------------------------------------------------------------------- */

/** The JSON two bodies are compared by. */
export function templateBodyJson(key: string, body: AnyTemplateBody) {
  return documentRegistry.has(key)
    ? documentJson(body as DocumentBody)
    : canonicalJson(body as TemplateBody)
}

/** Two bodies of a key say the same once stored. */
export function sameTemplateBody(key: string, a: AnyTemplateBody, b: AnyTemplateBody) {
  return templateBodyJson(key, a) === templateBodyJson(key, b)
}

/** sha256 of the lang-file default of a key (`default_hash`). */
export function templateDefaultHash(key: string) {
  return documentRegistry.has(key) ? documentDefaultHashOf(key) : defaultHashOf(key)
}

/** The code default of a key as it shows now (with the Nasional text overrides); null for a school's. */
export async function templateCodeDefault(key: string): Promise<AnyTemplateBody | null> {
  const t = await texts.translatorFor(null)
  return documentRegistry.has(key)
    ? documentRegistry.get(key).defaultBody(t)
    : templateRegistry.get(key).defaultBody(t)
}

const asDocumentTarget = (target: TemplateTarget) => target as DocumentTarget
const asMessageTarget = (target: TemplateTarget) => target as MessageTarget

/** The version of a target and its active row (`status`, `body`), for either kind. */
export async function templateVersionAt(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  forUpdate = false
): Promise<{
  version: number
  row: { status: TemplateStatus; body: AnyTemplateBody; version: number } | null
}> {
  return documentRegistry.has(key)
    ? documentVersionOf(client, key, asDocumentTarget(target), forUpdate)
    : templateVersionOf(client, key, asMessageTarget(target), forUpdate)
}

export type TemplateNowSource = 'default' | 'national' | 'region' | 'school' | 'none'

/** The body in force at a target (see `templateInForce`, `documentInForce`). */
export async function templateNow(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget
): Promise<{
  body: AnyTemplateBody | null
  source: TemplateNowSource
  own: { status: TemplateStatus; body: AnyTemplateBody; version: number } | null
  sourceRegion: TemplateRegion | null
  above: AnyTemplateBody | null
}> {
  const codeDefault = await templateCodeDefault(key)
  if (documentRegistry.has(key)) {
    const now = await documentInForce(
      client,
      key,
      asDocumentTarget(target),
      codeDefault as DocumentBody | null
    )
    return { ...now, sourceRegion: null }
  }
  return templateInForce(client, key, asMessageTarget(target), codeDefault as TemplateBody)
}

/** Retires the active version at a target (the reset). */
export async function retireTemplateAt(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget
) {
  if (documentRegistry.has(key)) await retireDocument(client, key, asDocumentTarget(target))
  else await retireTemplate(client, key, asMessageTarget(target))
}

/** Saves a new version at a target. */
export async function writeTemplateAt(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  change: {
    body: AnyTemplateBody
    version: number
    defaultHash: string
    requestId: number
    staffId: number | null
    userId: number | null
  }
) {
  if (documentRegistry.has(key)) {
    await writeDocumentVersion(client, key, asDocumentTarget(target), {
      ...change,
      body: change.body as DocumentBody,
    })
  } else {
    await writeTemplateVersion(client, key, asMessageTarget(target), {
      ...change,
      body: change.body as TemplateBody,
    })
  }
}
