import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Display settings per person (Akun > Tampilan, D-285, D-503): one row
 * for a school user (app.) or a Tim SIGRAK staff member (admin.),
 * exactly one owner column set. A missing row means the defaults.
 *
 * - `motion`: the *Animasi* switch, `device` (Ikuti perangkat, the
 *   default), `reduce` (Kurangi) or `full` (Penuh); it drives Motion's
 *   `MotionConfig` and `html[data-motion]` (design-system.md, User
 *   switches).
 * - `keyboard_shortcuts`: the *Pintasan keyboard* switch (on by
 *   default); the shortcuts and the switch itself come with UX-04.
 *
 * The completion sound settings of D-285 join this row when the
 * generation notifications are built. No school_id, so no RLS: each
 * row belongs to one person and is read and written only by that
 * person's own requests.
 */
export default class extends BaseSchema {
  protected tableName = 'user_settings'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('user_id')
        .nullable()
        .unique()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .bigInteger('staff_user_id')
        .nullable()
        .unique()
        .references('id')
        .inTable('staff_users')
        .onDelete('CASCADE')
      table.string('motion', 10).notNullable().defaultTo('device')
      table.boolean('keyboard_shortcuts').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })
    this.schema.raw(`
      ALTER TABLE user_settings
        ADD CONSTRAINT user_settings_one_owner CHECK ((user_id IS NULL) <> (staff_user_id IS NULL)),
        ADD CONSTRAINT user_settings_motion CHECK (motion IN ('device', 'reduce', 'full'))
    `)
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
