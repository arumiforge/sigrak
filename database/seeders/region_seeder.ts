import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { withOwnerConnection } from '#tenancy/owner_connection'
import db from '@adonisjs/lucid/services/db'
import { importNationalRegions } from '#regions/national_import'
import { nationalImportOptions } from '#regions/region_files'
import { importSchoolDirectory } from '#regions/school_directory_importer'

/**
 * The files of docs/data/schools loaded into the directory, in order.
 */
export const DIRECTORY_FILES = [
  'docs/data/schools/kudus.json',
  'docs/data/schools/jepara.json',
  'docs/data/schools/pati.json',
]

/**
 * Reference data for regions (R1-04, D-492): all regions of Indonesia
 * down to villages with postal codes (`regions:import`, SIGRAK's lists
 * in docs/data/regions on top) and the NPSN directory of Kudus, Jepara
 * and Pati from docs/data/schools. Idempotent; safe in every
 * environment.
 */
export default class RegionSeeder extends BaseSeeder {
  /**
   * Seeds as the database owner (`withOwnerConnection`, R3-12): reference
   * data and demo rows of every school, written without a tenant.
   */
  async run() {
    await withOwnerConnection(() => this.#seed())
  }

  async #seed() {
    const regions = await db.transaction((trx) =>
      importNationalRegions(trx, nationalImportOptions())
    )
    if (regions.missingFromNational.length > 0) {
      logger.warn(`regions not in the national list: ${regions.missingFromNational.join(', ')}`)
    }
    for (const file of DIRECTORY_FILES) {
      const result = await importSchoolDirectory(app.makePath(file))
      if (result.unmatchedDistricts.length > 0) {
        logger.warn(
          `${result.regency}: kecamatan not in the region list: ${result.unmatchedDistricts.join(', ')}`
        )
      }
    }
  }
}
