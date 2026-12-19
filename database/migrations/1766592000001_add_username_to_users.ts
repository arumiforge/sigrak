import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Username sign-in and initial passwords for school accounts (RS-92,
 * D-611, D-688).
 *
 * - `email` becomes optional: an account made with a username and an
 *   initial password, or through a WhatsApp link, may have no email.
 *   The unique `users_email_unique` index on `lower(email)` stays as it
 *   is: a unique index already lets any number of rows hold NULL, and
 *   the sign-in lookup (`byEmail`, `lower(email) = lower(?)`) keeps using
 *   it, which a partial index (`WHERE email IS NOT NULL`) would not.
 * - `username`: unique across SIGRAK on `lower(username)`; 3 to 30
 *   characters, a lowercase letter first, then lowercase letters,
 *   digits, `.`, `_` or `-`. No `@`, so the one sign-in field tells an
 *   email from a username.
 * - Every account has an email, a username or both.
 * - `password_change_required`: set for an initial password (made by
 *   the app or after a reset); the first sign-in must change it.
 *
 * `users` is not school-owned and has no RLS; the app login's table
 * grants cover the new columns.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('email', 254).nullable().alter()
      table.string('username', 30).nullable()
      table.boolean('password_change_required').notNullable().defaultTo(false)
      table.check(
        `username IS NULL OR username ~ '^[a-z][a-z0-9._-]{2,29}$'`,
        [],
        'users_username_format_check'
      )
      table.check(`email IS NOT NULL OR username IS NOT NULL`, [], 'users_email_or_username_check')
    })

    this.schema.raw(`CREATE UNIQUE INDEX users_username_unique ON users (lower(username))`)
  }

  async down() {
    this.schema.raw(`DROP INDEX IF EXISTS users_username_unique`)
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks(['users_username_format_check', 'users_email_or_username_check'])
      table.dropColumn('password_change_required')
      table.dropColumn('username')
      table.string('email', 254).notNullable().alter()
    })
  }
}
