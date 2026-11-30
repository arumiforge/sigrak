import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Empties the development or test database (RS-38): drops the `public`
 * schema with every table, function, trigger and extension the
 * migrations made, and creates it again empty. `pnpm db:reset` and
 * `pnpm db:fresh` run it before the migrations; `migration:fresh`
 * cannot, because it leaves the functions behind. Refuses production
 * and staging (database/schema_reset.ts); staging is reset by dropping
 * the database (docs/server/data-contoh-staging.md).
 */
export default class DbReset extends BaseCommand {
  static commandName = 'db:reset'
  static description = 'Empty the development or test database (never production or staging)'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { default: env } = await import('#start/env')
    const { schemaResetRefusal, resetSchema } = await import('#database/schema_reset')
    const refusal = schemaResetRefusal({
      appEnv: env.get('APP_ENV') ?? null,
      nodeEnv: env.get('NODE_ENV'),
      appDomain: env.get('APP_DOMAIN'),
    })
    if (refusal) {
      this.logger.error(`Refused: ${refusal}.`)
      this.exitCode = 1
      return
    }

    const { default: db } = await import('@adonisjs/lucid/services/db')
    const { OWNER_CONNECTION } = await import('#tenancy/database_roles')
    await resetSchema(db.connection(OWNER_CONNECTION))
    this.logger.success(`Database ${env.get('DB_DATABASE')} is empty; run the migrations next`)
  }
}
