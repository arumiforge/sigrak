import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { coveredProvinces, readTileIndex } from './tile_archives.js'

/**
 * Provinces that have schools but no map file yet (D-493). The owner
 * builds a province's archive with scripts/data/boundaries/tiles.sh
 * and publishes it with `node ace maps:publish`; the console names
 * the provinces still missing, so the owner knows which archive to
 * build.
 * An empty list means every province with schools is covered.
 */

export type MissingProvince = { code: string; name: string }

export async function provincesWithoutMaps(
  client: QueryClientContract = db.connection()
): Promise<MissingProvince[]> {
  const covered = new Set(coveredProvinces(await readTileIndex()))
  const rows = (await client
    .from('schools')
    .join('regions as regency', 'regency.id', 'schools.region_id')
    .join('regions as province', 'province.id', 'regency.parent_id')
    .where('province.level', 'province')
    .distinct('province.kemendagri_code as code', 'province.name')
    .orderBy('province.kemendagri_code')) as MissingProvince[]
  return rows
    .filter((row) => !covered.has(row.code))
    .map((row) => ({ code: row.code, name: row.name }))
}
