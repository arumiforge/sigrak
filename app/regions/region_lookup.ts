import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { RegionKind, RegionLevel } from '#models/region'
import type { RegionRef } from './school_directory.js'

/**
 * Reads of the region tree for addresses and pickers (D-492): one
 * region by its Kemendagri code with the regions above it, and a name
 * prefix search inside one parent. Reference data; any connection may
 * read it.
 */

export interface RegionPlace extends RegionRef {
  level: RegionLevel
  postalCode: string | null
  /** The regions above, top-down: province, kabupaten/kota, kecamatan. */
  ancestors: RegionRef[]
}

type Row = {
  id: number
  name: string
  level: RegionLevel
  regency_kind: string | null
  village_kind: string | null
  kemendagri_code: string
  postal_code: string | null
}

function kindOf(row: Row): RegionKind {
  if (row.level === 'regency') return (row.regency_kind ?? 'kabupaten') as RegionKind
  if (row.level === 'village') return (row.village_kind ?? 'desa') as RegionKind
  return row.level
}

const toRef = (row: Row): RegionRef => ({
  id: Number(row.id),
  name: row.name,
  kind: kindOf(row),
  code: row.kemendagri_code,
})

const COLUMNS = [
  'id',
  'name',
  'level',
  'regency_kind',
  'village_kind',
  'kemendagri_code',
  'postal_code',
]

export const RegionLookup = {
  /**
   * The region with this code (`33.19.03.2001`) and its ancestors, or
   * null for an unknown or malformed code. The ancestors' codes are the
   * prefixes of the code, so one query reads the whole path.
   */
  async byCode(code: string, client: QueryClientContract = db.connection()) {
    if (!/^\d{2}(\.\d{2}(\.\d{2}(\.\d{4})?)?)?$/.test(code)) return null
    const parts = code.split('.')
    const codes = parts.map((_, index) => parts.slice(0, index + 1).join('.'))
    const rows = (await client
      .from('regions')
      .whereIn('kemendagri_code', codes)
      .select(COLUMNS)
      .orderByRaw('length(kemendagri_code)')) as Row[]
    const region = rows.find((row) => row.kemendagri_code === code)
    if (!region) return null
    return {
      ...toRef(region),
      level: region.level,
      postalCode: region.postal_code,
      ancestors: rows.filter((row) => row !== region).map(toRef),
    } satisfies RegionPlace
  },

  /**
   * Active children of a region (or the provinces when `parentId` is
   * null) whose name starts with `prefix`, ignoring case, for pickers
   * (index `regions_name_prefix_index`). At most `limit` rows.
   */
  async search(
    parentId: number | null,
    prefix = '',
    limit = 50,
    client: QueryClientContract = db.connection()
  ) {
    const escaped = prefix
      .trim()
      .toLowerCase()
      .replace(/[\\%_]/g, (char) => `\\${char}`)
    const query = client
      .from('regions')
      .where('status', 'active')
      .whereRaw('lower(name) LIKE ?', [`${escaped}%`])
      .orderBy('name')
      .limit(limit)
      .select(COLUMNS)
    if (parentId === null) query.whereNull('parent_id')
    else query.where('parent_id', parentId)
    const rows = (await query) as Row[]
    return rows.map((row) => ({ ...toRef(row), postalCode: row.postal_code }))
  },
}
