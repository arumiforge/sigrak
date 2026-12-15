import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { ActionMailContent, MailTranslate, MailWriter } from '#mails/action_mail'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { texts } from '#configuration/texts'
import {
  isEmailBody,
  renderEmail,
  renderText,
  type FieldValues,
  type TemplateBody,
} from './body.js'
import { templateRegistry } from './registry.js'
import { DELIVERY_COLUMNS, MESSAGE_KIND, storedOf } from './store.js'

/**
 * The message template in force (RS-76 part a, D-585): a school's mail
 * uses the version of its nearest Wilayah (district, then regency, then
 * province), else the Nasional one, else the code default; mail without
 * a school (early access, staff, Tim SIGRAK) uses Nasional, else the
 * default. Only `active` versions count (a version whose default moved
 * waits for a look). The code default is built through
 * `texts.translatorFor`, so a text override still shows until a version
 * exists.
 *
 * Cache (§16): every active Nasional and Wilayah message version, per
 * process, on the `templates` stamp of `config_stamps`; within the TTL
 * (30 s) it is reused, after it one stamps query decides whether to
 * reload. A change applied here clears it at once. A database error
 * keeps the last value (else none) with a warning; inside an open
 * transaction it is thrown, since Postgres aborted it.
 */

const STAMP_KEY = 'templates'
const DEFAULT_TTL_MS = 30_000

/** Per key: the Nasional body and the Wilayah bodies by region id. */
type Versions = ReadonlyMap<
  string,
  { national: TemplateBody | null; regions: ReadonlyMap<number, TemplateBody> }
>

interface Entry {
  stamp: string
  checkedAt: number
  versions: Versions
}

const NONE: Versions = new Map()
let entry: Entry | null = null
let ttlMs = DEFAULT_TTL_MS

/** The open transaction when there is one (it shows Nasional and Wilayah rows), else the pool. */
function withClient<T>(work: (client: QueryClientContract) => Promise<T>): Promise<T> {
  const current = SchoolContext.current()
  return work(current?.trx ?? db.connection())
}

async function stampOf(client: QueryClientContract) {
  const row = (await client
    .from('config_stamps')
    .where('scope_key', STAMP_KEY)
    .select('stamp')
    .first()) as { stamp: string | number } | undefined
  return String(row?.stamp ?? '0')
}

async function loadVersions(client: QueryClientContract): Promise<Versions> {
  const rows = await client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, status: 'active' })
    .whereNull('part')
    .whereNull('school_id')
    .select(DELIVERY_COLUMNS)
  const out = new Map<
    string,
    { national: TemplateBody | null; regions: Map<number, TemplateBody> }
  >()
  for (const row of rows) {
    const stored = storedOf(row)
    if (!stored || stored.status !== 'active') continue
    // A Wilayah version of a template sent to a person is never used (D-585).
    if (stored.regionId !== null && !templateRegistry.get(stored.key).regional) continue
    const slot = out.get(stored.key) ?? { national: null, regions: new Map() }
    if (stored.regionId === null) slot.national = stored.body
    else slot.regions.set(stored.regionId, stored.body)
    out.set(stored.key, slot)
  }
  return out
}

async function load(): Promise<Versions> {
  const cached = entry
  const now = Date.now()
  if (cached && now - cached.checkedAt < ttlMs) return cached.versions
  try {
    return await withClient(async (client) => {
      const stamp = await stampOf(client)
      entry =
        cached && cached.stamp === stamp
          ? { ...cached, checkedAt: now }
          : { stamp, checkedAt: now, versions: await loadVersions(client) }
      return entry.versions
    })
  } catch (error) {
    if (SchoolContext.current()?.trx) throw error
    logger.warn({ err: error }, 'Message templates read failed; last versions used')
    return cached?.versions ?? NONE
  }
}

/**
 * A school's Wilayah, nearest first: its district, its regency, the
 * regency's province. Read where the school's row is visible (the open
 * staff transaction or the school's own, else a short tenant
 * transaction for it).
 */
async function regionChainOf(schoolId: number): Promise<number[]> {
  const read = async (client: QueryClientContract) => {
    const row = (await client
      .from('schools as s')
      .leftJoin('regions as r', 'r.id', 's.region_id')
      .where('s.id', schoolId)
      .select('s.district_id', 's.region_id', 'r.parent_id as province_id')
      .first()) as
      | {
          district_id: number | string | null
          region_id: number | string | null
          province_id: number | string | null
        }
      | undefined
    if (!row) return []
    return [row.district_id, row.region_id, row.province_id]
      .filter((id) => id !== null && id !== undefined)
      .map(Number)
  }
  const current = SchoolContext.current()
  if (current?.trx) {
    if (current.staff || current.schoolId === schoolId) return read(current.trx)
    throw new Error('Templates of another school were asked for')
  }
  return tenantTransaction(read, { schoolId, userId: null })
}

/** The version in force for a key: nearest Wilayah, Nasional, or null for the code default. */
function versionFor(versions: Versions, key: string, chain: readonly number[]) {
  const slot = versions.get(key)
  if (!slot) return null
  for (const regionId of chain) {
    const body = slot.regions.get(regionId)
    if (body) return body
  }
  return slot.national
}

export interface TemplateWriter extends MailWriter {
  /** The WhatsApp text of a template with these values. */
  whatsAppText(key: string, values: FieldValues): string
}

/** A writer over the versions read and the school's region chain. */
function writerOver(
  versions: Versions,
  chain: readonly number[],
  t: MailTranslate
): TemplateWriter {
  const bodyOf = (key: string) => {
    const definition = templateRegistry.get(key)
    return versionFor(versions, key, chain) ?? definition.defaultBody(t)
  }
  return {
    t,
    content(key: string, values: FieldValues, actionUrl?: string): ActionMailContent {
      const body = bodyOf(key)
      if (!isEmailBody(body)) throw new Error(`${key} is not a mail template`)
      return renderEmail(body, values, actionUrl)
    },
    whatsAppText(key: string, values: FieldValues) {
      const body = bodyOf(key)
      if (isEmailBody(body)) throw new Error(`${key} is not a WhatsApp template`)
      return renderText(body, values)
    },
  }
}

export const messageTemplates = {
  /**
   * The writer for a school's messages (its Wilayah, then Nasional, then
   * the default), or without a school for Nasional and the default. Its
   * output is untrusted plain text: the mail views escape it.
   */
  async writerFor(schoolId: number | null): Promise<TemplateWriter> {
    const versions = await load()
    const t = await texts.translatorFor(schoolId)
    // The region chain is read only when some Wilayah holds a version.
    const anyRegion = [...versions.values()].some((slot) => slot.regions.size > 0)
    const chain = schoolId !== null && anyRegion ? await regionChainOf(schoolId) : []
    return writerOver(versions, chain, t)
  },

  /** The Nasional WhatsApp text of a template (no school yet). */
  async whatsAppText(key: string, values: FieldValues) {
    const writer = await this.writerFor(null)
    return writer.whatsAppText(key, values)
  },

  /** Forgets this process's cached versions (after a change, and in tests). */
  clearCache() {
    entry = null
  },

  /** Lets the cached versions be checked against the stamp on the next read (tests). */
  expire() {
    if (entry) entry = { ...entry, checkedAt: 0 }
  },

  /** The cache TTL in milliseconds (tests); `undefined` restores 30 s. */
  setTtl(ms?: number) {
    ttlMs = ms ?? DEFAULT_TTL_MS
  },
}
