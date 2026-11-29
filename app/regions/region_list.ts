import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { RegencyKind, RegionLevel, VillageKind } from '#models/region'

/**
 * One node of a region list (`docs/data/regions/*.json`, read by
 * `region_files.ts`). The level follows the depth: province → regency
 * (kabupaten/kota) → district (kecamatan) → village (desa/kelurahan).
 */
export interface RegionSeed {
  kemendagriCode: string
  dapodikCode?: string | null
  name: string
  regencyKind?: RegencyKind
  children?: RegionSeed[]
}

/** The levels of the region tree, top-down (D-466, D-492). */
export const REGION_LEVELS: readonly RegionLevel[] = ['province', 'regency', 'district', 'village']

/** Kemendagri code format per level: `33`, `33.19`, `33.19.03`, `33.19.03.2001`. */
export const REGION_CODE_PATTERNS: Record<RegionLevel, RegExp> = {
  province: /^\d{2}$/,
  regency: /^\d{2}\.\d{2}$/,
  district: /^\d{2}\.\d{2}\.\d{2}$/,
  village: /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/,
}

/**
 * Desa or kelurahan from a village code: the first digit of the last
 * part is 1 for a kelurahan and 2 for a desa (Permendagri 72/2019); 3
 * marks a desa adat (Papua, 14 villages in 2026-02-13), which is a
 * desa. Any other digit is not a village code: null.
 */
export function villageKindOf(code: string): VillageKind | null {
  const digit = code.split('.')[3]?.[0]
  if (digit === '1') return 'kelurahan'
  if (digit === '2' || digit === '3') return 'desa'
  return null
}

/**
 * Name key for matching the reference site's spelling against the
 * region list: case, spaces and punctuation do not count
 * ("Gunung Wungkal" = "Gunungwungkal").
 */
export function regionNameKey(name: string) {
  return name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Splits "Kabupaten Kudus" / "Kota Semarang" / "Kab. Pati" into kind
 * and name, as the directory files write the regency.
 */
export function parseRegencyName(label: string): { kind: RegencyKind; name: string } {
  const trimmed = label.trim()
  const match = trimmed.match(/^(Kabupaten|Kab\.|Kota)\s+(.+)$/i)
  if (!match) return { kind: 'kabupaten', name: trimmed }
  return { kind: match[1].toLowerCase() === 'kota' ? 'kota' : 'kabupaten', name: match[2].trim() }
}

/**
 * Writes a region list into `regions`, idempotent by Kemendagri code:
 * new codes are added, known codes get the current name, Dapodik code
 * and parent. Rows missing from the list are left alone (a retired
 * region keeps its row). Runs on the owner connection: the app role
 * cannot write reference data. Returns the number of rows written.
 */
export async function seedRegionList(client: QueryClientContract, root: RegionSeed) {
  let written = 0
  const now = new Date()

  async function write(node: RegionSeed, depth: number, parentId: number | null) {
    const level = REGION_LEVELS[depth]
    if (!level) throw new Error(`${node.kemendagriCode}: the region list is deeper than villages`)
    const [row] = (await client
      .knexQuery()
      .table('regions')
      .insert({
        level,
        parent_id: parentId,
        name: node.name,
        regency_kind: level === 'regency' ? (node.regencyKind ?? 'kabupaten') : null,
        village_kind: level === 'village' ? villageKindOf(node.kemendagriCode) : null,
        kemendagri_code: node.kemendagriCode,
        dapodik_code: node.dapodikCode ?? null,
        status: 'active',
        created_at: now,
        updated_at: now,
      })
      .onConflict('kemendagri_code')
      .merge([
        'level',
        'parent_id',
        'name',
        'regency_kind',
        'village_kind',
        'dapodik_code',
        'updated_at',
      ])
      .returning('id')) as { id: number }[]
    written++
    for (const child of node.children ?? []) {
      await write(child, depth + 1, row.id)
    }
  }

  await write(root, 0, null)
  return written
}
