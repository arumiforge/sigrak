import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import { loadStaffAccess, hasRole } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { textChangeRefusal } from './changes.js'
import {
  schoolLevelTermsForStaff,
  termKeysForLevel,
  type SchoolLevelTerms,
} from './school_terms.js'
import {
  sourceView,
  type ResolvedContext,
  type SourceView,
  type Translate,
} from './shared/console_context.js'
import type { TextRow } from './text_console.js'
import {
  defaultTextOf,
  isTermKey,
  termKeys,
  textOverridesOf,
  type TextStatus,
  type TextTarget,
} from './texts.js'

/**
 * Teks dan istilah per console context (RS-83 part b, D-590).
 *
 * - Nasional: every text is edited at the page level (`texts.manage`
 *   over every school); the rows carry the open request on the key.
 * - Wilayah: texts have no region level, so every row is read-only
 *   (`no_region_level`) with the text Nasional gives.
 * - Sekolah: the school's terms for its own level (the keys of the
 *   group Istilah in Pengaturan sekolah, `termKeysForLevel`; every term
 *   when the level has no Profil Jenjang) are edited at that school
 *   through the change flow, when the change flow's text right passes
 *   (a dry run of the same rule) and no open request holds the key at
 *   the school (Pemilik excepted, whose change replaces it). Every
 *   other text is read-only: `other_level` for a term of another
 *   level, `national_only` for the rest.
 *
 * A term at a school resolves as the school's active override → the
 * active Nasional override → the Profil Jenjang term → the lang file
 * (D-581); `parent*` is what applies after "Kembalikan ke nilai
 * turunan" at the school.
 */

export type TextContextReason =
  'national_only' | 'no_region_level' | 'other_level' | 'pending' | 'no_power' | 'out_of_scope'

/** Where a text after a reset at the context comes from. */
export type TextParentLevel = 'national' | 'profile' | 'default'

export interface TextContextFields {
  contextText: string | null
  contextSource: SourceView
  contextEditable: boolean
  contextReason: TextContextReason | null
  /** The school's own override (any status); null outside a Sekolah or without one. */
  schoolText: string | null
  schoolStatus: TextStatus | null
  /** What applies after a reset at the context. */
  parentText: string
  parentSource: SourceView
  parentLevel: TextParentLevel
  /** An open request (waiting or scheduled) on the key at the context's target. */
  pendingRequestId: number | null
}

/**
 * The open text items on `keys` at a target (`schoolId` null for
 * Nasional), key → the oldest request's id.
 */
export async function openTextRequests(
  client: QueryClientContract,
  keys: readonly string[],
  schoolId: number | null
): Promise<Map<string, number>> {
  if (keys.length === 0) return new Map()
  const query = client
    .from('setting_change_items as i')
    .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
    .where({ 'i.is_open': true, 'i.subject_kind': 'text' })
    .whereIn('i.subject_key', [...keys])
    .orderBy('r.id', 'asc')
    .select('i.subject_key', 'r.id')
  if (schoolId === null) query.whereNull('i.school_id')
  else query.where({ 'i.level': 'school', 'i.school_id': schoolId })
  const rows = (await query) as { subject_key: string; id: number | string }[]
  const out = new Map<string, number>()
  for (const row of rows) if (!out.has(row.subject_key)) out.set(row.subject_key, Number(row.id))
  return out
}

/** The term keys a school reads for its level (every term when the level has no profile). */
export function schoolTermKeys(levelTerms: SchoolLevelTerms) {
  return new Set(termKeysForLevel(termKeys(), levelTerms.level))
}

/**
 * Why a key may not be set at this school, apart from rights and the
 * open request: `unknown_text`, `not_term`, or `text_other_level` for a
 * term of another level; null for one of the school's terms.
 */
export function schoolKeyRefusal(
  key: string,
  levelTerms: SchoolLevelTerms
): 'unknown_text' | 'not_term' | 'text_other_level' | null {
  if (defaultTextOf(key) === null) return 'unknown_text'
  if (!isTermKey(key)) return 'not_term'
  return schoolTermKeys(levelTerms).has(key) ? null : 'text_other_level'
}

/** The school's level and profile terms for a Sekolah context. */
export function levelTermsOf(context: ResolvedContext) {
  if (context.schoolId === null) throw new Error('Not a Sekolah context')
  return schoolLevelTermsForStaff(context.schoolId)
}

/** Whether an open request at the school holds `key` (Pemilik is never held back). */
export async function textHeldAtSchool(staff: StaffUser, key: string, schoolId: number) {
  if (hasRole(staff, 'owner')) return false
  const open = await staffReadTransaction((client) => openTextRequests(client, [key], schoolId))
  return open.has(key)
}

/**
 * The per-context fields of the listed rows (`rows` is the page shown,
 * at most 50). Staff access is loaded here; `mayManageNational` is the
 * page-level Nasional right (`mayManageTexts`).
 */
export async function textContextFields(
  staff: StaffUser,
  context: ResolvedContext,
  t: Translate,
  rows: readonly TextRow[],
  mayManageNational: boolean
): Promise<Map<string, TextContextFields>> {
  const out = new Map<string, TextContextFields>()
  const owner = hasRole(staff, 'owner')
  const keys = rows.map((row) => row.key)
  const national = (row: TextRow) =>
    row.globalText !== null && row.status === 'active' ? row.globalText : null
  const defaultView = sourceView(context, t, 'default')
  const nationalView = sourceView(context, t, 'national')
  const profileView: SourceView = {
    ...defaultView,
    label: t('console_context.source.follows', { name: t('school_terms.source.profile') }),
  }

  if (context.parsed.kind === 'global') {
    const open = await staffReadTransaction((client) => openTextRequests(client, keys, null))
    for (const row of rows) {
      const pending = open.get(row.key) ?? null
      const reason: TextContextReason | null = !mayManageNational
        ? 'no_power'
        : pending !== null && !owner
          ? 'pending'
          : null
      const inForce = national(row)
      out.set(row.key, {
        contextText: inForce ?? row.defaultText,
        contextSource: inForce !== null ? nationalView : defaultView,
        contextEditable: reason === null,
        contextReason: reason,
        schoolText: null,
        schoolStatus: null,
        parentText: row.defaultText ?? '',
        parentSource: defaultView,
        parentLevel: 'default',
        pendingRequestId: pending,
      })
    }
    return out
  }

  if (context.parsed.kind === 'region' || context.schoolId === null) {
    for (const row of rows) {
      const inForce = national(row)
      out.set(row.key, {
        contextText: inForce ?? row.defaultText,
        contextSource: inForce !== null ? nationalView : defaultView,
        contextEditable: false,
        contextReason: 'no_region_level',
        schoolText: null,
        schoolStatus: null,
        parentText: inForce ?? row.defaultText ?? '',
        parentSource: inForce !== null ? nationalView : defaultView,
        parentLevel: inForce !== null ? 'national' : 'default',
        pendingRequestId: null,
      })
    }
    return out
  }

  const schoolId = context.schoolId
  const levelTerms = await levelTermsOf(context)
  const ownTerms = schoolTermKeys(levelTerms)
  const { overrides, open } = await staffReadTransaction(async (client) => ({
    overrides: await textOverridesOf(client, schoolId),
    open: await openTextRequests(client, keys, schoolId),
  }))
  const schoolRows = new Map(overrides.map((row) => [row.key, row]))
  const target: TextTarget = { level: 'school', schoolId }
  // The right does not depend on the key (texts.manage within the school's scope).
  let right: Awaited<ReturnType<typeof textChangeRefusal>> | undefined
  const rightAt = async (key: string) => {
    if (right === undefined) {
      await loadStaffAccess(staff)
      right = await textChangeRefusal({ kind: 'staff', staff }, key, target)
    }
    return right
  }
  const schoolView = sourceView(context, t, 'school')
  for (const row of rows) {
    const own = schoolRows.get(row.key) ?? null
    const inNational = national(row)
    const profileText = levelTerms.profileTerms[row.key] ?? null
    const parent =
      inNational !== null
        ? { text: inNational, source: nationalView, level: 'national' as const }
        : profileText !== null && row.isTerm
          ? { text: profileText, source: profileView, level: 'profile' as const }
          : { text: row.defaultText ?? '', source: defaultView, level: 'default' as const }
    const pending = open.get(row.key) ?? null
    let reason: TextContextReason | null
    if (!row.isTerm || row.defaultText === null) reason = 'national_only'
    else if (!ownTerms.has(row.key)) reason = 'other_level'
    else {
      const refusal = await rightAt(row.key)
      reason =
        refusal === 'out_of_scope'
          ? 'out_of_scope'
          : refusal !== null
            ? 'no_power'
            : pending !== null && !owner
              ? 'pending'
              : null
    }
    const active = own !== null && own.status === 'active'
    out.set(row.key, {
      contextText: active ? own.value : parent.text,
      contextSource: active ? schoolView : parent.source,
      contextEditable: reason === null,
      contextReason: reason,
      schoolText: own?.value ?? null,
      schoolStatus: own?.status ?? null,
      parentText: parent.text,
      parentSource: parent.source,
      parentLevel: parent.level,
      pendingRequestId: pending,
    })
  }
  return out
}
