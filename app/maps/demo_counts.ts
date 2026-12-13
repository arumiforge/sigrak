import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import {
  countLabel,
  maskCounts,
  showCount,
  smallCountLimit,
  type CountView,
} from './small_counts.js'

/**
 * Synthetic counts for the map spike (RS-14): "data contoh", made up
 * from a hash of each village code, never read from pupils or schools.
 * They cover the villages of Pati, Kudus and Jepara (the regencies of
 * SIGRAK's first schools) so the map has a realistic patch of data with
 * zeros, small counts and larger ones. The "<5" rule (small_counts.ts)
 * is applied here, on the server, before anything leaves.
 */

export const DEMO_REGENCIES = ['33.18', '33.19', '33.20'] as const

/** FNV-1a, 32 bit: the same code always gives the same count. */
function hash(text: string) {
  let value = 0x811c9dc5
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01000193) >>> 0
  }
  return value
}

/** About 30 % none, 25 % from 1 to 4, the rest 5–80, skewed low. */
export function demoCount(code: string) {
  const roll = hash(`${code}:roll`) % 100
  const size = (hash(`${code}:size`) % 10_000) / 10_000
  if (roll < 30) return 0
  if (roll < 55) return 1 + (hash(`${code}:small`) % 4)
  return 5 + Math.floor(75 * size * size)
}

type Row = { code: string; name: string; parent_code: string | null }

export type DemoRow = { code: string; name: string; parent: string; label: string }

export type DemoCounts = {
  view: CountView
  /** Village code → count for the map; 0 means "<5"; villages with none are left out. */
  villages: Record<string, number>
  /** District code → count (the exact village counts added up, then masked). */
  districts: Record<string, number>
  /** Regency code → count, for the map zoomed out furthest (D-493); masked the same way. */
  regencies: Record<string, number>
  districtRows: DemoRow[]
  villageRows: DemoRow[]
}

export async function demoCounts(
  view: CountView,
  client: QueryClientContract = db.connection()
): Promise<DemoCounts> {
  const rows = (await client
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .whereIn('r.level', ['district', 'village'])
    .where((query) => {
      for (const regency of DEMO_REGENCIES) query.orWhereLike('r.kemendagri_code', `${regency}.%`)
    })
    .orderBy('r.kemendagri_code')
    .select('r.kemendagri_code as code', 'r.name', 'p.kemendagri_code as parent_code')) as Row[]

  const districtNames = new Map<string, string>()
  const regencyNames = new Map<string, string>()
  const villageCounts = new Map<string, number>()
  const districtCounts = new Map<string, number>()
  const regencyCounts = new Map<string, number>()
  const villages: Row[] = []
  for (const row of rows) {
    if (row.code.length === 8) {
      districtNames.set(row.code, row.name)
      districtCounts.set(row.code, 0)
    } else {
      villages.push(row)
    }
  }
  for (const regency of await client
    .from('regions')
    .whereIn('kemendagri_code', [...DEMO_REGENCIES])
    .select('kemendagri_code as code', 'name')) {
    regencyNames.set(regency.code, regency.name)
  }
  for (const village of villages) {
    const count = demoCount(village.code)
    villageCounts.set(village.code, count)
    const district = village.code.slice(0, 8)
    districtCounts.set(district, (districtCounts.get(district) ?? 0) + count)
    const regency = village.code.slice(0, 5)
    regencyCounts.set(regency, (regencyCounts.get(regency) ?? 0) + count)
  }

  const limit = await smallCountLimit()
  const label = (count: number) => countLabel(showCount(count, view, limit), limit)
  return {
    view,
    villages: maskCounts(villageCounts, view, limit),
    districts: maskCounts(districtCounts, view, limit),
    regencies: maskCounts(regencyCounts, view, limit),
    districtRows: [...districtCounts].map(([code, count]) => ({
      code,
      name: districtNames.get(code) ?? code,
      parent: regencyNames.get(code.slice(0, 5)) ?? code.slice(0, 5),
      label: label(count),
    })),
    villageRows: villages
      .filter((village) => villageCounts.get(village.code)! > 0)
      .map((village) => ({
        code: village.code,
        name: village.name,
        parent: village.code.slice(0, 8),
        label: label(villageCounts.get(village.code)!),
      })),
  }
}
