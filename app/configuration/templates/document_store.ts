import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import {
  DOCUMENT_KIND,
  documentDefaultHashOf,
  documentKeyOf,
  documentRegistry,
  type DocumentBody,
} from './documents.js'

/**
 * Document template versions in `template_versions` (RS-76 part b,
 * D-586): the print frame's parts at Nasional (`school_id` and
 * `region_id` null, `template_key` `print_frame` with the `part`), and
 * a school's letterhead and signers (`school_id` set, `part` null).
 * Rows change only through the change flow, inside its transaction: the
 * staff one for Nasional, the school's own for a school (RLS lets a
 * school write only its own `document` rows). A save retires the active
 * row and inserts the next version; a reset retires it.
 *
 * Reads name their columns: under the app role `change_request_id` and
 * `created_by_staff_id` are not readable.
 */

export type DocumentTarget = { level: 'global' } | { level: 'school'; schoolId: number }

export type DocumentStatus = 'active' | 'default_changed'

export interface StoredDocument {
  id: number
  key: string
  schoolId: number | null
  version: number
  body: DocumentBody
  defaultHash: string
  createdAt: string
  /** `retired` rows are read only for a reprint by stamp. */
  retired: boolean
  status: DocumentStatus
}

interface Row {
  id: number | string
  template_key: string
  part: string | null
  school_id: number | string | null
  version: number
  body: unknown
  default_hash: string
  status: string
  created_at: Date | string
}

export const DOCUMENT_COLUMNS = [
  'id',
  'template_key',
  'part',
  'school_id',
  'version',
  'body',
  'default_hash',
  'status',
  'created_at',
]

/** A row as the code reads it; null for a key the registry no longer has or a body it cannot read. */
export function storedDocumentOf(row: Row): StoredDocument | null {
  const key = documentKeyOf(row.template_key, row.part)
  if (!documentRegistry.has(key)) return null
  const raw = typeof row.body === 'string' ? JSON.parse(row.body) : row.body
  const body = documentRegistry.get(key).parse(raw)
  if (!body) return null
  return {
    id: Number(row.id),
    key,
    schoolId: row.school_id === null ? null : Number(row.school_id),
    version: Number(row.version),
    body,
    defaultHash: row.default_hash,
    createdAt: new Date(row.created_at).toISOString(),
    retired: row.status === 'retired',
    status: documentDefaultHashOf(key) === row.default_hash ? 'active' : 'default_changed',
  }
}

/** The school of a target, null for Nasional. */
export function schoolOf(target: DocumentTarget) {
  return target.level === 'school' ? target.schoolId : null
}

/** Every row of a key at a target (any status). */
export function documentRows(client: QueryClientContract, key: string, target: DocumentTarget) {
  const definition = documentRegistry.get(key)
  const query = client
    .from('template_versions')
    .where({ template_kind: DOCUMENT_KIND, template_key: definition.templateKey })
    .whereNull('region_id')
  if (definition.part === null) query.whereNull('part')
  else query.where('part', definition.part)
  const schoolId = schoolOf(target)
  if (schoolId === null) query.whereNull('school_id')
  else query.where('school_id', schoolId)
  return query
}

/**
 * The version of a target and its active row: the highest version saved
 * there or written to its history (a reset writes history only), else 0.
 */
export async function documentVersionOf(
  client: QueryClientContract,
  key: string,
  target: DocumentTarget,
  forUpdate = false
): Promise<{ version: number; row: StoredDocument | null }> {
  const active = documentRows(client, key, target)
    .where('status', 'active')
    .select(DOCUMENT_COLUMNS)
  if (forUpdate) active.forUpdate()
  const row = (await active.first()) as Row | undefined
  const saved = (await documentRows(client, key, target).max('version as version').first()) as
    { version: number | null } | undefined
  const history = client.from('config_versions').where({
    subject_kind: 'template',
    subject_key: key,
    level: target.level,
  })
  const schoolId = schoolOf(target)
  if (schoolId === null) history.whereNull('school_id')
  else history.where('school_id', schoolId)
  const last = (await history.max('version as version').first()) as
    { version: number | null } | undefined
  return {
    version: Math.max(Number(saved?.version ?? 0), Number(last?.version ?? 0)),
    row: row ? storedDocumentOf(row) : null,
  }
}

/** Where the body in force at a target comes from. */
export type DocumentSource = 'default' | 'national' | 'school' | 'none'

/**
 * The body in force at a target as the editor and the summary show it:
 * the target's own version (any status, so the editor shows a version
 * waiting for a look), else the code default (a frame part) or nothing
 * (a school's letterhead or signers). `above` is what a reset leaves.
 */
export async function documentInForce(
  client: QueryClientContract,
  key: string,
  target: DocumentTarget,
  codeDefault: DocumentBody | null
): Promise<{
  body: DocumentBody | null
  source: DocumentSource
  own: StoredDocument | null
  above: DocumentBody | null
  aboveSource: DocumentSource
}> {
  const { row: own } = await documentVersionOf(client, key, target)
  const aboveSource: DocumentSource = codeDefault === null ? 'none' : 'default'
  if (own) {
    return {
      body: own.body,
      source: target.level === 'school' ? 'school' : 'national',
      own,
      above: codeDefault,
      aboveSource,
    }
  }
  return { body: codeDefault, source: aboveSource, own: null, above: codeDefault, aboveSource }
}

/** Retires the active row of a target (the reset); nothing when there is none. */
export async function retireDocument(
  client: QueryClientContract,
  key: string,
  target: DocumentTarget
) {
  await documentRows(client, key, target)
    .where('status', 'active')
    .update({ status: 'retired', updated_at: new Date() })
}

/** Saves a new version: the active row is retired, then the new one inserted (one transaction). */
export async function writeDocumentVersion(
  client: QueryClientContract,
  key: string,
  target: DocumentTarget,
  change: {
    body: DocumentBody
    version: number
    defaultHash: string
    requestId: number
    staffId: number | null
    userId: number | null
  }
) {
  await retireDocument(client, key, target)
  const definition = documentRegistry.get(key)
  const now = new Date()
  await client.table('template_versions').insert({
    template_kind: DOCUMENT_KIND,
    template_key: definition.templateKey,
    part: definition.part,
    school_id: schoolOf(target),
    region_id: null,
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

/** The active Nasional version of every frame part, by key (any status). */
export async function frameOverview(client: QueryClientContract) {
  const rows = (await client
    .from('template_versions')
    .where({ template_kind: DOCUMENT_KIND, template_key: 'print_frame', status: 'active' })
    .whereNull('school_id')
    .whereNull('region_id')
    .select(DOCUMENT_COLUMNS)) as Row[]
  const out = new Map<string, StoredDocument>()
  for (const row of rows) {
    const stored = storedDocumentOf(row)
    if (stored) out.set(stored.key, stored)
  }
  return out
}

/** Rows by id (a reprint's stamp), as the client may read them. */
export async function documentsById(client: QueryClientContract, ids: number[]) {
  if (ids.length === 0) return new Map<number, StoredDocument>()
  const rows = (await client
    .from('template_versions')
    .where('template_kind', DOCUMENT_KIND)
    .whereIn('id', ids)
    .select(DOCUMENT_COLUMNS)) as Row[]
  const out = new Map<number, StoredDocument>()
  for (const row of rows) {
    const stored = storedDocumentOf(row)
    if (stored) out.set(stored.id, stored)
  }
  return out
}
