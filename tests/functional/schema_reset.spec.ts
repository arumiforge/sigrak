import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { resetSchema } from '#database/schema_reset'
import { APP_ROLE, OWNER_CONNECTION } from '#tenancy/database_roles'

/**
 * `db:reset` (RS-38) drops a schema with what `migration:fresh` leaves
 * behind (functions, triggers, types, views) and creates it again with
 * the same owner and PUBLIC usage. The test resets a probe schema, not
 * `public`, so the test database keeps its migrations.
 */
const PROBE = 'rs38_reset_probe'

async function count(sql: string): Promise<number> {
  const result = await db.connection(OWNER_CONNECTION).rawQuery(sql, [PROBE])
  return Number(result.rows[0].count)
}

test.group('Database reset | schema', (group) => {
  group.each.teardown(async () => {
    await db.connection(OWNER_CONNECTION).rawQuery(`DROP SCHEMA IF EXISTS ${PROBE} CASCADE`)
  })

  test('drops tables, functions, triggers, types and views, keeps owner and usage', async ({
    assert,
  }) => {
    const owner = db.connection(OWNER_CONNECTION)
    await owner.rawQuery(`DROP SCHEMA IF EXISTS ${PROBE} CASCADE`)
    await owner.rawQuery(`CREATE SCHEMA ${PROBE}`)
    await owner.rawQuery(`COMMENT ON SCHEMA ${PROBE} IS 'probe schema'`)
    await owner.rawQuery(`CREATE TYPE ${PROBE}.mood AS ENUM ('ok', 'not_ok')`)
    await owner.rawQuery(
      `CREATE TABLE ${PROBE}.items (id bigserial PRIMARY KEY, mood ${PROBE}.mood, touched timestamptz)`
    )
    await owner.rawQuery(`CREATE VIEW ${PROBE}.item_ids AS SELECT id FROM ${PROBE}.items`)
    await owner.rawQuery(`
      CREATE FUNCTION ${PROBE}.touch() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN NEW.touched := now(); RETURN NEW; END $$
    `)
    await owner.rawQuery(
      `CREATE TRIGGER items_touch BEFORE INSERT ON ${PROBE}.items FOR EACH ROW EXECUTE FUNCTION ${PROBE}.touch()`
    )
    await owner.rawQuery(`GRANT USAGE ON SCHEMA ${PROBE} TO ${APP_ROLE}`)
    const before = await owner.rawQuery(
      `SELECT pg_get_userbyid(nspowner) AS owner FROM pg_namespace WHERE nspname = ?`,
      [PROBE]
    )

    // Twice in a row, like `pnpm db:fresh` run twice.
    await resetSchema(owner, PROBE)
    await resetSchema(owner, PROBE)

    const after = await owner.rawQuery(
      `SELECT pg_get_userbyid(nspowner) AS owner,
              obj_description(oid, 'pg_namespace') AS comment,
              has_schema_privilege(?, oid, 'USAGE') AS app_usage,
              has_schema_privilege(?, oid, 'CREATE') AS app_create
         FROM pg_namespace WHERE nspname = ?`,
      [APP_ROLE, APP_ROLE, PROBE]
    )
    assert.lengthOf(after.rows, 1)
    assert.equal(after.rows[0].owner, before.rows[0].owner)
    assert.equal(after.rows[0].comment, 'probe schema')
    // Usage through PUBLIC, as in a new database; CREATE stays with the owner.
    assert.isTrue(after.rows[0].app_usage)
    assert.isFalse(after.rows[0].app_create)

    const namespace = `(SELECT oid FROM pg_namespace WHERE nspname = ?)`
    assert.equal(await count(`SELECT count(*) FROM pg_class WHERE relnamespace = ${namespace}`), 0)
    assert.equal(await count(`SELECT count(*) FROM pg_proc WHERE pronamespace = ${namespace}`), 0)
    assert.equal(await count(`SELECT count(*) FROM pg_type WHERE typnamespace = ${namespace}`), 0)
  })

  test('creates a missing schema', async ({ assert }) => {
    const owner = db.connection(OWNER_CONNECTION)
    await owner.rawQuery(`DROP SCHEMA IF EXISTS ${PROBE} CASCADE`)
    await resetSchema(owner, PROBE)
    assert.equal(await count(`SELECT count(*) FROM pg_namespace WHERE nspname = ?`), 1)
  })
})
