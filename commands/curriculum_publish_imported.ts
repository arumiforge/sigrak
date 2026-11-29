import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * `node ace curriculum:publish-imported` (D-482): signs off and
 * publishes the seven curriculum versions imported in R1, on the
 * owner's decision. Idempotent: published versions are skipped, and a
 * version that was rolled back stays in draft until it is signed off
 * again in the console. Run it once after `curriculum:import` on
 * deploy; the demo seeder runs it too.
 */
export default class CurriculumPublishImported extends BaseCommand {
  static commandName = 'curriculum:publish-imported'
  static description = 'Sign off and publish the seven imported curriculum versions (D-482)'

  static options: CommandOptions = {
    startApp: true,
  }

  /**
   * Runs as the database owner (R3-12): shared reference data, published at deploy by the curriculum role.
   */
  async run() {
    const { withOwnerConnection } = await import('#tenancy/owner_connection')
    await withOwnerConnection(() => this.#import())
  }

  async #import() {
    const { publishImportedVersions } = await import('../app/curriculum/console/owner_decision.js')
    const report = await publishImportedVersions()
    for (const { code, outcome } of report) {
      const line = `${code}: ${outcome.replaceAll('_', ' ')}`
      if (outcome === 'published') this.logger.success(line)
      else if (outcome === 'missing' || outcome === 'no_data') this.logger.warning(line)
      else this.logger.info(line)
    }
    const published = report.filter((row) => row.outcome === 'published').length
    this.logger.info(`${published} version(s) published`)
  }
}
