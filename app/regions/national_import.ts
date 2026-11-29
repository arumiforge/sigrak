import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { RegencyKind, RegionLevel, VillageKind } from '#models/region'
import {
  parseRegencyName,
  REGION_CODE_PATTERNS,
  REGION_LEVELS,
  villageKindOf,
  type RegionSeed,
} from './region_list.js'

/**
 * The national region import (D-492, RS-21): every province, regency,
 * district and village of Indonesia from SIGRAK's copy of Fondasi's
 * `wilayah` set (`docs/data/wilayah/`), postal codes per village from
 * the `kodepos` copy (`docs/data/kodepos/`), and SIGRAK's own region
 * lists (`docs/data/regions/*.json`) on top for SIGRAK-specific fields
 * (Dapodik codes, names SIGRAK corrected).
 *
 * Idempotent by Kemendagri code; a row is written only when something
 * differs, and an import whose files (versions and SHA-256) equal the
 * last recorded one is skipped. Rows the national list no longer has
 * are left alone and counted (a retired region keeps its row).
 */

export class RegionImportError extends Error {}

type Manifest = Record<string, unknown> & { version?: unknown; file?: unknown; sha256?: unknown }

interface DataFile {
  version: string
  sha256: string
  manifest: Manifest
  rows: unknown
}

export interface NationalRow {
  code: string
  level: RegionLevel
  parentCode: string | null
  name: string
  regencyKind: RegencyKind | null
  villageKind: VillageKind | null
  postalCode: string | null
  dapodikCode: string | null
}

export interface RegionImportSummary {
  skipped: boolean
  importKey: string
  wilayahVersion: string
  kodeposVersion: string
  counts: Record<RegionLevel, number>
  total: number
  inserted: number
  updated: number
  unchanged: number
  villagesWithoutPostalCode: number
  /** Names SIGRAK's lists write differently from the national list (SIGRAK's win). */
  renamed: { code: string; national: string; sigrak: string }[]
  /** Codes in SIGRAK's lists that the national list lacks (written anyway). */
  missingFromNational: string[]
  /** Active rows in the database the national list does not have (left alone). */
  notInNational: number
}

const sha256 = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')

/**
 * Reads one Fondasi-style set folder: `manifest.json` names the gzipped
 * JSON file and its SHA-256, which must match the file.
 */
function readDataFile(dir: string, label: string): DataFile {
  let manifest: Manifest
  try {
    manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')) as Manifest
  } catch (error) {
    throw new RegionImportError(
      `${label}: cannot read ${join(dir, 'manifest.json')} (${(error as Error).message})`
    )
  }
  const { version, file } = manifest
  if (typeof version !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(version)) {
    throw new RegionImportError(`${label}: manifest version must be a date (YYYY-MM-DD)`)
  }
  const fileName = typeof file === 'string' ? file : (manifest.files as unknown[] | undefined)?.[0]
  if (typeof fileName !== 'string' || !/^[a-z0-9-]+\.json\.gz$/.test(fileName)) {
    throw new RegionImportError(`${label}: manifest names no .json.gz file`)
  }
  let buffer: Buffer
  try {
    buffer = readFileSync(join(dir, fileName))
  } catch (error) {
    throw new RegionImportError(`${label}: cannot read ${fileName} (${(error as Error).message})`)
  }
  const digest = sha256(buffer)
  const expected = manifest.sha256 ?? checksumFromSums(dir, fileName)
  if (typeof expected !== 'string' || expected !== digest) {
    throw new RegionImportError(`${label}: ${fileName} does not match its SHA-256`)
  }
  let rows: unknown
  try {
    rows = JSON.parse(gunzipSync(buffer).toString('utf8'))
  } catch (error) {
    throw new RegionImportError(
      `${label}: ${fileName} is not gzipped JSON (${(error as Error).message})`
    )
  }
  return { version, sha256: digest, manifest, rows }
}

/** The SHA-256 of `fileName` in the folder's SHA256SUMS, when the manifest has none. */
function checksumFromSums(dir: string, fileName: string) {
  try {
    for (const line of readFileSync(join(dir, 'SHA256SUMS'), 'utf8').split('\n')) {
      const match = line.match(/^([0-9a-f]{64}) [ *]?(.+)$/)
      if (match && match[2].trim() === fileName) return match[1]
    }
  } catch {
    return undefined
  }
  return undefined
}

function isPairList(rows: unknown): rows is [string, string][] {
  return (
    Array.isArray(rows) &&
    rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 2 &&
        typeof row[0] === 'string' &&
        typeof row[1] === 'string'
    )
  )
}

const levelOf = (code: string): RegionLevel | undefined =>
  REGION_LEVELS.find((level) => REGION_CODE_PATTERNS[level].test(code))

/**
 * Reads and checks the `wilayah` set: `[code, name]` pairs; every code
 * fits a level, appears once and has its parent in the set; regencies
 * are written "Kabupaten …" or "Kota …"; village codes give a desa or
 * kelurahan; the counts per level equal the manifest.
 */
export function readWilayah(dir: string) {
  const data = readDataFile(dir, 'wilayah')
  if (!isPairList(data.rows))
    throw new RegionImportError('wilayah: rows must be [code, name] pairs')
  const rows = new Map<string, NationalRow>()
  for (const [code, rawName] of data.rows) {
    const level = levelOf(code)
    if (!level) throw new RegionImportError(`wilayah ${code}: the code fits no level`)
    if (rows.has(code)) throw new RegionImportError(`wilayah ${code}: the code is listed twice`)
    let name = rawName.trim()
    if (name === '' || name.length > 100) {
      throw new RegionImportError(`wilayah ${code}: the name is empty or longer than 100`)
    }
    let regencyKind: RegencyKind | null = null
    if (level === 'regency') {
      if (!/^(Kabupaten|Kota) \S/.test(name)) {
        throw new RegionImportError(`wilayah ${code}: a regency is "Kabupaten …" or "Kota …"`)
      }
      const parsed = parseRegencyName(name)
      regencyKind = parsed.kind
      name = parsed.name
    }
    const villageKind = level === 'village' ? villageKindOf(code) : null
    if (level === 'village' && villageKind === null) {
      throw new RegionImportError(`wilayah ${code}: a village code starts with 1, 2 or 3`)
    }
    rows.set(code, {
      code,
      level,
      parentCode: level === 'province' ? null : code.slice(0, code.lastIndexOf('.')),
      name,
      regencyKind,
      villageKind,
      postalCode: null,
      dapodikCode: null,
    })
  }

  const counts: Record<RegionLevel, number> = { province: 0, regency: 0, district: 0, village: 0 }
  for (const row of rows.values()) {
    if (row.parentCode !== null && !rows.has(row.parentCode)) {
      throw new RegionImportError(`wilayah ${row.code}: the parent ${row.parentCode} is missing`)
    }
    counts[row.level]++
  }
  const expected: Record<RegionLevel, unknown> = {
    province: data.manifest.provinces,
    regency: data.manifest.regencies,
    district: data.manifest.districts,
    village: data.manifest.villages,
  }
  for (const level of REGION_LEVELS) {
    if (counts[level] !== expected[level]) {
      throw new RegionImportError(
        `wilayah: ${counts[level]} rows at level ${level}, the manifest says ${String(expected[level])}`
      )
    }
  }
  if (data.manifest.regions !== undefined && data.manifest.regions !== rows.size) {
    throw new RegionImportError(
      `wilayah: ${rows.size} rows, the manifest says ${String(data.manifest.regions)}`
    )
  }
  return { version: data.version, sha256: data.sha256, rows, counts }
}

/**
 * Reads and checks the `kodepos` set: `[village code, postal code]`
 * pairs, each village once, five digits, every code a village of the
 * given `wilayah` rows.
 */
export function readKodepos(dir: string, wilayah: Map<string, NationalRow>) {
  const data = readDataFile(dir, 'kodepos')
  if (!isPairList(data.rows)) {
    throw new RegionImportError('kodepos: rows must be [code, postal code] pairs')
  }
  const postalCodes = new Map<string, string>()
  for (const [code, postalCode] of data.rows) {
    if (wilayah.get(code)?.level !== 'village') {
      throw new RegionImportError(`kodepos ${code}: not a village of the wilayah set`)
    }
    if (!/^\d{5}$/.test(postalCode)) {
      throw new RegionImportError(`kodepos ${code}: the postal code must have 5 digits`)
    }
    if (postalCodes.has(code)) throw new RegionImportError(`kodepos ${code}: listed twice`)
    postalCodes.set(code, postalCode)
  }
  return { version: data.version, sha256: data.sha256, postalCodes }
}

/**
 * Puts SIGRAK's own region lists on top of the national rows: their
 * names, Dapodik codes and regency kinds win. Codes the national list
 * lacks are added (and reported) when their parent is known.
 */
function applySigrakLists(rows: Map<string, NationalRow>, lists: RegionSeed[]) {
  const renamed: RegionImportSummary['renamed'] = []
  const missingFromNational: string[] = []
  const visit = (node: RegionSeed, depth: number, parentCode: string | null) => {
    const level = REGION_LEVELS[depth]
    const row = rows.get(node.kemendagriCode)
    if (row) {
      if (row.name !== node.name) {
        renamed.push({ code: row.code, national: row.name, sigrak: node.name })
        row.name = node.name
      }
      if (node.dapodikCode) row.dapodikCode = node.dapodikCode
      if (level === 'regency' && node.regencyKind) row.regencyKind = node.regencyKind
    } else {
      missingFromNational.push(node.kemendagriCode)
      if (parentCode !== null && !rows.has(parentCode)) {
        throw new RegionImportError(`${node.kemendagriCode}: the parent ${parentCode} is missing`)
      }
      rows.set(node.kemendagriCode, {
        code: node.kemendagriCode,
        level,
        parentCode,
        name: node.name,
        regencyKind: level === 'regency' ? (node.regencyKind ?? 'kabupaten') : null,
        villageKind: level === 'village' ? villageKindOf(node.kemendagriCode) : null,
        postalCode: null,
        dapodikCode: node.dapodikCode ?? null,
      })
    }
    for (const child of node.children ?? []) visit(child, depth + 1, node.kemendagriCode)
  }
  for (const list of lists) visit(list, 0, null)
  return { renamed, missingFromNational }
}

/** Rows per INSERT; 92k rows go in about 20 statements. */
const BATCH = 5000

/**
 * Writes one level in batches. A row is updated only when one of its
 * national fields differs; a Dapodik code already in the database stays
 * when the lists give none; the status (a retired region) is never
 * touched. Returns how many rows were inserted and updated.
 */
async function upsertLevel(client: QueryClientContract, rows: NationalRow[], now: Date) {
  let inserted = 0
  let updated = 0
  for (let start = 0; start < rows.length; start += BATCH) {
    const batch = rows.slice(start, start + BATCH).map((row) => ({
      code: row.code,
      level: row.level,
      parent_code: row.parentCode,
      name: row.name,
      regency_kind: row.regencyKind,
      village_kind: row.villageKind,
      postal_code: row.postalCode,
      dapodik_code: row.dapodikCode,
    }))
    const result = await client.rawQuery(
      `
      INSERT INTO regions (level, parent_id, name, regency_kind, village_kind, postal_code,
                           kemendagri_code, dapodik_code, status, created_at, updated_at)
      SELECT x.level, p.id, x.name, x.regency_kind, x.village_kind, x.postal_code,
             x.code, x.dapodik_code, 'active', :now, :now
        FROM jsonb_to_recordset(:rows::jsonb) AS x(
               code text, level text, parent_code text, name text, regency_kind text,
               village_kind text, postal_code text, dapodik_code text)
        LEFT JOIN regions p ON p.kemendagri_code = x.parent_code
      ON CONFLICT (kemendagri_code) DO UPDATE SET
        level = EXCLUDED.level,
        parent_id = EXCLUDED.parent_id,
        name = EXCLUDED.name,
        regency_kind = EXCLUDED.regency_kind,
        village_kind = EXCLUDED.village_kind,
        postal_code = EXCLUDED.postal_code,
        dapodik_code = coalesce(EXCLUDED.dapodik_code, regions.dapodik_code),
        updated_at = EXCLUDED.updated_at
      WHERE (regions.level, regions.parent_id, regions.name, regions.regency_kind,
             regions.village_kind, regions.postal_code, regions.dapodik_code)
        IS DISTINCT FROM
            (EXCLUDED.level, EXCLUDED.parent_id, EXCLUDED.name, EXCLUDED.regency_kind,
             EXCLUDED.village_kind, EXCLUDED.postal_code,
             coalesce(EXCLUDED.dapodik_code, regions.dapodik_code))
      RETURNING (xmax = 0) AS inserted
      `,
      { now, rows: JSON.stringify(batch) }
    )
    for (const row of result.rows as { inserted: boolean }[]) {
      if (row.inserted) inserted++
      else updated++
    }
  }
  return { inserted, updated }
}

export interface NationalImportOptions {
  wilayahDir: string
  kodeposDir: string
  /** SIGRAK's region list files (`docs/data/regions/*.json`), read with `loadList`. */
  listFiles: string[]
  loadList: (path: string) => RegionSeed
  /** Import even when the files equal the last recorded import. */
  force?: boolean
}

/**
 * Runs the national import on `client` (a transaction on the owner
 * connection: the app role cannot write `regions`).
 */
export async function importNationalRegions(
  client: QueryClientContract,
  options: NationalImportOptions
): Promise<RegionImportSummary> {
  const wilayah = readWilayah(options.wilayahDir)
  const kodepos = readKodepos(options.kodeposDir, wilayah.rows)
  const lists = options.listFiles.map((path) => ({
    seed: options.loadList(path),
    sha256: sha256(readFileSync(path)),
  }))
  const importKey = [
    `wilayah:${wilayah.version}:${wilayah.sha256.slice(0, 16)}`,
    `kodepos:${kodepos.version}:${kodepos.sha256.slice(0, 16)}`,
    ...lists.map((list) => `list:${list.sha256.slice(0, 16)}`),
  ].join('|')

  const rows = wilayah.rows
  for (const [code, postalCode] of kodepos.postalCodes) rows.get(code)!.postalCode = postalCode
  const { renamed, missingFromNational } = applySigrakLists(
    rows,
    lists.map((list) => list.seed)
  )
  const counts: Record<RegionLevel, number> = { province: 0, regency: 0, district: 0, village: 0 }
  let villagesWithoutPostalCode = 0
  for (const row of rows.values()) {
    counts[row.level]++
    if (row.level === 'village' && row.postalCode === null) villagesWithoutPostalCode++
  }

  const summary: RegionImportSummary = {
    skipped: false,
    importKey,
    wilayahVersion: wilayah.version,
    kodeposVersion: kodepos.version,
    counts,
    total: rows.size,
    inserted: 0,
    updated: 0,
    unchanged: 0,
    villagesWithoutPostalCode,
    renamed,
    missingFromNational,
    notInNational: 0,
  }

  // Serialise imports: a second one waits, then sees the first one's record.
  await client.rawQuery(`LOCK TABLE region_imports IN EXCLUSIVE MODE`)
  const last = (await client
    .from('region_imports')
    .orderBy('id', 'desc')
    .select('import_key')
    .first()) as { import_key: string } | null
  const present = await client.from('regions').count('* as total').first()
  if (!options.force && last?.import_key === importKey && Number(present?.total) >= rows.size) {
    return { ...summary, skipped: true, unchanged: rows.size }
  }

  const now = new Date()
  for (const level of REGION_LEVELS) {
    const levelRows = [...rows.values()].filter((row) => row.level === level)
    const written = await upsertLevel(client, levelRows, now)
    summary.inserted += written.inserted
    summary.updated += written.updated
  }
  summary.unchanged = rows.size - summary.inserted - summary.updated

  const notInNational = await client.rawQuery(
    `SELECT count(*) AS total FROM regions
      WHERE status = 'active' AND NOT (kemendagri_code = ANY(?::text[]))`,
    [[...rows.keys()]]
  )
  summary.notInNational = Number(notInNational.rows[0]?.total ?? 0)

  await client.table('region_imports').insert({
    import_key: importKey,
    wilayah_version: wilayah.version,
    kodepos_version: kodepos.version,
    inserted: summary.inserted,
    updated: summary.updated,
    unchanged: summary.unchanged,
    total: summary.total,
    created_at: now,
  })
  return summary
}
