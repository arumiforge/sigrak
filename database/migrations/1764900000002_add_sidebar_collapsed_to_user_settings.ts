import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * The collapsed sidebar of the app shell (UX-03, D-505): on screens of
 * 1024 px and wider the sidebar can shrink to an icon rail; the choice
 * is stored per person (school user or staff member) so it follows
 * them across devices. Off by default. Forward-only (D-085).
 */
export default class extends BaseSchema {
  protected tableName = 'user_settings'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('sidebar_collapsed').notNullable().defaultTo(false)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('sidebar_collapsed')
    })
  }
}
