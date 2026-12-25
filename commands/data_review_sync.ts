import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * `node ace data-review:sync [--by <staff email>]` (RS-62;
 * docs/drafts/data-validation-flow.md §4.2): brings the portions Tim
 * Validasi reviews in line with the data files. Idempotent.
 * `curriculum:import` and `curriculum:publish-imported` end with the
 * same sync. `--by` names who prepared the data, so that person cannot
 * decide on it (D-339).
 */
export default class DataReviewSync extends BaseCommand {
  static commandName = 'data-review:sync'
  static description = 'Sync the data review portions with the data files (idempotent)'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({
    description: 'Email of the staff member who prepared the data (they cannot decide on it)',
  })
  declare by?: string

  @flags.string({ description: 'Data directory (default: docs/data)' })
  declare root?: string

  /**
   * Runs as the database owner (R3-12): shared reference data, synced at deploy.
   */
  async run() {
    const { withOwnerConnection } = await import('#tenancy/owner_connection')
    await withOwnerConnection(() => this.#sync())
  }

  async #sync() {
    const { default: StaffUser } = await import('#models/staff_user')
    const { DataReviewFilesError } = await import('../app/curriculum/data_review/files.js')
    const { syncDataReview, syncSummary } = await import('../app/curriculum/data_review/sync.js')

    const staff = this.by
      ? await StaffUser.findBy('email', this.by.trim().toLowerCase())
      : undefined
    if (staff === null) {
      this.logger.error(`No staff account with the email ${this.by}`)
      this.exitCode = 1
      return
    }
    try {
      const report = await syncDataReview({ staffId: staff?.id, root: this.root })
      for (const { level, message } of syncSummary(report)) this.logger[level](message)
    } catch (error) {
      if (!(error instanceof DataReviewFilesError)) throw error
      this.logger.error(error.message)
      this.exitCode = 1
    }
  }
}
