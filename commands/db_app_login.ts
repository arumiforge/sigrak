import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Creates or updates the app's login user (DB_APP_USER, DB_APP_PASSWORD)
 * as the database owner, for development and CI: the default connection
 * logs in as it (R3-12). The owner must be allowed to create roles (the
 * local and CI `sigrak` user is). On the server the roles script
 * `deploy/postgres/init/10-sigrak-roles.sh` does this instead, because
 * the owner there may not create roles. Run after the migrations, which
 * create the group roles; safe to run again.
 */
export default class DbAppLogin extends BaseCommand {
  static commandName = 'db:app-login'
  static description = "Create or update the app's login user (development and CI)"

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    const { default: env } = await import('#start/env')
    const { ensureAppLoginRole, OWNER_CONNECTION } = await import('#tenancy/database_roles')
    const user = env.get('DB_APP_USER', 'sigrak_app_user')
    await ensureAppLoginRole(db.connection(OWNER_CONNECTION), {
      user,
      password: env.get('DB_APP_PASSWORD')?.release() ?? 'sigrak_app',
    })
    this.logger.success(`App login ${user} ready`)
  }
}
