import db from '@adonisjs/lucid/services/db'
import { OWNER_CONNECTION } from './database_roles.js'

/**
 * Runs `work` with the database owner as the default connection, for
 * the few one-off commands and seeders that load shared reference data
 * the app role may not write (regions, the school directory, national
 * layer packages, the curriculum). Models without a connection of
 * their own and `db.*` calls inside use the owner; tenant models keep
 * the app login. The default goes back to the app login afterwards.
 *
 * Never call it from a request or a job: those always run as the app
 * login under row-level security (R3-12). The switch is process-wide
 * while `work` runs, which is safe in a one-off command process and in
 * the serial test runner, not in a server.
 */
export async function withOwnerConnection<T>(work: () => Promise<T>): Promise<T> {
  const previous = db.primaryConnectionName
  db.primaryConnectionName = OWNER_CONNECTION
  try {
    return await work()
  } finally {
    db.primaryConnectionName = previous
  }
}
