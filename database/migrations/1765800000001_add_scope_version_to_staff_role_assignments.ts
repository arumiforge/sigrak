import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Staff scopes through the change flow (RS-74 part d, D-580;
 * docs/drafts/configuration-model.md §13, §17).
 *
 * - `staff_role_assignments.scope_version`: the version of the
 *   assignment's scope (regions, schools, levels, fields) for conflicts.
 *   A `staff_scope` change item carries the version it was drafted on
 *   (`baseVersion`); applying it writes the cleaned scope and bumps the
 *   version in the same transaction. Existing rows and rows created by
 *   a grant start at 0, meaning "never changed through the change
 *   flow"; the app then reads the history maximum (`config_versions`)
 *   so a removed and granted-again role does not restart below its
 *   history. Never negative.
 *
 * No other schema change: `setting_change_items.subject_kind` accepts
 * `staff_scope` since 1765100000001, `config_versions.subject_kind` has
 * no CHECK, and the app-role policies on both name
 * `subject_kind = 'setting'` (1765700000002), so schools never see a
 * `staff_scope` item or version. The table itself keeps its grants and
 * has no school_id (a row belongs to Tim SIGRAK, 1764500000001).
 * Forward-only (D-085).
 */
export default class extends BaseSchema {
  protected tableName = 'staff_role_assignments'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('scope_version').notNullable().defaultTo(0)
      table.check('scope_version >= 0', [], 'staff_role_assignments_scope_version_check')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['staff_role_assignments_scope_version_check'])
      table.dropColumn('scope_version')
    })
  }
}
