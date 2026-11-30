import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Arsip for Acara and Cerita Sekolah (UX-05, D-510): the console's bulk
 * "Arsipkan" sets `archived_at` and `archived_by_staff_id` instead of
 * deleting. An archived post keeps its status, but leaves the console
 * list and sigrak.com until "Urungkan" or "Pulihkan" clears both
 * columns. The partial indexes serve the public pages, which only read
 * posts that are not archived. Forward-only (D-085).
 */
export default class extends BaseSchema {
  async up() {
    for (const tableName of ['events', 'stories']) {
      this.schema.alterTable(tableName, (table) => {
        table.timestamp('archived_at', { useTz: true }).nullable()
        table
          .bigInteger('archived_by_staff_id')
          .nullable()
          .references('id')
          .inTable('staff_users')
          .onDelete('SET NULL')
        table.check(
          `archived_at IS NOT NULL OR archived_by_staff_id IS NULL`,
          [],
          `${tableName}_archived_by_check`
        )
      })
    }
    this.schema.raw(
      `CREATE INDEX events_public_starts_at_index ON events (starts_at) WHERE status = 'published' AND archived_at IS NULL`
    )
    this.schema.raw(
      `CREATE INDEX stories_public_published_at_index ON stories (published_at) WHERE status = 'published' AND archived_at IS NULL`
    )
  }
}
