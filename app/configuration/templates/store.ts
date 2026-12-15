import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { parseBody, type TemplateBody } from './body.js'
import { defaultHashOf, templateRegistry } from './registry.js'

/**
 * Message template versions in `template_versions` (RS-76 part a,
 * D-585): Nasional (`region_id` null) or one Wilayah, `part` and
 * `school_id` null. Rows change only through the change flow
 * (`changes.ts`, subject `template`), inside its staff transaction: a
 * save retires the active row and inserts the next version; a reset
 * ("Kembalikan ke bawaan") retires it.
 *
 * Status (D-583, D-585): `active` while the code default is the one the
 * version was saved for, `default_changed` ("Bawaan berubah") once it
 * moved; only `active` versions are used.
 */

export const MESSAGE_KIND = 'message'

export type TemplateStatus = 'active' | 'default_changed'

/** The levels a message template takes: Nasional or a Wilayah. */
export type TemplateTarget =
  { level: 'global' } | { level: 'province' | 'regency' | 'district'; regionId: number }

export const REGION_LEVELS = ['province', 'regency', 'district'] as const

export interface StoredTemplate {
  id: number
  key: string
  regionId: number | null
  version: number
  body: TemplateBody
  defaultHash: string
  changeRequestId: number | null
  createdAt: string
  status: TemplateStatus
}

interface Row {
  id: number | string
  template_key: string
  region_id: number | string | null
  version: number
  body: unknown
  default_hash: string
  change_request_id: number | string | null
  created_at: Date | string
}

export const ROW_COLUMNS = [
  'id',
  'template_key',
  'region_id',
  'version',
  'body',
  'default_hash',
  'change_request_id',
  'created_at',
]

/** The status of a version against the code default now. */
export function templateStatusOf(key: string, defaultHash: string): TemplateStatus {
  return defaultHashOf(key) === defaultHash ? 'active' : 'default_changed'
}

/** A row as the code reads it; null for a key the registry no longer has or a body it cannot read. */
export function storedOf(row: Row): StoredTemplate | null {
  if (!templateRegistry.has(row.template_key)) return null
  const definition = templateRegistry.get(row.template_key)
  const raw = typeof row.body === 'string' ? JSON.parse(row.body) : row.body
  const body = parseBody(definition.channel, raw)
  if (!body) return null
  return {
    id: Number(row.id),
    key: row.template_key,
    regionId: row.region_id === null ? null : Number(row.region_id),
    version: Number(row.version),
    body,
    defaultHash: row.default_hash,
    changeRequestId: row.change_request_id === null ? null : Number(row.change_request_id),
    createdAt: new Date(row.created_at).toISOString(),
    status: templateStatusOf(row.template_key, row.default_hash),
  }
}

/** The region of a target, null for Nasional. */
export function regionOf(target: TemplateTarget) {
  return target.level === 'global' ? null : target.regionId
}

function messageRows(client: QueryClientContract, key: string) {
  return client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, template_key: key })
    .whereNull('part')
    .whereNull('school_id')
}

function whereRegion(query: any, regionId: number | null) {
  return regionId === null ? query.whereNull('region_id') : query.where('region_id', regionId)
}

/**
 * The version of a target and its active row: the highest version saved
 * there or written to its history (a reset writes history only), else
 * 0; kept rising across a reset.
 */
export async function templateVersionOf(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  forUpdate = false
): Promise<{ version: number; row: StoredTemplate | null }> {
  const regionId = regionOf(target)
  const active = whereRegion(messageRows(client, key), regionId)
    .where('status', 'active')
    .select(ROW_COLUMNS)
  if (forUpdate) active.forUpdate()
  const row = (await active.first()) as Row | undefined
  const saved = (await whereRegion(messageRows(client, key), regionId)
    .max('version as version')
    .first()) as { version: number | null } | undefined
  const history = (await whereRegion(
    client.from('config_versions').where({
      subject_kind: 'template',
      subject_key: key,
      level: target.level,
    }),
    regionId
  )
    .max('version as version')
    .first()) as { version: number | null } | undefined
  return {
    version: Math.max(Number(saved?.version ?? 0), Number(history?.version ?? 0)),
    row: row ? storedOf(row) : null,
  }
}

/**
 * The active rows of a template at Nasional and, for a Wilayah target,
 * at that Wilayah (any status: the editor shows them).
 */
export async function templateRowsAt(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget
): Promise<{ national: StoredTemplate | null; own: StoredTemplate | null }> {
  const regionId = regionOf(target)
  const rows = (await messageRows(client, key)
    .where('status', 'active')
    .where((query) => {
      query.whereNull('region_id')
      if (regionId !== null) query.orWhere('region_id', regionId)
    })
    .select(ROW_COLUMNS)) as Row[]
  const national = rows.find((row) => row.region_id === null)
  const region = regionId === null ? undefined : rows.find((row) => row.region_id !== null)
  const nationalRow = national ? storedOf(national) : null
  return {
    national: nationalRow,
    own: regionId === null ? nationalRow : region ? storedOf(region) : null,
  }
}

/**
 * The body in force at a target as the editor and the summary show it:
 * the target's own version (any status), else for a Wilayah the active
 * Nasional one, else the code default.
 */
export async function templateInForce(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  codeDefault: TemplateBody
): Promise<{
  body: TemplateBody
  source: 'default' | 'national' | 'region'
  own: StoredTemplate | null
  /** What applies here without the own version (the reset's result). */
  above: TemplateBody
}> {
  const { national, own } = await templateRowsAt(client, key, target)
  const nationalActive = national?.status === 'active' ? national.body : null
  const above = target.level === 'global' ? codeDefault : (nationalActive ?? codeDefault)
  if (own) {
    return { body: own.body, source: target.level === 'global' ? 'national' : 'region', own, above }
  }
  if (target.level !== 'global' && nationalActive) {
    return { body: nationalActive, source: 'national', own: null, above }
  }
  return { body: codeDefault, source: 'default', own: null, above }
}

/** Retires the active row of a target (the reset); nothing when there is none. */
export async function retireTemplate(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget
) {
  await whereRegion(messageRows(client, key), regionOf(target))
    .where('status', 'active')
    .update({ status: 'retired', updated_at: new Date() })
}

/** Saves a new version: the active row is retired, then the new one inserted (one transaction). */
export async function writeTemplateVersion(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  change: {
    body: TemplateBody
    version: number
    defaultHash: string
    requestId: number
    staffId: number | null
    userId: number | null
  }
) {
  await retireTemplate(client, key, target)
  const now = new Date()
  await client.table('template_versions').insert({
    template_kind: MESSAGE_KIND,
    template_key: key,
    part: null,
    school_id: null,
    region_id: regionOf(target),
    version: change.version,
    body: JSON.stringify(change.body),
    status: 'active',
    default_hash: change.defaultHash,
    change_request_id: change.requestId,
    created_by_staff_id: change.staffId,
    created_by_user_id: change.userId,
    created_at: now,
    updated_at: now,
  })
}

/** Per template key: the Nasional version (any status) and how many Wilayah hold one. */
export async function templateOverview(client: QueryClientContract) {
  const rows = (await client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, status: 'active' })
    .whereNull('part')
    .whereNull('school_id')
    .select(ROW_COLUMNS)) as Row[]
  const out = new Map<string, { national: StoredTemplate | null; regions: number }>()
  for (const row of rows) {
    const stored = storedOf(row)
    if (!stored) continue
    const entry = out.get(stored.key) ?? { national: null, regions: 0 }
    if (stored.regionId === null) entry.national = stored
    else entry.regions += 1
    out.set(stored.key, entry)
  }
  return out
}

/** The active Nasional versions (any status), for a package export. */
export async function nationalTemplates(client: QueryClientContract) {
  const overview = await templateOverview(client)
  return [...overview.values()]
    .map((entry) => entry.national)
    .filter((row): row is StoredTemplate => row !== null)
    .sort((a, b) => a.key.localeCompare(b.key))
}
