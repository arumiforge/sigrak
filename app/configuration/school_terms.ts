import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import { areaForHost } from '#config/hosts'
import { staffReadTransaction, tenantTransaction } from '#tenancy/tenant_transaction'
import { SCHOOL_LEVELS } from '../levels/school_levels.js'
import { UnknownLevelError } from '../curriculum/policy/policy_profile_resolver.js'
import {
  currentYear,
  suggestedDates,
  yearName,
  yearsOfSchool,
  type YearDates,
} from '../school_year/academic_years.js'
import AcademicYear from '../school_year/models/academic_year.js'
import { ClassSubjects, schoolPolicyInput } from '../school_year/class_subjects.js'
import type { SchoolMember } from './changes.js'
import { MAX_PREVIEW_KEYS, PREVIEW_MINUTES } from './text_preview.js'
import {
  TERM_PREFIX,
  defaultTextOf,
  isTermKey,
  normaliseText,
  placeholdersInOrder,
  termKeys,
  textCopyProblems,
  textStatusOf,
  type StoredOverride,
  type TextStatus,
} from './texts.js'

/**
 * Istilah in Pengaturan sekolah (RS-75 part c, D-581, D-584): the
 * school's view of every term the registry marks, and the member's own
 * preview of a draft term on the app pages.
 *
 * A term resolves as the school's active override → the active Nasional
 * override → the Profil Jenjang term → the lang file (D-581). The
 * profile term is the one of the school's own level for the current
 * school year; it only stands for that level's key.
 *
 * Preview (D-584, same rules as the console's, D-583): a draft term that
 * passed the checks sits in the member's own session for 15 minutes,
 * bound to the user and the school, and shows on every app page that
 * user opens at that school (the `messages` prop and `texts.termFor`),
 * also after a role switch there, while the user still holds an active
 * operator or principal membership at the school. Nobody else sees it;
 * nothing is written to the database.
 */

/** Where the term people read comes from, top of the chain first. */
export type TermSource = 'school' | 'national' | 'profile' | 'default'

export interface SchoolTermRow {
  /** The lang key, `common.terms.homeroom_teacher.sd`. */
  key: string
  /** The Profil Jenjang term for the school's own level, else the lang-file text. */
  defaultText: string
  /** The active Nasional override, or null. */
  nationalText: string | null
  /** The school's own override (also when not active), or null. */
  schoolText: string | null
  /** The text people of this school read now, and where it comes from. */
  inForce: { text: string; source: TermSource }
  /** The school override's state; null without one. */
  status: TextStatus | null
  /** The `{placeholder}` names of the default, in order of first use. */
  placeholders: string[]
  /** An open request (waiting or scheduled) holding this key at the school, or null. */
  pendingRequestId: number | null
}

/**
 * The school's level and its Profil Jenjang terms, key → text: the term
 * of its own level for the current school year among `years` (else the
 * year that holds today). `level` is null when the level has no profile.
 */
async function levelOf(
  schoolId: number,
  years: readonly (YearDates & { name: string })[]
): Promise<SchoolLevelTerms> {
  const school = await schoolPolicyInput(schoolId)
  const schoolYear = currentYear([...years])?.name ?? yearName(suggestedDates(null).startsOn)
  try {
    const policy = await new ClassSubjects().policy(school, schoolYear)
    const term = policy.profile.data.homeroom_teacher_term
    const profileTerms: Record<string, string> =
      typeof term !== 'string' || term.trim() === ''
        ? {}
        : { [`${TERM_PREFIX}homeroom_teacher.${policy.level}`]: term }
    return { level: policy.level, profileTerms }
  } catch (error) {
    if (error instanceof UnknownLevelError) return { level: null, profileTerms: {} }
    throw error
  }
}

export interface SchoolLevelTerms {
  /** The level whose Profil Jenjang applies; null when the level has none. */
  level: string | null
  /** The Profil Jenjang terms, key → text. */
  profileTerms: Record<string, string>
}

/**
 * `levelOf` for the console (D-590): the school's years read as
 * read-only staff, so a Sekolah context sees the same level and profile
 * terms as the school's own Istilah group.
 */
export async function schoolLevelTermsForStaff(schoolId: number): Promise<SchoolLevelTerms> {
  const years = await staffReadTransaction((client) =>
    AcademicYear.query({ client }).where('school_id', schoolId).orderBy('starts_on', 'asc')
  )
  return levelOf(schoolId, years)
}

/**
 * `levelOf` for the member's own school, read under RLS in the member's
 * tenant transaction (the same level `schoolTerms` lists the terms of).
 */
export function memberLevelTerms(member: SchoolMember): Promise<SchoolLevelTerms> {
  return tenantTransaction(async () => levelOf(member.schoolId, await yearsOfSchool()), {
    schoolId: member.schoolId,
    userId: member.userId,
  })
}

/**
 * The registry terms a school of `level` reads: a level-bound term
 * (`common.terms.<name>.<level>`) only for its own level, a term without
 * a level suffix always. Every key when the level is unknown (null), so
 * the school can still see and set them.
 */
export function termKeysForLevel(keys: readonly string[], level: string | null): string[] {
  if (level === null) return [...keys]
  const suffixOf = (key: string) => key.slice(key.lastIndexOf('.') + 1)
  return keys.filter((key) => {
    const suffix = suffixOf(key)
    return !(SCHOOL_LEVELS as readonly string[]).includes(suffix) || suffix === level
  })
}

/**
 * Every registry term with its texts at the member's school, read under
 * RLS in the member's tenant transaction.
 */
export async function schoolTerms(member: SchoolMember): Promise<SchoolTermRow[]> {
  if (termKeys().length === 0) return []
  return tenantTransaction(
    async (client) => {
      const { level, profileTerms: profile } = await levelOf(member.schoolId, await yearsOfSchool())
      const keys = termKeysForLevel(termKeys(), level)
      const rows = (await client
        .from('text_overrides')
        .whereIn('lang_key', keys)
        .where((query) => {
          query.whereNull('school_id').orWhere('school_id', member.schoolId)
        })
        .select('lang_key', 'school_id', 'value', 'default_hash')) as StoredOverride[]
      const open = (await client
        .from('setting_change_items as i')
        .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
        .where({
          'i.is_open': true,
          'i.subject_kind': 'text',
          'i.level': 'school',
          'i.school_id': member.schoolId,
        })
        .whereIn('i.subject_key', keys)
        .orderBy('r.id', 'asc')
        .select('i.subject_key', 'r.id')) as { subject_key: string; id: number | string }[]

      return keys.map((key) => {
        const national = rows.find((row) => row.lang_key === key && row.school_id === null)
        const own = rows.find((row) => row.lang_key === key && row.school_id !== null)
        const nationalText = national && textStatusOf(national) === 'active' ? national.value : null
        const status = own ? textStatusOf(own) : null
        const fileText = defaultTextOf(key) ?? ''
        const profileText = profile[key] ?? null
        const inForce: SchoolTermRow['inForce'] =
          own && status === 'active'
            ? { text: own.value, source: 'school' }
            : nationalText !== null
              ? { text: nationalText, source: 'national' }
              : profileText !== null
                ? { text: profileText, source: 'profile' }
                : { text: fileText, source: 'default' }
        const pending = open.find((item) => item.subject_key === key)
        return {
          key,
          defaultText: profileText ?? fileText,
          nationalText,
          schoolText: own?.value ?? null,
          inForce,
          status,
          placeholders: placeholdersInOrder(fileText),
          pendingRequestId: pending ? Number(pending.id) : null,
        }
      })
    },
    { schoolId: member.schoolId, userId: member.userId }
  )
}

/* ----------------------------------------------------------------------
 * Checks
 * -------------------------------------------------------------------- */

/**
 * Why a key is not a school term: `unknown_text` when the lang files
 * do not hold it, `not_term` when the registry does not mark it; null
 * for a term key.
 */
export function termKeyRefusal(key: string): 'unknown_text' | 'not_term' | null {
  if (isTermKey(key)) return null
  return defaultTextOf(key) === null ? 'unknown_text' : 'not_term'
}

/** A draft term when the key is a term and the text passes every check, else null. */
export function checkedTerm(key: unknown, value: unknown) {
  if (typeof key !== 'string' || !isTermKey(key)) return null
  const text = normaliseText(value)
  if (typeof text !== 'string' || text === '') return null
  return textCopyProblems(key, text).length === 0 ? { key, text } : null
}

/* ----------------------------------------------------------------------
 * The member's preview (session)
 * -------------------------------------------------------------------- */

export const SCHOOL_PREVIEW_SESSION_KEY = 'schoolTextPreview'
const PREVIEW_MS = PREVIEW_MINUTES * 60_000

export interface SchoolPreview {
  schoolId: number
  userId: number
  texts: Record<string, string>
  /** Epoch milliseconds. */
  expiresAt: number
}

function storedPreview(ctx: HttpContext, schoolId: number, userId: number): SchoolPreview | null {
  const stored = ctx.session.get(SCHOOL_PREVIEW_SESSION_KEY) as SchoolPreview | undefined
  if (!stored || typeof stored !== 'object') return null
  if (stored.schoolId !== schoolId || stored.userId !== userId) return null
  if (typeof stored.expiresAt !== 'number' || stored.expiresAt <= Date.now()) return null
  if (!stored.texts || typeof stored.texts !== 'object') return null
  return stored
}

/**
 * Adds a checked draft term to the member's preview and starts its 15
 * minutes again; null (nothing stored) when the preview already holds
 * `MAX_PREVIEW_KEYS` other texts.
 */
export function putSchoolPreview(
  ctx: HttpContext,
  member: SchoolMember,
  key: string,
  text: string
) {
  const current = storedPreview(ctx, member.schoolId, member.userId)
  const texts = { ...(current?.texts ?? {}), [key]: text }
  if (Object.keys(texts).length > MAX_PREVIEW_KEYS) return null
  const preview: SchoolPreview = {
    schoolId: member.schoolId,
    userId: member.userId,
    texts,
    expiresAt: Date.now() + PREVIEW_MS,
  }
  ctx.session.put(SCHOOL_PREVIEW_SESSION_KEY, preview)
  return preview
}

export function endSchoolPreview(ctx: HttpContext) {
  ctx.session.forget(SCHOOL_PREVIEW_SESSION_KEY)
}

/** Whether the user still holds an active operator or principal membership at the school. */
async function mayStillPreview(schoolId: number, userId: number, role: string) {
  if (role === 'operator' || role === 'principal') return true
  const row = await tenantTransaction(
    (client) =>
      client
        .from('school_memberships')
        .where({ school_id: schoolId, user_id: userId, status: 'active' })
        .whereIn('role', ['operator', 'principal'])
        .select('id')
        .first(),
    { schoolId, userId }
  )
  return Boolean(row)
}

const answered = new WeakMap<object, Promise<SchoolPreview | null>>()

/**
 * The running preview of the signed-in member on app., for the school
 * of the active membership, with each draft checked again (a default
 * may have changed meanwhile); null elsewhere, when it ran out, belongs
 * to another user or school, or the user no longer holds the right.
 * Answered once per request.
 */
export function schoolPreviewOf(ctx: Partial<HttpContext>): Promise<SchoolPreview | null> {
  const known = answered.get(ctx)
  if (known) return known
  const { request, session, membership } = ctx
  if (!session || !request || !membership || areaForHost(request.hostname()) !== 'app') {
    // Not memoised: the membership is set later in the request.
    return Promise.resolve(null)
  }
  const work = (async () => {
    const stored = storedPreview(ctx as HttpContext, membership.schoolId, membership.userId)
    if (!stored) return null
    try {
      if (!(await mayStillPreview(membership.schoolId, membership.userId, membership.role))) {
        return null
      }
    } catch (error) {
      // A read error never shows a draft; the page itself goes on.
      logger.warn({ err: error }, 'School text preview right check failed')
      return null
    }
    const texts: Record<string, string> = {}
    for (const [key, value] of Object.entries(stored.texts)) {
      const draft = checkedTerm(key, value)
      if (draft) texts[key] = draft.text
    }
    if (Object.keys(texts).length === 0) return null
    return { ...stored, texts }
  })()
  answered.set(ctx, work)
  return work
}

/**
 * Whether the member may open a page that shows a term (D-584): today
 * only Kelas, which is the operator's (its class list and class pages
 * name the homeroom teacher term). The principal's pages (the app home
 * opens Kalender) show none, so the principal gets no preview.
 */
export function mayPreviewTerms(member: SchoolMember) {
  return member.role === 'operator'
}

/** Where "Lihat di layar asli" opens; null when no page the member may open shows a term. */
export function schoolPreviewPath(member: SchoolMember) {
  return mayPreviewTerms(member) ? '/kelas' : null
}
