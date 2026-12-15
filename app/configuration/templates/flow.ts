import {
  bodyProblems,
  invalidBodyProblem,
  parseBody,
  type TemplateBody,
  type TemplateProblem,
} from './body.js'
import { templateRegistry } from './registry.js'
import { REGION_LEVELS, type TemplateTarget } from './store.js'

/**
 * The template subject of the change flow (RS-76 part a, D-585):
 * `{ subject: 'template', key, target, body | clear }`. The key names a
 * message template of the registry; the target is Nasional (`global`)
 * or one Wilayah (`province`, `regency`, `district` with its region);
 * the body is the channel's shape, a clear is "Kembalikan ke bawaan".
 * Only Tim SIGRAK proposes it, and anyone but Pemilik waits for Pemilik.
 */

export type { TemplateTarget } from './store.js'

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
    region_id: target.level === 'global' ? null : target.regionId,
    school_id: null,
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

/** Every problem of a body for a template (a shape that is not the channel's is `invalid_body`). */
export function templateBodyProblems(key: string, value: unknown): TemplateProblem[] {
  const definition = templateRegistry.get(key)
  const body = parseBody(definition.channel, value)
  if (!body) return [invalidBodyProblem()]
  return bodyProblems(body, definition)
}

/** The body of an input as stored (texts normalised), or the value as given when unreadable. */
export function normalisedBodyOf(key: string, value: unknown): TemplateBody | unknown {
  if (!templateRegistry.has(key)) return value
  return parseBody(templateRegistry.get(key).channel, value) ?? value
}
