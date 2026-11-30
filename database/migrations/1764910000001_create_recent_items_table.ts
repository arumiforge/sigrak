import { BaseSchema } from '@adonisjs/lucid/schema'
import { dropRls, staffPolicy } from '../../app/tenancy/rls.js'
import { APP_ROLE } from '../../app/tenancy/database_roles.js'

/**
 * Terakhir dibuka in the command palette (UX-04, D-505): the last pages
 * and records a person opened, from the palette or from normal
 * navigation. One owner per row: a school user (app.) or a Tim SIGRAK
 * staff member (admin.), like `user_settings`.
 *
 * - `school_id`: the school the app. request ran as, NULL for a teacher
 *   without a school (D-459) and for staff rows. The list is kept per
 *   person and school, so a teacher in two schools sees each school's
 *   own list.
 * - `href`: an app path (validated: one leading `/`, no scheme, no
 *   fragment); `title` and `icon` as the palette shows the row; `kind`
 *   `page` or `record`.
 * - `opened_at`: bumped on every open; the server keeps the newest 8
 *   per owner (and school) and deletes the rest on each write.
 *
 * RLS: unlike `user_settings` the table has a `school_id`, so it gets
 * row-level security like every school-owned table (the coverage test
 * requires it). The app policy is stricter than the school default:
 * a row is visible and writable only for its own user in the school
 * the transaction runs as (or with no school when none is set), so
 * a person never reads another person's list, even in the same
 * school. Staff rows have no user and are reached only through the
 * staff roles (staffTransaction / staffReadTransaction), whose queries
 * filter on `staff_user_id`.
 */
export default class extends BaseSchema {
  protected tableName = 'recent_items'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.bigInteger('user_id').nullable().references('id').inTable('users').onDelete('CASCADE')
      table
        .bigInteger('staff_user_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('CASCADE')
      table
        .bigInteger('school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('href', 500).notNullable()
      table.string('title', 120).notNullable()
      table.string('icon', 40).notNullable().defaultTo('file')
      table.string('kind', 10).notNullable()
      table.timestamp('opened_at', { useTz: true }).notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['staff_user_id', 'opened_at'])
    })
    const statements = [
      `ALTER TABLE recent_items
         ADD CONSTRAINT recent_items_one_owner CHECK ((user_id IS NULL) <> (staff_user_id IS NULL)),
         ADD CONSTRAINT recent_items_staff_no_school CHECK (staff_user_id IS NULL OR school_id IS NULL),
         ADD CONSTRAINT recent_items_kind CHECK (kind IN ('page', 'record'))`,
      // One row per page for a person in a school; NULL schools count as equal.
      `CREATE UNIQUE INDEX recent_items_user_unique
         ON recent_items (user_id, school_id, href) NULLS NOT DISTINCT
         WHERE user_id IS NOT NULL`,
      `CREATE UNIQUE INDEX recent_items_staff_unique
         ON recent_items (staff_user_id, href) WHERE staff_user_id IS NOT NULL`,
      `CREATE INDEX recent_items_user_opened ON recent_items (user_id, school_id, opened_at)`,

      `ALTER TABLE recent_items ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY recent_items_school ON recent_items FOR ALL TO ${APP_ROLE}
         USING (user_id = app_user_id() AND school_id IS NOT DISTINCT FROM app_school_id())
         WITH CHECK (user_id = app_user_id() AND school_id IS NOT DISTINCT FROM app_school_id())`,
      ...staffPolicy('recent_items'),
    ]
    for (const sql of statements) {
      this.schema.raw(sql)
    }
  }

  async down() {
    for (const sql of dropRls(this.tableName)) this.schema.raw(sql)
    this.schema.dropTable(this.tableName)
  }
}
