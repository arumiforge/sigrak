import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_READ_ROLE } from '#tenancy/database_roles'

/**
 * The default a text item was written against (RS-75 part b, D-583):
 * `setting_change_items.default_hash` holds the sha256 (hex) of the
 * lang-file text when a `text` item is proposed. If the lang file
 * changes while the request waits, the apply closes the request as
 * `failed` with a note instead of saving a text written for another
 * default. Null for every other kind of item.
 *
 * The SELECT grants of this table are per column since 1765200000001
 * (the encrypted column stays staff-only), so the app role and the
 * read-only staff role get the new column by name; the staff role reads
 * the whole table. The row policies are unchanged. Forward-only (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('setting_change_items', (table) => {
      table.string('default_hash', 64).nullable()
      table.check(
        `default_hash IS NULL OR (subject_kind = 'text' AND default_hash ~ '^[0-9a-f]{64}$')`,
        [],
        'setting_change_items_default_hash_check'
      )
    })
    this.schema.raw(
      `GRANT SELECT (default_hash) ON setting_change_items TO ${APP_ROLE}, ${STAFF_READ_ROLE}`
    )
  }

  async down() {
    this.schema.raw(
      `REVOKE SELECT (default_hash) ON setting_change_items FROM ${APP_ROLE}, ${STAFF_READ_ROLE}`
    )
    this.schema.alterTable('setting_change_items', (table) => {
      table.dropChecks(['setting_change_items_default_hash_check'])
      table.dropColumn('default_hash')
    })
  }
}
