import { BaseSchema } from '@adonisjs/lucid/schema'
import { dropRls, staffPolicy } from '../../app/tenancy/rls.js'
import { APP_ROLE } from '../../app/tenancy/database_roles.js'

/**
 * Saved views of the shared data table (UX-05, interaction-patterns.md
 * "Data tables"): a person's own named views of one table — search,
 * filters, sort, visible columns, column order, widths, pinning and
 * density. One owner per row, like `recent_items`: a school user (app.)
 * or a Tim SIGRAK staff member (admin.).
 *
 * - `school_id`: the school the app. request ran as, NULL for a teacher
 *   without a school (D-459) and for staff rows. Views are kept per
 *   person and school, so a teacher in two schools has each school's
 *   own views.
 * - `table_key`: which table (`console.staff`, `school.teachers`, …).
 * - `state`: the view as JSON, checked and trimmed by the server
 *   (app/table_views/view_state.ts) before it is stored.
 * - `is_default`: at most one default view per person, school and
 *   table (partial unique index); it opens when the page has no table
 *   state in its URL.
 *
 * RLS as in `recent_items` (R1-01, D-429): a row is visible and
 * writable only for its own user in the school the transaction runs as
 * (or with no school when none is set). Staff rows have no user and
 * are reached only through the staff roles, whose queries filter on
 * `staff_user_id`.
 */
export default class extends BaseSchema {
  protected tableName = 'table_views'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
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
      table.string('table_key', 60).notNullable()
      table.string('name', 60).notNullable()
      table.jsonb('state').notNullable()
      table.boolean('is_default').notNullable().defaultTo(false)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })
    const statements = [
      `ALTER TABLE table_views
         ADD CONSTRAINT table_views_one_owner CHECK ((user_id IS NULL) <> (staff_user_id IS NULL)),
         ADD CONSTRAINT table_views_staff_no_school CHECK (staff_user_id IS NULL OR school_id IS NULL),
         ADD CONSTRAINT table_views_state_object CHECK (jsonb_typeof(state) = 'object')`,
      // Names are unique per person, school and table, ignoring case; NULL schools count as equal.
      `CREATE UNIQUE INDEX table_views_user_name
         ON table_views (user_id, school_id, table_key, lower(name)) NULLS NOT DISTINCT
         WHERE user_id IS NOT NULL`,
      `CREATE UNIQUE INDEX table_views_staff_name
         ON table_views (staff_user_id, table_key, lower(name)) WHERE staff_user_id IS NOT NULL`,
      // At most one default view per person, school and table.
      `CREATE UNIQUE INDEX table_views_user_default
         ON table_views (user_id, school_id, table_key) NULLS NOT DISTINCT
         WHERE user_id IS NOT NULL AND is_default`,
      `CREATE UNIQUE INDEX table_views_staff_default
         ON table_views (staff_user_id, table_key) WHERE staff_user_id IS NOT NULL AND is_default`,

      `ALTER TABLE table_views ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY table_views_school ON table_views FOR ALL TO ${APP_ROLE}
         USING (user_id = app_user_id() AND school_id IS NOT DISTINCT FROM app_school_id())
         WITH CHECK (user_id = app_user_id() AND school_id IS NOT DISTINCT FROM app_school_id())`,
      ...staffPolicy('table_views'),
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
