import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Imports every region of Indonesia down to villages (D-492): SIGRAK's
 * copies of the `wilayah` and `kodepos` sets in docs/data, with
 * SIGRAK's own lists in docs/data/regions on top. Idempotent; skipped
 * when the files equal the last import (`--force` imports anyway).
 * Runs in the deploy's reference-data step (bin/role `curriculum`).
 *
 *   node ace regions:import
 */
export default class RegionsImport extends BaseCommand {
  static commandName = 'regions:import'
  static description = 'Import all regions of Indonesia down to villages, with postal codes'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.boolean({ description: 'Import even when the files equal the last import' })
  declare force: boolean

  /**
   * Runs as the database owner (R3-12): the app role cannot write regions.
   */
  async run() {
    const { withOwnerConnection } = await import('#tenancy/owner_connection')
    await withOwnerConnection(() => this.#import())
  }

  async #import() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    const { importNationalRegions, RegionImportError } = await import('#regions/national_import')
    const { nationalImportOptions } = await import('#regions/region_files')

    const started = performance.now()
    try {
      const result = await db.transaction((trx) =>
        importNationalRegions(trx, nationalImportOptions(this.force))
      )
      const seconds = ((performance.now() - started) / 1000).toFixed(1)
      const { province, regency, district, village } = result.counts
      if (result.skipped) {
        this.logger.info(
          `Regions ${result.wilayahVersion} (postal codes ${result.kodeposVersion}) already imported; nothing to do`
        )
        return
      }
      this.logger.success(
        `Regions ${result.wilayahVersion}: ${province} provinces, ${regency} regencies, ` +
          `${district} districts, ${village} villages; ${result.inserted} added, ` +
          `${result.updated} updated, ${result.unchanged} unchanged (${seconds} s)`
      )
      if (result.villagesWithoutPostalCode > 0) {
        this.logger.warning(`${result.villagesWithoutPostalCode} villages have no postal code`)
      }
      for (const row of result.renamed) {
        this.logger.info(`${row.code}: SIGRAK name "${row.sigrak}" (national "${row.national}")`)
      }
      if (result.missingFromNational.length > 0) {
        this.logger.warning(
          `Codes in docs/data/regions the national list lacks: ${result.missingFromNational.join(', ')}`
        )
      }
      if (result.notInNational > 0) {
        this.logger.warning(
          `${result.notInNational} active regions in the database are not in the national list`
        )
      }
    } catch (error) {
      if (!(error instanceof RegionImportError)) throw error
      this.logger.error(error.message)
      this.exitCode = 1
    }
  }
}
