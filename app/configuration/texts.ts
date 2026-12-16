import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import logger from '@adonisjs/core/services/logger'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { checkCopy, MAX_TEXT_LENGTH, type CopyProblem } from '#services/i18n/copy_checks'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * Text and term overrides (RS-75 part a, D-558, D-563, D-568, D-581;
 * docs/drafts/configuration-model.md §14, §16, §18 Texts).
 *
 * An override replaces one lang-file text (`resources/lang/id`) for
 * every school (Global, `school_id` null) or, for keys the registry
 * marks `term`, for one school. Rows live in `text_overrides` with the
 * sha256 of the lang-file text they were written for (`default_hash`);
 * they change only through the change flow (`changes.ts`, subject
 * `text`).
 *
 * Status (D-581): `active` when the key still exists and its default is
 * the one the override was written for; `default_changed` ("Teks bawaan
 * berubah") when the default changed since; `orphaned` ("Tidak dipakai
 * lagi") when the key is gone, or a school row's key is no longer a
 * term. Only `active` overrides apply.
 *
 * Reads and cache (§16): Global rows are visible to every connection
 * (row-level security); a school's rows are read where RLS shows them
 * (the open staff transaction, the school's own tenant transaction, or a
 * short tenant transaction for it opened here). The active overrides are
 * kept per process: Global on the `texts` stamp, a school's (Global and
 * its own merged) on `texts` and `texts:school:<id>`. Within the TTL
 * (30 s) they are reused; after it one stamps query decides whether to
 * reload. A change applied on this process clears the cache at once. A
 * database error keeps the last value (else none) with a warning;
 * inside an open transaction it is thrown, since Postgres aborted it.
 */

/** The locale overrides apply to: the UI is Indonesian only. */
export const TEXT_LOCALE = 'id'

/** Where term keys live; row-level security requires it for school rows. */
export const TERM_PREFIX = 'common.terms.'

/**
 * The registry of keys a school may override (`term`, D-581). Each
 * entry is a key prefix under `common.terms.`; a key matches when it
 * starts with it and exists in the lang files.
 */
export const TERM_REGISTRY: readonly { prefix: string; kind: 'term' }[] = [
  { prefix: `${TERM_PREFIX}homeroom_teacher.`, kind: 'term' },
]

/** The longest lang key a row takes (`text_overrides.lang_key`). */
export const MAX_KEY_LENGTH = 120

/** The shape the table's key check takes. */
const KEY_SHAPE = /^[a-z][a-z0-9_]*(\.[A-Za-z0-9_]+)+$/

export type TextStatus = 'active' | 'default_changed' | 'orphaned'

export type TextTarget = { level: 'global' } | { level: 'school'; schoolId: number }

/** One text item of a change (`subject: 'text'`, key = lang key). */
export interface TextChangeInput {
  subject: 'text'
  key: string
  target: TextTarget
  /** The new text; ignored when `clear` is set. */
  value?: string
  /** Remove the override: the text above (Global, then the file) applies again. */
  clear?: boolean
  /** The target's version when the change was drafted. */
  baseVersion?: number
}

export function isTextInput(input: unknown): input is TextChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'text'
  )
}

/** The scope columns of a text target, as `setting_change_items` keeps them. */
export function textColumnsOf(target: TextTarget) {
  return {
    level: target.level,
    region_id: null,
    school_id: target.level === 'school' ? target.schoolId : null,
    user_id: null,
    staff_user_id: null,
  }
}

/* ----------------------------------------------------------------------
 * Defaults, terms and status
 * -------------------------------------------------------------------- */

/** Every lang-file text of the text locale, flat (`common.terms.homeroom_teacher.sd`). */
export function textDefaults(): Readonly<Record<string, string>> {
  return i18nManager.getTranslationsFor(TEXT_LOCALE)
}

/** The lang-file text of a key, or null when the key does not exist (or is not a text). */
export function defaultTextOf(key: string): string | null {
  const value = textDefaults()[key]
  return typeof value === 'string' ? value : null
}

/**
 * Validation messages are read on the server only (VineJS messages
 * provider) and never reach the browser; they take no overrides either.
 */
export const VALIDATION_NAMESPACE = 'validation'
export const SERVER_ONLY_NAMESPACES: ReadonlySet<string> = new Set([VALIDATION_NAMESPACE])

/** A key of a server-only namespace: never listed, never overridden. */
export function isServerOnlyKey(key: string) {
  return SERVER_ONLY_NAMESPACES.has(key.split('.', 1)[0])
}

/** sha256 of a lang-file text, hex (`text_overrides.default_hash`). */
export function hashOf(text: string) {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

/** A key of the right shape and length; says nothing about the lang files. */
export function isTextKeyShape(key: unknown): key is string {
  return typeof key === 'string' && key.length <= MAX_KEY_LENGTH && KEY_SHAPE.test(key)
}

/** The `{name}` placeholders of a text, once each, in order of first use. */
export function placeholdersInOrder(text: string) {
  const names: string[] = []
  for (const match of text.matchAll(/\{(\w+)\}/g)) {
    if (!names.includes(match[1])) names.push(match[1])
  }
  return names
}

/** A key the registry marks `term` that exists in the lang files. */
export function isTermKey(key: string) {
  return (
    key.startsWith(TERM_PREFIX) &&
    TERM_REGISTRY.some(
      (entry) => key.startsWith(entry.prefix) && key.length > entry.prefix.length
    ) &&
    defaultTextOf(key) !== null
  )
}

/** Every term key, sorted (for the school's Istilah page). */
export function termKeys() {
  return Object.keys(textDefaults())
    .filter((key) => isTermKey(key))
    .sort()
}

export interface StoredOverride {
  lang_key: string
  school_id: number | string | null
  value: string
  default_hash: string
}

/** The status of a stored override against the lang files now (D-581). */
export function textStatusOf(
  row: Pick<StoredOverride, 'lang_key' | 'school_id' | 'default_hash'>
): TextStatus {
  const text = defaultTextOf(row.lang_key)
  if (text === null) return 'orphaned'
  if (row.school_id !== null && !isTermKey(row.lang_key)) return 'orphaned'
  return hashOf(text) === row.default_hash ? 'active' : 'default_changed'
}

/* ----------------------------------------------------------------------
 * Checks (used by the change flow on propose, approve and apply)
 * -------------------------------------------------------------------- */

export type TextRefusal = 'unknown_text' | 'level_not_allowed' | 'not_term' | 'invalid_value'

/**
 * What the key, target and value shape allow, apart from rights and the
 * copy rules: a known key outside the server-only namespaces, a Global
 * or school target, a term key at school level, and a string value
 * unless the item clears. A key no longer in the lang files (an
 * orphaned override, D-583) only takes a clear, at Global or at a
 * school (a school term whose key is gone); so does a school's key that
 * is no longer a term ("Tidak dipakai lagi"). Whether there is an
 * override to clear is the summary's `no_change`.
 */
export function textStructuralRefusal(input: {
  key: unknown
  target: unknown
  value?: unknown
  clear?: boolean
}): TextRefusal | null {
  if (!isTextKeyShape(input.key) || isServerOnlyKey(input.key)) return 'unknown_text'
  const target = input.target as { level?: unknown; schoolId?: unknown } | null
  // A key gone from the lang files only takes a clear of the override left behind.
  const gone = defaultTextOf(input.key) === null
  if (gone && !(input.clear && (target?.level === 'global' || target?.level === 'school'))) {
    return 'unknown_text'
  }
  if (!target || (target.level !== 'global' && target.level !== 'school')) {
    return 'level_not_allowed'
  }
  if (target.level === 'school') {
    if (!Number.isSafeInteger(target.schoolId) || (target.schoolId as number) <= 0) {
      return 'invalid_value'
    }
    // A clear removes the school's override of a key that is no longer a term (D-583).
    if (!gone && !input.clear && !isTermKey(input.key)) return 'not_term'
  }
  if (!input.clear && typeof input.value !== 'string') return 'invalid_value'
  return null
}

/** The copy rules for a new text of `key` (none for a clear). */
export function textCopyProblems(key: string, value: string): CopyProblem[] {
  const defaultText = defaultTextOf(key)
  return checkCopy(value, key, {
    defaultText: defaultText ?? undefined,
    maxLength: MAX_TEXT_LENGTH,
  })
}

/** A text as the flow keeps it: line ends unified and outer spaces trimmed. */
export function normaliseText(value: unknown) {
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : value
}

/* ----------------------------------------------------------------------
 * Rows, versions and writes (inside the change flow's transaction)
 * -------------------------------------------------------------------- */

interface OverrideRow extends StoredOverride {
  version: number
}

function whereScope(query: any, schoolId: number | null) {
  return schoolId === null ? query.whereNull('school_id') : query.where('school_id', schoolId)
}

/**
 * The version of a target: the row's version, else the last history
 * version, else 0 (kept rising across a reset, like settings).
 */
export async function textVersionOf(
  client: QueryClientContract,
  key: string,
  schoolId: number | null,
  forUpdate = false
): Promise<{ version: number; row: OverrideRow | null }> {
  const query = whereScope(client.from('text_overrides').where('lang_key', key), schoolId).select(
    'lang_key',
    'school_id',
    'value',
    'default_hash',
    'version'
  )
  if (forUpdate) query.forUpdate()
  const row = (await query.first()) as OverrideRow | undefined
  if (row) return { version: Number(row.version), row }
  const history = (await whereScope(
    client.from('config_versions').where({
      subject_kind: 'text',
      subject_key: key,
      level: schoolId === null ? 'global' : 'school',
    }),
    schoolId
  )
    .max('version as version')
    .first()) as { version: number | null } | undefined
  return { version: Number(history?.version ?? 0), row: null }
}

/**
 * The text in force at a target and where it comes from: the target's
 * own active override, else (for a school) the active Global one, else
 * the lang file. Inactive rows (`default_changed`, `orphaned`) are
 * skipped, as when the text is shown.
 */
export async function textInForce(
  client: QueryClientContract,
  key: string,
  target: TextTarget
): Promise<{
  text: string | null
  source: 'school' | 'global' | 'default'
  own: (OverrideRow & { status: TextStatus }) | null
  above: string | null
}> {
  const schoolId = target.level === 'school' ? target.schoolId : null
  const rows = (await client
    .from('text_overrides')
    .where('lang_key', key)
    .where((query) => {
      query.whereNull('school_id')
      if (schoolId !== null) query.orWhere('school_id', schoolId)
    })
    .select('lang_key', 'school_id', 'value', 'default_hash', 'version')) as OverrideRow[]
  const global = rows.find((row) => row.school_id === null) ?? null
  const school = schoolId === null ? null : (rows.find((row) => row.school_id !== null) ?? null)
  const ownRow = schoolId === null ? global : school
  const own = ownRow
    ? { ...ownRow, version: Number(ownRow.version), status: textStatusOf(ownRow) }
    : null
  const fallback = defaultTextOf(key)
  const globalText = global && textStatusOf(global) === 'active' ? global.value : null
  const above = schoolId === null ? fallback : (globalText ?? fallback)
  if (own?.status === 'active') {
    return { text: own.value, source: schoolId === null ? 'global' : 'school', own, above }
  }
  if (schoolId !== null && globalText !== null) {
    return { text: globalText, source: 'global', own, above }
  }
  return { text: fallback, source: 'default', own, above }
}

/** Writes (or replaces) an override with the hash of the default it was written for. */
export async function writeTextOverride(
  client: QueryClientContract,
  key: string,
  schoolId: number | null,
  change: {
    value: string
    version: number
    staffId: number | null
    userId: number | null
    requestId: number
  }
) {
  const defaultText = defaultTextOf(key)
  if (defaultText === null) throw new Error(`No lang-file text for ${key}`)
  await client.rawQuery(
    `INSERT INTO text_overrides (lang_key, school_id, value, default_hash, version,
       change_request_id, updated_by_staff_id, updated_by_user_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, now(), now())
     ON CONFLICT ON CONSTRAINT text_overrides_unique_scope DO UPDATE
       SET value = EXCLUDED.value, default_hash = EXCLUDED.default_hash,
         version = EXCLUDED.version, change_request_id = EXCLUDED.change_request_id,
         updated_by_staff_id = EXCLUDED.updated_by_staff_id,
         updated_by_user_id = EXCLUDED.updated_by_user_id, updated_at = now()`,
    [
      key,
      schoolId,
      change.value,
      hashOf(defaultText),
      change.version,
      change.requestId,
      change.staffId,
      change.userId,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number)[]
  )
}

/** Removes an override (the reset). */
export async function deleteTextOverride(
  client: QueryClientContract,
  key: string,
  schoolId: number | null
) {
  await whereScope(client.from('text_overrides').where('lang_key', key), schoolId).delete()
}

/** The status of one scope's override of `key`; null without one. */
export async function textOverrideStatusOf(
  client: QueryClientContract,
  key: string,
  schoolId: number | null
): Promise<TextStatus | null> {
  const row = (await whereScope(client.from('text_overrides').where('lang_key', key), schoolId)
    .select('lang_key', 'school_id', 'default_hash')
    .first()) as Pick<StoredOverride, 'lang_key' | 'school_id' | 'default_hash'> | null
  return row ? textStatusOf(row) : null
}

/** One override of a scope with its status, as `textOverridesOf` lists it. */
export type TextOverride = Awaited<ReturnType<typeof textOverridesOf>>[number]

/** The overrides of one scope with their status (Global, or one school's own), by key. */
export async function textOverridesOf(client: QueryClientContract, schoolId: number | null) {
  const rows = (await whereScope(client.from('text_overrides'), schoolId)
    .orderBy('lang_key')
    .select(
      'lang_key',
      'school_id',
      'value',
      'default_hash',
      'version',
      'updated_at'
    )) as (OverrideRow & { updated_at: Date | string })[]
  return rows.map((row) => ({
    key: row.lang_key,
    schoolId: row.school_id === null ? null : Number(row.school_id),
    value: row.value,
    version: Number(row.version),
    status: textStatusOf(row),
    updatedAt: new Date(row.updated_at).toISOString(),
  }))
}

/* ----------------------------------------------------------------------
 * Resolved overrides (cache, §16)
 * -------------------------------------------------------------------- */

const STAMP_KEY = 'texts'
const schoolStampKey = (schoolId: number) => `texts:school:${schoolId}`
const DEFAULT_TTL_MS = 30_000
const MAX_SCHOOLS = 5000

/** The active overrides of a scope, key → text. */
export type Overrides = ReadonlyMap<string, string>

const NONE: Overrides = new Map()

interface Entry {
  stamp: string
  checkedAt: number
  overrides: Overrides
}

let globalEntry: Entry | null = null
const schoolEntries = new Map<number, Entry>()
let ttlMs = DEFAULT_TTL_MS

async function stampLineOf(client: QueryClientContract, schoolId: number | null) {
  const keys = schoolId === null ? [STAMP_KEY] : [STAMP_KEY, schoolStampKey(schoolId)]
  const rows = (await client
    .from('config_stamps')
    .whereIn('scope_key', keys)
    .select('scope_key', 'stamp')) as { scope_key: string; stamp: string | number }[]
  return keys
    .map((key) => String(rows.find((row) => row.scope_key === key)?.stamp ?? '0'))
    .join('|')
}

/** Active rows only; a school's own rows over the Global ones. */
function activeOverrides(rows: StoredOverride[]): Overrides {
  const out = new Map<string, string>()
  const ordered = [...rows].sort(
    (a, b) => (a.school_id === null ? 0 : 1) - (b.school_id === null ? 0 : 1)
  )
  for (const row of ordered) {
    if (textStatusOf(row) === 'active') out.set(row.lang_key, row.value)
  }
  return out
}

/**
 * The client a read of `schoolId`'s texts uses: the open transaction
 * when it shows that school's rows (staff, or the school's own), else a
 * new one. A tenant transaction of another school refuses the read.
 */
async function withClient<T>(
  schoolId: number | null,
  work: (client: QueryClientContract) => Promise<T>
): Promise<T> {
  const current = SchoolContext.current()
  if (current?.trx) {
    if (current.staff || schoolId === null || current.schoolId === schoolId) {
      return work(current.trx)
    }
    throw new Error('Texts of another school were asked for')
  }
  if (schoolId === null) return work(db.connection())
  return tenantTransaction(work, { schoolId, userId: null })
}

async function load(schoolId: number | null): Promise<Overrides> {
  const cached = schoolId === null ? globalEntry : schoolEntries.get(schoolId)
  const now = Date.now()
  if (cached && now - cached.checkedAt < ttlMs) return cached.overrides
  try {
    return await withClient(schoolId, async (client) => {
      const stamp = await stampLineOf(client, schoolId)
      let entry: Entry
      if (cached && cached.stamp === stamp) {
        entry = { ...cached, checkedAt: now }
      } else {
        const rows = (await client
          .from('text_overrides')
          .where((query) => {
            query.whereNull('school_id')
            if (schoolId !== null) query.orWhere('school_id', schoolId)
          })
          .select('lang_key', 'school_id', 'value', 'default_hash')) as StoredOverride[]
        entry = { stamp, checkedAt: now, overrides: activeOverrides(rows) }
      }
      if (schoolId === null) {
        globalEntry = entry
      } else {
        schoolEntries.delete(schoolId)
        schoolEntries.set(schoolId, entry)
        while (schoolEntries.size > MAX_SCHOOLS) {
          schoolEntries.delete(schoolEntries.keys().next().value as number)
        }
      }
      return entry.overrides
    })
  } catch (error) {
    if (SchoolContext.current()?.trx) throw error
    logger.warn({ err: error, schoolId }, 'Text overrides read failed; last overrides used')
    return cached?.overrides ?? NONE
  }
}

/**
 * Fills `{name}` placeholders as the browser does (`inertia/lib/i18n.ts`).
 * A number is written as `i18n.t` writes a plain `{count}` argument
 * (ICU leaves it unformatted: `1500`, not `1.500`), so a mail reads the
 * same with or without an override; callers format dates and amounts
 * before passing them, as they do for `i18n.t`.
 *
 * The result is untrusted plain text: an override is written by staff or
 * a school and the values may come from users. Nothing here escapes it;
 * a caller escapes it for its output format (HTML in mail, Typst markup
 * in PDFs) and never treats it as markup. React escapes it on the pages.
 */
export function fillText(message: string, values?: Record<string, unknown>) {
  if (!values) return message
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match
  )
}

/**
 * Draft terms of a running school preview (D-584), for `termFor`: the
 * request's source answers with the drafts of the member's own preview
 * at that school, or null. Set per request by the Inertia middleware;
 * empty in jobs and outside requests, so nothing but the member's own
 * pages ever reads a draft.
 */
export type TermDraftSource = (schoolId: number) => Promise<Readonly<Record<string, string>> | null>

const termDraftScope = new AsyncLocalStorage<TermDraftSource>()

/** Runs `work` with the request's draft terms visible to `termFor({ preview: true })`. */
export function withTermDrafts<T>(source: TermDraftSource, work: () => T): T {
  return termDraftScope.run(source, work)
}

export const texts = {
  /**
   * The active overrides that apply at a school (its terms over the
   * Global overrides), or the Global ones without a school; cached on
   * the stamps.
   */
  overridesFor(schoolId: number | null): Promise<Overrides> {
    return load(schoolId)
  },

  /**
   * A translate function for server-side text (mail, PDF) with the same
   * merged messages the pages get: the override when one applies, else
   * the lang file through i18n. Overrides are filled like the browser
   * fills them (plain `{name}`).
   *
   * Its output is untrusted plain text (see `fillText`): the caller
   * escapes it for its output format, e.g. HTML-escapes it in a mail
   * template and escapes Typst markup in a PDF.
   */
  async translatorFor(schoolId: number | null, locale = TEXT_LOCALE) {
    const i18n = i18nManager.locale(locale)
    const overrides = locale === TEXT_LOCALE ? await load(schoolId) : NONE
    return (key: string, values?: Record<string, unknown>) => {
      const override = overrides.get(key)
      return override === undefined ? i18n.t(key, values) : fillText(override, values)
    }
  },

  /**
   * A school's term for `key` (D-581): the school's active override,
   * else the active Global one, else the term of the Profil Jenjang
   * (`profileTerm`), else the lang file. Read where the school's rows
   * are visible (see `withClient`). Plain text, like `translatorFor`.
   *
   * During the member's own preview (D-584) the checked draft of the key
   * comes first, on that member's requests only (`withTermDrafts`), and
   * only when the caller opts in with `{ preview: true }`: page props
   * do; exports, PDFs, writes and mail never pass it, so they never see
   * an unapproved term.
   */
  async termFor(
    schoolId: number,
    key: string,
    profileTerm: string | null | undefined,
    options: { preview?: boolean } = {}
  ) {
    if (options.preview === true) {
      const drafts = await termDraftScope.getStore()?.(schoolId)
      const draft = drafts?.[key]
      if (typeof draft === 'string') return draft
    }
    const overrides = await load(schoolId)
    const override = overrides.get(key)
    if (override !== undefined) return override
    if (typeof profileTerm === 'string' && profileTerm.trim() !== '') return profileTerm
    return defaultTextOf(key) ?? ''
  },

  /** Forgets this process's cached overrides (after a change, and in tests). */
  clearCache() {
    globalEntry = null
    schoolEntries.clear()
  },

  /** Lets the cached overrides be checked against the stamps on the next read (tests). */
  expire() {
    if (globalEntry) globalEntry = { ...globalEntry, checkedAt: 0 }
    for (const [id, entry] of schoolEntries) schoolEntries.set(id, { ...entry, checkedAt: 0 })
  },

  /** The cache TTL in milliseconds (tests); `undefined` restores 30 s. */
  setTtl(ms?: number) {
    ttlMs = ms ?? DEFAULT_TTL_MS
  },
}
