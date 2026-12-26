import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Whether a stopped portion got new content since the stop (RS-62 part a,
 * D-702; docs/drafts/data-validation-flow.md §7.4). Its layer package may
 * then still hold the old data, so "Pakai lagi" leaves the package a
 * draft. `content_changed_at` cannot tell this: a rollback and "Buka lagi
 * tinjauan" move it too. Only a stopped portion can carry the mark.
 *
 * RLS: unchanged, on (staff role and owner connection only).
 * Forward-only in production (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('data_review_units', (table) => {
      table.boolean('changed_since_stop').notNullable().defaultTo(false)
    })
    this.schema.raw(`
      ALTER TABLE data_review_units
        ADD CONSTRAINT data_review_units_changed_since_stop_check CHECK (
          NOT changed_since_stop OR stopped_at IS NOT NULL
        )
    `)
  }

  async down() {
    this.schema.alterTable('data_review_units', (table) => {
      table.dropColumn('changed_since_stop')
    })
  }
}
