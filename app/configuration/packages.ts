import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import env from '#start/env'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import {
  applySchoolScope,
  hasRole,
  loadStaffAccess,
  regionScopeOf,
  schoolScopeOf,
} from '#staff/access'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { packageItemRefusals, type ChangeInput, type Refusal, type Target } from './changes.js'
import { registry } from './registry.js'
import { levelOf } from './resolve.js'
import { hasSecret, type SettingEntry, type SettingValue } from './types.js'

/**
 * Paket pengaturan (RS-73 part f, D-567, D-575;
 * docs/drafts/configuration-model.md §12).
 *
 * Export (never on production): the staff member picks stored values at
 * Global, Wilayah and school level. A value travels only when its entry
 * is in the registry, holds no secret and has no env name; person-level
 * rows never travel. Scopes travel as stable codes (the Kemendagri code
 * of a region, a school's NPSN). The file:
 *
 *   { format_version: 1, source_env, created_at, items, checksum, signature }
 *
 * `checksum` is the hex SHA-256 of the canonical JSON of `items` (keys
 * sorted at every depth); `signature` the hex HMAC-SHA256 under
 * `CONFIG_PACKAGE_KEY` of the canonical `{ format_version, source_env,
 * created_at, checksum }`. Both are compared in constant time, the
 * signature first: the items are hashed only for a file signed with
 * this key, and only after a non-recursive check that they nest at most
 * `MAX_PACKAGE_DEPTH` levels.
 *
 * Import: a file over 1 MB or 500 items, another format version, bad
 * JSON, a changed file or another key is refused as a whole. Each item
 * is then checked like a hand-made change by the importer
 * (`packageItemRefusals`); a skipped item is listed with its reason,
 * never guessed. What remains becomes one usulan (origin `package`)
 * through the Ringkasan perubahan, which always needs Pemilik (Pemilik's
 * own import with a fresh code). Nothing applies before that.
 *
 * `locked_above` is judged against what production holds now: an item
 * under a lock stored above its target here is skipped, even when the
 * same package carries a higher item that would lift or change that
 * lock. The package's own items are not applied first; such an item
 * can be imported again once the higher change has applied (D-575).
 *
 * Both directions are kept in `setting_packages` (staff only) and the
 * staff log (subject `package`, keys and counts, never values). An
 * import row keeps only the items that may travel on this server
 * (`travels`); unknown, secret, env-backed and person-level items are
 * listed as skipped by key and their values are never stored.
 */

export const PACKAGE_FORMAT_VERSION = 1
export const MAX_PACKAGE_BYTES = 1024 * 1024
export const MAX_PACKAGE_ITEMS = 500
/**
 * The deepest nesting `items` may have, the items array counting as
 * level 1 and each item as level 2 (a value may nest 30 levels).
 */
export const MAX_PACKAGE_DEPTH = 32
/** A shorter `CONFIG_PACKAGE_KEY` is treated as none (D-575). */
export const MIN_PACKAGE_KEY_LENGTH = 32

export const PACKAGE_LEVELS = ['global', 'province', 'regency', 'district', 'school'] as const
export type PackageLevel = (typeof PACKAGE_LEVELS)[number]

export interface PackageItem {
  key: string
  level: PackageLevel
  /** Kemendagri code (region levels), NPSN (school), null (global). */
  scope: string | null
  value: SettingValue
  locked: boolean
  /** The row's version on the exporting server. */
  base_version: number
}

export interface PackageFile {
  format_version: number
  source_env: string
  created_at: string
  items: PackageItem[]
  checksum: string
  signature: string
}

export const PACKAGE_ERRORS = [
  'production',
  'no_key',
  'no_power',
  'bad_file',
  'bad_signature',
  'wrong_format_version',
  'too_large',
  'too_many_items',
  'nothing_to_import',
  'nothing_selected',
] as const
export type PackageError = (typeof PACKAGE_ERRORS)[number]

/** A refused export or import; the page shows `setting_packages.messages.<code>`. */
export class PackageRefusedException extends Exception {
  static status = 422
  static code = 'E_PACKAGE_REFUSED'

  constructor(readonly reason: PackageError) {
    super(`Setting package refused: ${reason}`)
  }
}

/**
 * Why an import skips an item: `not_portable` for an entry that may not
 * travel (secret, env name, person level, a level the entry does not
 * take), `no_right` when the importer may not change it (Pemilik only,
 * no power, outside their area).
 */
export const SKIP_REASONS = [
  'unknown_key',
  'not_portable',
  'no_right',
  'scope_not_found',
  'invalid_value',
  'no_change',
  'locked_above',
] as const
export type SkipReason = (typeof SKIP_REASONS)[number]

export interface SkippedItem {
  key: string
  scopeCode: string | null
  scopeLevel: string
  reason: SkipReason
}

/* ----------------------------------------------------------------------
 * Environment and key
 * -------------------------------------------------------------------- */

/** Production or staging on the servers; NODE_ENV where APP_ENV is unset. */
export function currentEnvironment(): string {
  return env.get('APP_ENV') ?? env.get('NODE_ENV')
}

export function exportForbiddenHere() {
  return currentEnvironment() === 'production'
}

/** The signing key, or null when unset, empty or shorter than 32 characters. */
export function packageKey(): string | null {
  const raw = env.get('CONFIG_PACKAGE_KEY') as unknown
  const value =
    typeof raw === 'string'
      ? raw
      : raw && typeof (raw as { release?: unknown }).release === 'function'
        ? String((raw as { release: () => unknown }).release())
        : ''
  return value.length >= MIN_PACKAGE_KEY_LENGTH ? value : null
}

/* ----------------------------------------------------------------------
 * Canonical form, checksum and signature
 * -------------------------------------------------------------------- */

/** JSON with the keys of every object sorted, no spaces: the same bytes on both servers. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export function checksumOf(items: unknown[]) {
  return createHash('sha256').update(canonicalJson(items)).digest('hex')
}

export function signatureOf(
  header: Pick<PackageFile, 'format_version' | 'source_env' | 'created_at' | 'checksum'>,
  key: string
) {
  return createHmac('sha256', key)
    .update(
      canonicalJson({
        format_version: header.format_version,
        source_env: header.source_env,
        created_at: header.created_at,
        checksum: header.checksum,
      })
    )
    .digest('hex')
}

const HEX64 = /^[0-9a-f]{64}$/

function sameHex(a: string, b: string) {
  return HEX64.test(a) && HEX64.test(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

/** A signed package of `items` made now on this server. */
export function signPackage(items: PackageItem[], key: string, now = new Date()): PackageFile {
  const header = {
    format_version: PACKAGE_FORMAT_VERSION,
    source_env: currentEnvironment(),
    created_at: now.toISOString(),
    checksum: checksumOf(items),
  }
  return { ...header, items, signature: signatureOf(header, key) }
}

/* ----------------------------------------------------------------------
 * Reading a file (strict: anything unexpected refuses it whole)
 * -------------------------------------------------------------------- */

const FILE_FIELDS = [
  'format_version',
  'source_env',
  'created_at',
  'items',
  'checksum',
  'signature',
].sort()
const ITEM_FIELDS = ['key', 'level', 'scope', 'value', 'locked', 'base_version'].sort()
const SCOPE_CODE = /^[0-9A-Za-z.]{1,20}$/

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const hasExactly = (record: Record<string, unknown>, fields: string[]) =>
  canonicalJson(Object.keys(record).sort()) === canonicalJson(fields)

/**
 * The deepest nesting in `value`, counting `value` itself as level 1;
 * stops as soon as it passes `limit`. Iterative, so a file nested
 * hundreds of thousands of levels deep cannot overflow the stack.
 */
function depthExceeds(value: unknown, limit: number) {
  const stack: [unknown, number][] = [[value, 1]]
  while (stack.length > 0) {
    const [current, depth] = stack.pop()!
    if (current === null || typeof current !== 'object') continue
    if (depth > limit) return true
    const children = Array.isArray(current) ? current : Object.values(current)
    for (const child of children) {
      if (child !== null && typeof child === 'object') stack.push([child, depth + 1])
    }
  }
  return false
}

/**
 * The verified package in `raw`, or a refusal: `too_large`, `bad_file`
 * (not JSON, not this shape, nested deeper than `MAX_PACKAGE_DEPTH`),
 * `wrong_format_version`, `too_many_items`, `bad_signature` (a changed
 * file or another key).
 *
 * Order matters: the shape and the nesting depth are checked first
 * (both cheap and non-recursive), then the HMAC over the header (which
 * holds the claimed checksum), and only a file signed with this key has
 * its items hashed and compared with that checksum.
 */
export function readPackage(raw: Buffer | string, key: string): PackageFile {
  const size = typeof raw === 'string' ? Buffer.byteLength(raw) : raw.length
  if (size > MAX_PACKAGE_BYTES) throw new PackageRefusedException('too_large')
  let parsed: unknown
  try {
    parsed = JSON.parse(typeof raw === 'string' ? raw : raw.toString('utf8'))
  } catch {
    throw new PackageRefusedException('bad_file')
  }
  if (!isRecord(parsed) || typeof parsed.format_version !== 'number') {
    throw new PackageRefusedException('bad_file')
  }
  if (parsed.format_version !== PACKAGE_FORMAT_VERSION) {
    throw new PackageRefusedException('wrong_format_version')
  }
  if (!hasExactly(parsed, FILE_FIELDS) || !Array.isArray(parsed.items)) {
    throw new PackageRefusedException('bad_file')
  }
  if (parsed.items.length > MAX_PACKAGE_ITEMS) {
    throw new PackageRefusedException('too_many_items')
  }
  const { source_env: sourceEnv, created_at: createdAt, checksum, signature } = parsed
  if (
    typeof sourceEnv !== 'string' ||
    !/^[a-z]{1,20}$/.test(sourceEnv) ||
    typeof createdAt !== 'string' ||
    createdAt.length > 40 ||
    Number.isNaN(Date.parse(createdAt)) ||
    typeof checksum !== 'string' ||
    typeof signature !== 'string'
  ) {
    throw new PackageRefusedException('bad_file')
  }
  // Before any recursive walk (canonicalJson): a deep file is refused, not a stack overflow.
  if (depthExceeds(parsed.items, MAX_PACKAGE_DEPTH)) throw new PackageRefusedException('bad_file')
  const file = parsed as unknown as PackageFile
  // The signature covers the header with the claimed checksum: check it before hashing items.
  if (!sameHex(signatureOf(file, key), signature)) {
    throw new PackageRefusedException('bad_signature')
  }
  let actual: string
  try {
    actual = checksumOf(file.items)
  } catch (error) {
    if (error instanceof RangeError) throw new PackageRefusedException('bad_file')
    throw error
  }
  if (!sameHex(actual, checksum)) throw new PackageRefusedException('bad_signature')
  // Signed by a server holding the key; still read strictly.
  const seen = new Set<string>()
  for (const item of file.items as unknown[]) {
    if (
      !isRecord(item) ||
      !hasExactly(item, ITEM_FIELDS) ||
      typeof item.key !== 'string' ||
      item.key.length === 0 ||
      item.key.length > 120 ||
      typeof item.level !== 'string' ||
      item.level.length > 20 ||
      !(item.scope === null || (typeof item.scope === 'string' && SCOPE_CODE.test(item.scope))) ||
      typeof item.locked !== 'boolean' ||
      !Number.isSafeInteger(item.base_version) ||
      (item.base_version as number) < 0
    ) {
      throw new PackageRefusedException('bad_file')
    }
    const id = canonicalJson([item.key, item.level, item.scope])
    if (seen.has(id)) throw new PackageRefusedException('bad_file')
    seen.add(id)
  }
  return file
}

/* ----------------------------------------------------------------------
 * What travels
 * -------------------------------------------------------------------- */

/**
 * Whether values of `entry` at `level` may travel (D-575): no secret,
 * no env name, and a level the entry takes (person level never).
 */
export function travels(entry: SettingEntry, level: string) {
  if (hasSecret(entry.type) || entry.env) return false
  if (!(PACKAGE_LEVELS as readonly string[]).includes(level)) return false
  return entry.levels.includes(levelOf(level as PackageLevel))
}

interface StoredRow {
  id: number | string
  key: string
  level: PackageLevel
  value: SettingValue
  locked: boolean
  version: number
  region_code: string | null
  region_name: string | null
  npsn: string | null
  school_name: string | null
}

export interface ExportableValue {
  id: string
  key: string
  scopeLevel: PackageLevel
  scopeName: string | null
  scopeCode: string | null
  valuePreview: string
  locked: boolean
}

const PREVIEW_LENGTH = 120

function previewOf(value: SettingValue) {
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH - 1)}…` : text
}

const LEVEL_ORDER: Record<PackageLevel, number> = {
  global: 0,
  province: 1,
  regency: 2,
  district: 3,
  school: 4,
}

/**
 * The stored values that may travel, optionally only `ids`. A non-Pemilik
 * sees school and region values within the export power's area, as on
 * Riwayat versi; a school without an NPSN or a region without its code
 * has no stable code and stays out.
 */
async function storedValues(client: QueryClientContract, staff: StaffUser, ids?: string[]) {
  const query = client
    .from('setting_values as v')
    .leftJoin('regions as rg', 'rg.id', 'v.region_id')
    .leftJoin('schools as sc', 'sc.id', 'v.school_id')
    .whereIn('v.level', [...PACKAGE_LEVELS])
    .whereNotNull('v.value')
    .whereNull('v.user_id')
    .whereNull('v.staff_user_id')
  if (ids) query.whereIn('v.id', ids)
  if (!hasRole(staff, 'owner')) {
    const scope = schoolScopeOf(staff, 'config_packages.export')
    const regions = regionScopeOf(staff, 'config_packages.export')
    query.where((outer) => {
      outer
        .where('v.level', 'global')
        .orWhere((inner) => applySchoolScope(inner.where('v.level', 'school'), scope, 'sc'))
        .orWhere((inner) => {
          inner.whereIn('v.level', ['province', 'regency', 'district'])
          if (regions === null) return
          inner.whereRaw(
            `v.region_id IN (SELECT r.id FROM regions r LEFT JOIN regions up ON up.id = r.parent_id
               WHERE r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
                 OR up.parent_id = ANY(?::bigint[]))`,
            [regions, regions, regions]
          )
        })
    })
  }
  const rows = (await query.select(
    'v.id',
    'v.key',
    'v.level',
    'v.value',
    'v.locked',
    'v.version',
    'rg.kemendagri_code as region_code',
    'rg.name as region_name',
    'sc.npsn',
    'sc.name as school_name'
  )) as StoredRow[]
  return rows
    .filter((row) => registry.has(row.key) && travels(registry.get(row.key), row.level))
    .filter((row) => row.level === 'global' || codeOf(row) !== null)
    .sort(
      (a, b) =>
        a.key.localeCompare(b.key) ||
        LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] ||
        (codeOf(a) ?? '').localeCompare(codeOf(b) ?? '')
    )
}

function codeOf(row: StoredRow) {
  if (row.level === 'global') return null
  return (row.level === 'school' ? row.npsn : row.region_code) || null
}

/** The values the export picker lists. */
export async function exportableValues(staff: StaffUser): Promise<ExportableValue[]> {
  await loadStaffAccess(staff)
  const rows = await staffReadTransaction((client) => storedValues(client, staff))
  return rows.map((row) => ({
    id: String(row.id),
    key: row.key,
    scopeLevel: row.level,
    scopeName: row.level === 'school' ? row.school_name : row.region_name,
    scopeCode: codeOf(row),
    valuePreview: previewOf(row.value),
    locked: row.locked,
  }))
}

/* ----------------------------------------------------------------------
 * Export
 * -------------------------------------------------------------------- */

/**
 * The signed package of the chosen values (ids of `exportableValues`;
 * an id that is not exportable is left out), recorded in
 * `setting_packages` and the staff log. The caller checks the power.
 */
export async function exportPackage(
  staff: StaffUser,
  ids: string[]
): Promise<{ packageId: number; file: PackageFile }> {
  if (exportForbiddenHere()) throw new PackageRefusedException('production')
  const key = packageKey()
  if (!key) throw new PackageRefusedException('no_key')
  const wanted = [...new Set(ids.filter((id) => /^\d{1,18}$/.test(id)))]
  if (wanted.length === 0) throw new PackageRefusedException('nothing_selected')
  if (wanted.length > MAX_PACKAGE_ITEMS) throw new PackageRefusedException('too_many_items')
  await loadStaffAccess(staff)

  return staffTransaction(async (client) => {
    const rows = await storedValues(client, staff, wanted)
    if (rows.length === 0) throw new PackageRefusedException('nothing_selected')
    const items: PackageItem[] = rows.map((row) => ({
      key: row.key,
      level: row.level,
      scope: codeOf(row),
      value: row.value,
      locked: row.locked,
      base_version: Number(row.version),
    }))
    const file = signPackage(items, key)
    const [stored] = (await client
      .table('setting_packages')
      .insert({
        direction: 'export',
        format_version: file.format_version,
        source_env: file.source_env,
        checksum: file.checksum,
        items: JSON.stringify(items),
        summary: JSON.stringify({ counts: { items: items.length } }),
        created_by_staff_id: staff.id,
        created_at: new Date(file.created_at),
      })
      .returning('id')) as { id: number | string }[]
    const packageId = Number(stored.id)
    await logStaffActivity(
      staff,
      'setting_package.exported',
      'package',
      packageId,
      { keys: [...new Set(items.map((item) => item.key))], count: items.length },
      client
    )
    return { packageId, file }
  })
}

/* ----------------------------------------------------------------------
 * Import
 * -------------------------------------------------------------------- */

/** Change-flow refusals as the reason a package item is skipped. */
const REFUSAL_REASONS: Partial<Record<Refusal, SkipReason>> = {
  level_not_allowed: 'not_portable',
  owner_only: 'no_right',
  no_power: 'no_right',
  out_of_scope: 'no_right',
  invalid_value: 'invalid_value',
  low_contrast: 'invalid_value',
  not_lockable: 'invalid_value',
  locked_above: 'locked_above',
  no_change: 'no_change',
}

/** Region ids by `level:code` and school ids by NPSN for the items' scopes. */
async function scopesOf(client: QueryClientContract, items: PackageItem[]) {
  const regionCodes = [
    ...new Set(
      items
        .filter((item) => ['province', 'regency', 'district'].includes(item.level) && item.scope)
        .map((item) => item.scope as string)
    ),
  ]
  const npsns = [
    ...new Set(
      items.filter((item) => item.level === 'school' && item.scope).map((item) => item.scope!)
    ),
  ]
  const regions = new Map<string, number>()
  const schools = new Map<string, number>()
  if (regionCodes.length > 0) {
    const rows = (await client
      .from('regions')
      .whereIn('kemendagri_code', regionCodes)
      .where('status', 'active')
      .select('id', 'level', 'kemendagri_code')) as {
      id: number
      level: string
      kemendagri_code: string
    }[]
    for (const row of rows) regions.set(`${row.level}:${row.kemendagri_code}`, Number(row.id))
  }
  if (npsns.length > 0) {
    const rows = (await client.from('schools').whereIn('npsn', npsns).select('id', 'npsn')) as {
      id: number
      npsn: string
    }[]
    for (const row of rows) schools.set(row.npsn, Number(row.id))
  }
  return { regions, schools }
}

function targetFor(
  item: PackageItem,
  scopes: { regions: Map<string, number>; schools: Map<string, number> }
): Target | null {
  if (item.level === 'global') return item.scope === null ? { level: 'global' } : null
  if (item.scope === null) return null
  if (item.level === 'school') {
    const schoolId = scopes.schools.get(item.scope)
    return schoolId ? { level: 'school', schoolId } : null
  }
  const regionId = scopes.regions.get(`${item.level}:${item.scope}`)
  return regionId ? { level: item.level, regionId } : null
}

/** The Ringkasan's notice for an import (prop `packageImport`). */
export interface PackageImportNotice {
  packageId: number
  skipped: SkippedItem[]
  /** When the file says it was made, ISO 8601 (the exporting server's clock). */
  createdAt: string
  /** The exporting server's environment, from the file header (`staging`). */
  sourceEnv: string
}

export interface ImportedPackage {
  packageId: number
  /** The change inputs for the Ringkasan (base version set by the draft). */
  inputs: ChangeInput[]
  skipped: SkippedItem[]
}

/**
 * Checks a package file and keeps it as an import (`setting_packages`
 * and the staff log) with its skipped items; returns the inputs that go
 * to the Ringkasan. Refuses the whole file (`PackageRefusedException`),
 * or `nothing_to_import` when every item is skipped. The caller checks
 * the power.
 */
export async function importPackage(staff: StaffUser, raw: Buffer): Promise<ImportedPackage> {
  const key = packageKey()
  if (!key) throw new PackageRefusedException('no_key')
  const file = readPackage(raw, key)
  await loadStaffAccess(staff)

  const skipped: SkippedItem[] = []
  const skip = (item: PackageItem, reason: SkipReason) =>
    skipped.push({ key: item.key, scopeCode: item.scope, scopeLevel: item.level, reason })

  const candidates: { item: PackageItem; input: ChangeInput }[] = []
  const scopes = await staffReadTransaction((client) => scopesOf(client, file.items))
  for (const item of file.items) {
    if (!registry.has(item.key)) {
      skip(item, 'unknown_key')
      continue
    }
    if (!travels(registry.get(item.key), item.level)) {
      skip(item, 'not_portable')
      continue
    }
    const target = targetFor(item, scopes)
    if (!target) {
      skip(item, 'scope_not_found')
      continue
    }
    candidates.push({
      item,
      input: { key: item.key, target, value: item.value, locked: item.locked },
    })
  }

  const refusals = await packageItemRefusals(
    staff,
    candidates.map((candidate) => candidate.input)
  )
  const inputs: ChangeInput[] = []
  for (const [index, { item, input }] of candidates.entries()) {
    const refusal = refusals[index]
    if (refusal === null) inputs.push(input)
    else skip(item, REFUSAL_REASONS[refusal] ?? 'not_portable')
  }
  if (inputs.length === 0) throw new PackageRefusedException('nothing_to_import')

  // Only items that may travel here are kept; the others are in `skipped` by key, no value.
  const kept = file.items.filter(
    (item) => registry.has(item.key) && travels(registry.get(item.key), item.level)
  )
  const fileCreatedAt = new Date(file.created_at).toISOString()
  const packageId = await staffTransaction(async (client) => {
    const [stored] = (await client
      .table('setting_packages')
      .insert({
        direction: 'import',
        format_version: file.format_version,
        source_env: file.source_env,
        checksum: file.checksum,
        items: JSON.stringify(kept),
        summary: JSON.stringify({
          counts: { items: file.items.length, proposed: inputs.length, skipped: skipped.length },
          skipped,
          file_created_at: fileCreatedAt,
        }),
        created_by_staff_id: staff.id,
      })
      .returning('id')) as { id: number | string }[]
    const id = Number(stored.id)
    await logStaffActivity(
      staff,
      'setting_package.imported',
      'package',
      id,
      {
        keys: [...new Set(inputs.map((input) => input.key))],
        count: inputs.length,
        skipped: skipped.length,
        source_env: file.source_env,
      },
      client
    )
    return id
  })
  return { packageId, inputs, skipped }
}

/**
 * The Ringkasan's notice for an import: its skipped items, when the
 * file says it was made and the environment it came from; null when the
 * import is not this staff member's.
 */
export async function importNotice(
  staff: StaffUser,
  packageId: number
): Promise<PackageImportNotice | null> {
  const row = (await staffReadTransaction((client) =>
    client
      .from('setting_packages')
      .where({ id: packageId, direction: 'import', created_by_staff_id: staff.id })
      .select('summary', 'source_env', 'created_at')
      .first()
  )) as
    | {
        summary: { skipped?: SkippedItem[]; file_created_at?: string } | null
        source_env: string
        created_at: Date | string
      }
    | undefined
  if (!row) return null
  const fileCreatedAt = row.summary?.file_created_at
  return {
    packageId,
    skipped: Array.isArray(row.summary?.skipped) ? row.summary.skipped : [],
    createdAt:
      typeof fileCreatedAt === 'string' && !Number.isNaN(Date.parse(fileCreatedAt))
        ? new Date(fileCreatedAt).toISOString()
        : new Date(row.created_at).toISOString(),
    sourceEnv: row.source_env,
  }
}

/* ----------------------------------------------------------------------
 * Recent packages
 * -------------------------------------------------------------------- */

export interface RecentPackage {
  id: number
  direction: 'export' | 'import'
  createdAt: string
  createdBy: string
  itemCount: number
  skippedCount: number
  requestId: number | null
  requestStatus: string | null
}

/** The last 20 packages, both directions. */
export async function recentPackages(): Promise<RecentPackage[]> {
  const rows = (await staffReadTransaction((client) =>
    client
      .from('setting_packages as p')
      .leftJoin('staff_users as s', 's.id', 'p.created_by_staff_id')
      .leftJoin('setting_change_requests as r', 'r.id', 'p.change_request_id')
      .orderBy('p.created_at', 'desc')
      .orderBy('p.id', 'desc')
      .limit(20)
      .select(
        'p.id',
        'p.direction',
        'p.created_at',
        'p.summary',
        'p.change_request_id',
        's.name as staff_name',
        'r.status as request_status'
      )
      .select(client.raw('jsonb_array_length(p.items) as item_count'))
  )) as {
    id: number | string
    direction: 'export' | 'import'
    created_at: Date | string
    summary: { counts?: { items?: number }; skipped?: unknown[] } | null
    change_request_id: number | string | null
    staff_name: string | null
    request_status: string | null
    item_count: number | string
  }[]
  return rows.map((row) => ({
    id: Number(row.id),
    direction: row.direction,
    createdAt: new Date(row.created_at).toISOString(),
    createdBy: row.staff_name ?? '',
    itemCount: Number(row.summary?.counts?.items ?? row.item_count),
    skippedCount: Array.isArray(row.summary?.skipped) ? row.summary.skipped.length : 0,
    requestId: row.change_request_id === null ? null : Number(row.change_request_id),
    requestStatus: row.request_status,
  }))
}
