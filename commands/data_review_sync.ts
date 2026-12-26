import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * `node ace data-review:sync [--by <staff email> [--portion <key or path>]…]` (RS-62;
 * docs/drafts/data-validation-flow.md §4.2): brings the portions Tim
 * Validasi reviews in line with the data files. Idempotent.
 * `curriculum:import` and `curriculum:publish-imported` end with the
 * same sync. `--by` names who prepared the new and changed portions, so
 * that person cannot decide on them (D-339); `--portion` names portions
 * that did not change. A `--by` that recorded nobody fails, and so does
 * a `--portion` whose files are not imported yet.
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

  @flags.array({
    description: 'With --by: a portion key or data file that person prepared earlier (repeatable)',
  })
  declare portion?: string[]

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

    if (this.portion?.length && !this.by) {
      this.logger.error('--portion needs --by: whose data is it?')
      this.exitCode = 1
      return
    }
    const staff = this.by
      ? await StaffUser.findBy('email', this.by.trim().toLowerCase())
      : undefined
    if (staff === null) {
      this.logger.error(`No staff account with the email ${this.by}`)
      this.exitCode = 1
      return
    }
    try {
      const report = await syncDataReview({
        staffId: staff?.id,
        portions: this.portion,
        root: this.root,
      })
      for (const { level, message } of syncSummary(report)) this.logger[level](message)
      if (staff && report.prepared.length === 0) {
        this.logger.error(
          report.skipped.length > 0
            ? `--by ${staff.email} recorded nobody: ${report.skipped.length} portion(s) were skipped, their files are not imported yet. Run curriculum:import --by ${staff.email} first`
            : `--by ${staff.email} recorded nobody: no portion is new or changed. Name the portions with --portion <key or path>`
        )
        this.exitCode = 1
      }
    } catch (error) {
      if (!(error instanceof DataReviewFilesError)) throw error
      this.logger.error(error.message)
      this.exitCode = 1
    }
  }
}
