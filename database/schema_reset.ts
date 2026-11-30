import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { PRODUCTION_DOMAINS } from '#database/staging/guard'

/**
 * Empties a development or test database for `pnpm db:reset` and
 * `pnpm db:fresh` (RS-38). `migration:fresh` drops only tables (and
 * views and types on request), so the functions, triggers and the
 * extension of the migrations stay behind and the first migration
 * fails on them. Dropping and recreating the schema removes everything
 * the migrations made; the cluster-wide roles `sigrak_app` and
 * `sigrak_staff` and the app login stay, and the migrations grant them
 * again. Nothing is rolled back (D-085 stays forward-only): the
 * migrations then run from the start on an empty schema.
 */

/** Where a reset may run: never production, never staging. */
export const SCHEMA_RESET_ENVIRONMENTS = ['development', 'test'] as const

export interface ResetEnvironment {
  /** stack.env's APP_ENV on the servers; unset locally. */
  appEnv?: string | null
  nodeEnv: string
  appDomain?: string | null
}

/**
 * Why a reset is refused here, or null when it may run.
 *
 * - NODE_ENV must be development or test (both servers run production).
 * - APP_ENV, when set, must be development or test as well.
 * - A production domain (sigrak.com) is refused in every case.
 */
export function schemaResetRefusal(input: ResetEnvironment): string | null {
  const appEnv = (input.appEnv ?? '').trim().toLowerCase()
  const nodeEnv = input.nodeEnv.trim().toLowerCase()
  const domain = (input.appDomain ?? '').trim().toLowerCase()
  const allowed = SCHEMA_RESET_ENVIRONMENTS as readonly string[]

  if (!allowed.includes(nodeEnv)) {
    return `NODE_ENV is "${nodeEnv}": only development and test databases may be reset`
  }
  if (appEnv !== '' && !allowed.includes(appEnv)) {
    return `APP_ENV is "${appEnv}": only development and test databases may be reset`
  }
  if (PRODUCTION_DOMAINS.some((name) => domain === name || domain.endsWith(`.${name}`))) {
    return `APP_DOMAIN ${domain} is a production domain`
  }
  return null
}

/**
 * Drops `schema` with everything in it and creates it again as a new
 * PostgreSQL 15+ database has it: the same owner (normally
 * `pg_database_owner`), USAGE for PUBLIC, CREATE only for the owner.
 * Runs in one transaction, so a failure leaves the schema as it was.
 * The connection must be the database owner (`--connection=owner`).
 */
export async function resetSchema(client: QueryClientContract, schema = 'public'): Promise<void> {
  const name = quoteIdentifier(schema)
  await client.transaction(async (trx) => {
    const found = await trx.rawQuery(
      `SELECT pg_get_userbyid(nspowner) AS owner,
              pg_has_role(current_user, nspowner, 'MEMBER') AS may_drop,
              obj_description(oid, 'pg_namespace') AS comment
         FROM pg_namespace WHERE nspname = ?`,
      [schema]
    )
    const row = found.rows[0] as
      { owner: string; may_drop: boolean; comment: string | null } | undefined
    if (row && !row.may_drop) {
      throw new Error(
        `${schema} belongs to ${row.owner}: reset as the database owner (--connection=owner)`
      )
    }
    const owner = quoteIdentifier(row?.owner ?? 'pg_database_owner')

    await trx.rawQuery(`DROP SCHEMA IF EXISTS ${name} CASCADE`)
    await trx.rawQuery(`CREATE SCHEMA ${name} AUTHORIZATION ${owner}`)
    await trx.rawQuery(`GRANT USAGE ON SCHEMA ${name} TO PUBLIC`)
    if (row?.comment) {
      await trx.rawQuery(`COMMENT ON SCHEMA ${name} IS ${quoteLiteral(row.comment)}`)
    }
  })
}

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`
}
