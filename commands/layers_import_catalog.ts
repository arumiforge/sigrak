import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Imports the extracurricular catalog as the national base package of
 * the layer model (R1-07). The package stays `draft` until Tim
 * Validasi signs the catalog off (D-113); `--activate` publishes it, unless
 * Pemilik stopped the catalog in the data review (RS-62 §7.4).
 */
export default class LayersImportCatalog extends BaseCommand {
  static commandName = 'layers:import-catalog'
  static description =
    'Import docs/data/catalogs/extracurriculars.json as the national layer package'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.boolean({ description: 'Publish the package (after Tim Validasi sign-off)' })
  declare activate: boolean

  @flags.string({ description: 'Catalog file (default docs/data/catalogs/extracurriculars.json)' })
  declare file: string | undefined

  /**
   * Runs as the database owner (R3-12): national packages and layer domains are not the app role's to write.
   */
  async run() {
    const { withOwnerConnection } = await import('#tenancy/owner_connection')
    await withOwnerConnection(() => this.#import())
  }

  async #import() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    const { EXTRACURRICULAR_BASE_CODE, importExtracurricularCatalog } =
      await import('#layers/domains/extracurricular_import')
    const { isPackageStopped } = await import('../app/curriculum/data_review/package_stop.js')
    const { report, stopped } = await db.transaction(async (trx) => {
      const files = { sources: ['catalogs/extracurriculars.json'], code: EXTRACURRICULAR_BASE_CODE }
      const refused = this.activate && (await isPackageStopped(trx, files))
      const activate = this.activate && !refused
      return {
        report: await importExtracurricularCatalog(trx, { file: this.file, activate }),
        stopped: refused,
      }
    })
    if (stopped) {
      this.logger.error(
        'extracurricular: not activated, Pemilik stopped this catalog in the data review'
      )
      this.exitCode = 1
    }
    this.logger.success(
      `extracurricular: ${report.created} created, ${report.revised} revised, ${report.unchanged} unchanged; package ${report.status}`
    )
  }
}
