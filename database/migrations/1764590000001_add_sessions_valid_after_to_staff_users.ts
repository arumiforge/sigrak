import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Signing a staff member out of every open session (D-482): resetting
 * their 2FA sets `sessions_valid_after` to now. Each admin. request
 * compares it with the moment its session signed in
 * (app/staff/staff_sessions.ts) and signs out a session that is older.
 * Null means no session has been ended this way.
 */
export default class extends BaseSchema {
  protected tableName = 'staff_users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.timestamp('sessions_valid_after', { useTz: true }).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('sessions_valid_after')
    })
  }
}
