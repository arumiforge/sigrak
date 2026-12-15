import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { texts } from '#configuration/texts'
import {
  DOCUMENT_KIND,
  FOOTER_KEY,
  LETTERHEAD_KEY,
  SIGNATURE_KEY,
  SIGNERS_KEY,
  documentDefaultHashOf,
  documentRegistry,
  type DocumentBody,
  type DocumentKey,
  type FooterBody,
  type LetterheadBody,
  type SignatureBody,
  type SignersBody,
} from './documents.js'
import {
  DOCUMENT_COLUMNS,
  documentsById,
  storedDocumentOf,
  type StoredDocument,
} from './document_store.js'

/**
 * The document templates in force for a school (RS-76 part b, D-586):
 * the print frame's parts (the Nasional version while `active`, else
 * the code default through `texts.translatorFor`) and the school's own
 * letterhead and signers (its version, else none).
 *
 * Every document records what it was printed with as its
 * `template_stamp`: `{ 'print_frame.footer': <version id> |
 * 'default:<hash>', 'print_frame.signature': …, 'school_letterhead':
 * <id> | 'none', 'school_signers': <id> | 'none' }`. Given a stamp, the
 * resolver loads exactly those versions (a reprint looks as the first
 * print did, even after a newer version).
 *
 * Cache (§16), per process: the Nasional parts on the `templates` stamp
 * and each school's own on `templates:school:<id>`; within the TTL
 * (30 s) reused, after it one stamps query decides whether to reload. A
 * change applied here clears it at once.
 */

export type TemplateStamp = Record<DocumentKey, number | string>

export interface DocumentSet {
  footer: FooterBody
  signature: SignatureBody
  letterhead: LetterheadBody | null
  signers: SignersBody | null
  stamp: TemplateStamp
}

const NATIONAL_STAMP = 'templates'
const schoolStampKey = (schoolId: number) => `templates:school:${schoolId}`
const DEFAULT_TTL_MS = 30_000
const MAX_SCHOOLS = 500

interface Cached<T> {
  stamp: string
  checkedAt: number
  value: T
}

type National = ReadonlyMap<string, StoredDocument>
type Own = { letterhead: StoredDocument | null; signers: StoredDocument | null }

let national: Cached<National> | null = null
const schools = new Map<number, Cached<Own>>()
let ttlMs = DEFAULT_TTL_MS

/** Reads where the school's rows are visible: the open transaction, else a short one for it. */
function withSchoolClient<T>(
  schoolId: number | null,
  work: (client: QueryClientContract) => Promise<T>
): Promise<T> {
  const current = SchoolContext.current()
  if (current?.trx) {
    if (schoolId === null || current.staff || current.schoolId === schoolId) {
      return work(current.trx)
    }
    throw new Error('Document templates of another school were asked for')
  }
  if (schoolId === null) return work(db.connection())
  return tenantTransaction(work, { schoolId, userId: null })
}

async function stampOf(client: QueryClientContract, key: string) {
  const row = (await client
    .from('config_stamps')
    .where('scope_key', key)
    .select('stamp')
    .first()) as { stamp: string | number } | undefined
  return String(row?.stamp ?? '0')
}

async function loadNational(client: QueryClientContract): Promise<National> {
  const rows = await client
    .from('template_versions')
    .where({ template_kind: DOCUMENT_KIND, status: 'active' })
    .whereNull('school_id')
    .whereNull('region_id')
    .select(DOCUMENT_COLUMNS)
  const out = new Map<string, StoredDocument>()
  for (const row of rows) {
    const stored = storedDocumentOf(row)
    if (stored && stored.status === 'active') out.set(stored.key, stored)
  }
  return out
}

async function loadOwn(client: QueryClientContract, schoolId: number): Promise<Own> {
  const rows = await client
    .from('template_versions')
    .where({ template_kind: DOCUMENT_KIND, status: 'active', school_id: schoolId })
    .select(DOCUMENT_COLUMNS)
  const own: Own = { letterhead: null, signers: null }
  for (const row of rows) {
    const stored = storedDocumentOf(row)
    if (stored?.key === LETTERHEAD_KEY) own.letterhead = stored
    if (stored?.key === SIGNERS_KEY) own.signers = stored
  }
  return own
}

async function cachedNational(client: QueryClientContract) {
  const now = Date.now()
  const cached = national
  if (cached && now - cached.checkedAt < ttlMs) return cached.value
  const stamp = await stampOf(client, NATIONAL_STAMP)
  national =
    cached && cached.stamp === stamp
      ? { ...cached, checkedAt: now }
      : { stamp, checkedAt: now, value: await loadNational(client) }
  return national.value
}

async function cachedOwn(client: QueryClientContract, schoolId: number) {
  const now = Date.now()
  const cached = schools.get(schoolId)
  if (cached && now - cached.checkedAt < ttlMs) return cached.value
  const stamp = await stampOf(client, schoolStampKey(schoolId))
  const next =
    cached && cached.stamp === stamp
      ? { ...cached, checkedAt: now }
      : { stamp, checkedAt: now, value: await loadOwn(client, schoolId) }
  schools.delete(schoolId)
  schools.set(schoolId, next)
  // The oldest school read goes first past the bound.
  if (schools.size > MAX_SCHOOLS) schools.delete(schools.keys().next().value as number)
  return next.value
}

const defaultStamp = (key: string) => `default:${documentDefaultHashOf(key)}`

/** The set from what was read: a frame part's version or default, a school's version or none. */
function setOf(
  parts: { footer: StoredDocument | null; signature: StoredDocument | null },
  own: Own,
  t: (key: string, values?: Record<string, unknown>) => string
): DocumentSet {
  const frameBody = (key: string, stored: StoredDocument | null) =>
    (stored?.body ?? documentRegistry.get(key).defaultBody(t)) as DocumentBody
  return {
    footer: frameBody(FOOTER_KEY, parts.footer) as FooterBody,
    signature: frameBody(SIGNATURE_KEY, parts.signature) as SignatureBody,
    letterhead: (own.letterhead?.body as LetterheadBody | undefined) ?? null,
    signers: (own.signers?.body as SignersBody | undefined) ?? null,
    stamp: {
      [FOOTER_KEY]: parts.footer?.id ?? defaultStamp(FOOTER_KEY),
      [SIGNATURE_KEY]: parts.signature?.id ?? defaultStamp(SIGNATURE_KEY),
      [LETTERHEAD_KEY]: own.letterhead?.id ?? 'none',
      [SIGNERS_KEY]: own.signers?.id ?? 'none',
    } as TemplateStamp,
  }
}

/** The version id a stamp names for a key, or null (default or none). */
function stampedId(stamp: Partial<TemplateStamp>, key: DocumentKey) {
  const value = stamp[key]
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) return value
  if (typeof value === 'string' && /^\d{1,18}$/.test(value)) return Number(value)
  return null
}

export const documentTemplates = {
  /**
   * The document templates for a school's print (or, without a school,
   * the frame with no letterhead and no signers, as the console's
   * sample page). With `stamp`, exactly the versions it names.
   */
  async forSchool(
    schoolId: number | null,
    options: { stamp?: Partial<TemplateStamp> } = {}
  ): Promise<DocumentSet> {
    const t = await texts.translatorFor(schoolId)
    if (options.stamp) {
      const stamp = options.stamp
      const ids = (
        [FOOTER_KEY, SIGNATURE_KEY, LETTERHEAD_KEY, SIGNERS_KEY] as DocumentKey[]
      ).flatMap((key) => {
        const id = stampedId(stamp, key)
        return id === null ? [] : [id]
      })
      const rows = await withSchoolClient(schoolId, (client) => documentsById(client, ids))
      // A stamped version of another key or another school (or a school's
      // version under a Nasional key) is never taken.
      const pick = (key: DocumentKey) => {
        const value = stamp[key]
        const id = stampedId(stamp, key)
        if (id === null) {
          // A frame part printed with the code default: a reprint uses today's default (D-586).
          if (
            typeof value === 'string' &&
            value.startsWith('default:') &&
            value !== defaultStamp(key)
          ) {
            logger.warn({ key }, 'Stamped default of a document template has changed since')
          }
          return null
        }
        const row = rows.get(id) ?? null
        if (!row) {
          logger.warn({ key, id }, 'Stamped document template version could not be read')
          return null
        }
        if (row.key !== key) return null
        const scope = documentRegistry.get(key).scope
        if (scope === 'school' && row.schoolId !== schoolId) return null
        if (scope === 'national' && row.schoolId !== null) return null
        return row
      }
      return setOf(
        { footer: pick(FOOTER_KEY), signature: pick(SIGNATURE_KEY) },
        { letterhead: pick(LETTERHEAD_KEY), signers: pick(SIGNERS_KEY) },
        t
      )
    }
    try {
      return await withSchoolClient(schoolId, async (client) => {
        const parts = await cachedNational(client)
        const own =
          schoolId === null
            ? { letterhead: null, signers: null }
            : await cachedOwn(client, schoolId)
        return setOf(
          { footer: parts.get(FOOTER_KEY) ?? null, signature: parts.get(SIGNATURE_KEY) ?? null },
          own,
          t
        )
      })
    } catch (error) {
      if (SchoolContext.current()?.trx) throw error
      // Without the last versions read the stamp would name defaults or none it never
      // checked, and a print would store it: the read's error stands instead.
      const lastNational = national
      const own =
        schoolId === null ? { letterhead: null, signers: null } : schools.get(schoolId)?.value
      if (!lastNational || !own) throw error
      logger.warn({ err: error }, 'Document templates read failed; last versions used')
      return setOf(
        {
          footer: lastNational.value.get(FOOTER_KEY) ?? null,
          signature: lastNational.value.get(SIGNATURE_KEY) ?? null,
        },
        own,
        t
      )
    }
  },

  /** Forgets this process's cached versions (after a change, and in tests). */
  clearCache() {
    national = null
    schools.clear()
  },

  /** Lets the cached versions be checked against the stamps on the next read (tests). */
  expire() {
    if (national) national = { ...national, checkedAt: 0 }
    for (const [id, entry] of schools) schools.set(id, { ...entry, checkedAt: 0 })
  },

  /** The cache TTL in milliseconds (tests); `undefined` restores 30 s. */
  setTtl(ms?: number) {
    ttlMs = ms ?? DEFAULT_TTL_MS
  },
}
