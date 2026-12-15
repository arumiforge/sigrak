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
  /** Absent when read under the app role, which may not see it. */
  change_request_id?: number | string | null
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

/**
 * The columns the resolver reads: it may run under the app role (a
 * school's mail), whose SELECT on `template_versions` leaves out
 * `created_by_staff_id` and `change_request_id`, so the list is named.
 */
export const DELIVERY_COLUMNS = ROW_COLUMNS.filter((column) => column !== 'change_request_id')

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
    changeRequestId:
      row.change_request_id === null || row.change_request_id === undefined
        ? null
        : Number(row.change_request_id),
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

/** A Wilayah a version is kept at. */
export interface TemplateRegion {
  id: number
  level: (typeof REGION_LEVELS)[number]
  name: string
}

/**
 * The Wilayah above a region, nearest first (a district's regency, then
 * its province), as the resolver walks a school's chain.
 */
export async function regionsAbove(
  client: QueryClientContract,
  regionId: number
): Promise<TemplateRegion[]> {
  const out: TemplateRegion[] = []
  let current = regionId
  for (let step = 0; step < REGION_LEVELS.length; step++) {
    const parent = (await client
      .from('regions as r')
      .join('regions as p', 'p.id', 'r.parent_id')
      .where('r.id', current)
      .select('p.id', 'p.level', 'p.name')
      .first()) as { id: number | string; level: string; name: string } | undefined
    if (!parent || !(REGION_LEVELS as readonly string[]).includes(parent.level)) break
    out.push({
      id: Number(parent.id),
      level: parent.level as TemplateRegion['level'],
      name: parent.name,
    })
    current = Number(parent.id)
  }
  return out
}

/** Where the body in force at a target comes from. */
export type TemplateSource = 'default' | 'national' | 'region'

/**
 * The body in force at a target as the editor and the summary show it,
 * the one delivery uses for a school there: the target's own version
 * (any status, so the editor can show a version waiting for a look),
 * else for a Wilayah the nearest Wilayah above it, else Nasional (both
 * only when `active`), else the code default. `sourceRegion` names an
 * inherited Wilayah above the target; it is null otherwise.
 */
export async function templateInForce(
  client: QueryClientContract,
  key: string,
  target: TemplateTarget,
  codeDefault: TemplateBody
): Promise<{
  body: TemplateBody
  source: TemplateSource
  own: StoredTemplate | null
  sourceRegion: TemplateRegion | null
  /** What applies here without the own version (the reset's result). */
  above: TemplateBody
  /** Where `above` comes from. */
  aboveSource: TemplateSource
  aboveRegion: TemplateRegion | null
}> {
  const regionId = regionOf(target)
  const higher = regionId === null ? [] : await regionsAbove(client, regionId)
  const regionIds = regionId === null ? [] : [regionId, ...higher.map((region) => region.id)]
  const rows = (await messageRows(client, key)
    .where('status', 'active')
    .where((query) => {
      query.whereNull('region_id')
      if (regionIds.length > 0) query.orWhereIn('region_id', regionIds)
    })
    .select(ROW_COLUMNS)) as Row[]
  const stored = rows.map((row) => storedOf(row)).filter((row) => row !== null)
  const atRegion = (id: number | null) => stored.find((row) => row.regionId === id) ?? null
  const usable = (row: StoredTemplate | null) => (row?.status === 'active' ? row : null)

  const own = atRegion(regionId)
  const national = usable(atRegion(null))
  let above: { body: TemplateBody; source: TemplateSource; region: TemplateRegion | null } = {
    body: codeDefault,
    source: 'default',
    region: null,
  }
  if (regionId !== null) {
    const inherited = higher.find((region) => usable(atRegion(region.id)))
    if (inherited) {
      above = { body: atRegion(inherited.id)!.body, source: 'region', region: inherited }
    } else if (national) {
      above = { body: national.body, source: 'national', region: null }
    }
  }
  const rest = { own, above: above.body, aboveSource: above.source, aboveRegion: above.region }
  if (own) {
    return {
      ...rest,
      body: own.body,
      source: regionId === null ? 'national' : 'region',
      sourceRegion: null,
    }
  }
  return { ...rest, body: above.body, source: above.source, sourceRegion: above.region }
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

export interface TemplateOverviewEntry {
  /** The Nasional version, whatever its status. */
  national: StoredTemplate | null
  /** Wilayah versions in force: `active` and of a template that takes one. */
  regions: number
  /**
   * Wilayah versions not delivered: flagged "Bawaan berubah", or held
   * for a template sent to a person, which takes Nasional only (D-585).
   */
  regionFlagged: number
}

/** Per template key: the Nasional version and how many Wilayah versions are in force or not delivered. */
export async function templateOverview(client: QueryClientContract) {
  const rows = (await client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, status: 'active' })
    .whereNull('part')
    .whereNull('school_id')
    .select(ROW_COLUMNS)) as Row[]
  const out = new Map<string, TemplateOverviewEntry>()
  for (const row of rows) {
    const stored = storedOf(row)
    if (!stored) continue
    const entry = out.get(stored.key) ?? { national: null, regions: 0, regionFlagged: 0 }
    if (stored.regionId === null) entry.national = stored
    else if (stored.status === 'active' && templateRegistry.get(stored.key).regional) {
      entry.regions += 1
    } else entry.regionFlagged += 1
    out.set(stored.key, entry)
  }
  return out
}

/**
 * The Nasional versions that may travel in a setting package (D-585),
 * optionally only `ids`: active ones still written for the code default
 * now (a version flagged "Bawaan berubah" is looked at first).
 */
export async function nationalTemplates(client: QueryClientContract, ids?: number[]) {
  const query = client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, status: 'active' })
    .whereNull('part')
    .whereNull('school_id')
    .whereNull('region_id')
    .orderBy('template_key')
    .select(ROW_COLUMNS)
  if (ids) query.whereIn('id', ids)
  const rows = (await query) as Row[]
  return rows
    .map((row) => storedOf(row))
    .filter((row): row is StoredTemplate => row !== null && row.status === 'active')
}

/**
 * Per template key, where the body in force for a console context comes
 * from (RS-77 part b): the nearest Wilayah of `regionIds` (nearest
 * first) with a version in force, for a template that takes one, else
 * Nasional, else the code default (`templateInForce`'s rule, for every
 * key in one read). A key with neither is left out: the default.
 */
export async function templateSourcesAt(
  client: QueryClientContract,
  regionIds: readonly number[]
): Promise<Map<string, { source: TemplateSource; regionId: number | null }>> {
  const rows = (await client
    .from('template_versions')
    .where({ template_kind: MESSAGE_KIND, status: 'active' })
    .whereNull('part')
    .whereNull('school_id')
    .where((query) => {
      query.whereNull('region_id')
      if (regionIds.length > 0) query.orWhereIn('region_id', [...regionIds])
    })
    .select(ROW_COLUMNS)) as Row[]
  const usable = rows
    .map((row) => storedOf(row))
    .filter((row): row is StoredTemplate => row !== null && row.status === 'active')
  const out = new Map<string, { source: TemplateSource; regionId: number | null }>()
  for (const key of new Set(usable.map((row) => row.key))) {
    const own = usable.filter((row) => row.key === key)
    const regional = templateRegistry.get(key).regional
    const nearest = regional
      ? regionIds.find((id) => own.some((row) => row.regionId === id))
      : undefined
    if (nearest !== undefined) out.set(key, { source: 'region', regionId: nearest })
    else if (own.some((row) => row.regionId === null)) {
      out.set(key, { source: 'national', regionId: null })
    }
  }
  return out
}
