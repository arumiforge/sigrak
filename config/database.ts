import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'
import pg from 'pg'

/**
 * int8 (bigint ids) as numbers, and date columns as plain "YYYY-MM-DD"
 * strings so no timezone shifts a calendar date.
 */
pg.types.setTypeParser(pg.types.builtins.INT8, (value) => Number.parseInt(value, 10))
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value)

const server = {
  host: env.get('DB_HOST'),
  port: env.get('DB_PORT'),
  database: env.get('DB_DATABASE'),
}
const debug = app.inDev && env.get('LOG_LEVEL') === 'debug'

/**
 * Two logins on the same database (R3-12):
 *
 * - `pg` (default): the app's login user, a member of the non-owner
 *   role `sigrak_app` without BYPASSRLS, so row-level security applies
 *   to every query. Web, exam, workers and the scheduler run on it;
 *   school rows are read and written inside tenantTransaction() /
 *   staffTransaction() / staffReadTransaction(), which set the tenant
 *   with SET LOCAL inside each transaction (D-429, app/tenancy).
 * - `owner`: the database owner. Only migrations, seeders and the
 *   commands that load shared reference data ask for it by name
 *   (`--connection=owner`, or `withOwnerConnection()` in a command);
 *   never a request or a job.
 *
 * PostgreSQL 18 in production and CI (D-398). Timestamps are stored as
 * timestamptz and shown in Asia/Jakarta (D-165).
 */
const dbConfig = defineConfig({
  connection: 'pg',

  connections: {
    pg: {
      client: 'pg',
      connection: {
        ...server,
        user: env.get('DB_APP_USER', 'sigrak_app_user'),
        password: env.get('DB_APP_PASSWORD')?.release(),
      },
      debug,
    },

    owner: {
      client: 'pg',
      connection: {
        ...server,
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD')?.release(),
      },
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
        /**
         * Migrations are forward-only (D-085): no rollbacks in production.
         */
        disableRollbacksInProduction: true,
      },
      seeders: {
        paths: ['database/seeders'],
      },
      schemaGeneration: {
        enabled: true,
        rulesPaths: ['./database/schema_rules.js'],
      },
      debug,
    },
  },
})

export default dbConfig
