import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import env from '#start/env'
import { RLS_TABLES } from '#tests/rls_tables'

/**
 * Tables owned by one school through a parent row, without their own
 * school_id. Add a child table here when its migration adds childRls().
 */
const CHILD_TABLES = [
  'calendar_items',
  'catalog_items',
  'exam_participants',
  'generation_steps',
  'help_request_notes',
]

/**
 * Guards every later migration: a table with a school_id column (or a
 * listed child table) must have row-level security on, a policy for
 * sigrak_app, one for sigrak_staff and a read policy for
 * sigrak_staff_readonly (app/tenancy/rls.ts, D-469).
 */
test.group('Tenancy | RLS coverage', () => {
  test('every school-owned table has RLS and the three policies', async ({ assert }) => {
    const result = await db.connection('owner').rawQuery(
      `SELECT c.relname AS table,
              c.relrowsecurity AS rls,
              coalesce(array_agg(DISTINCT r.rolname::text) FILTER (WHERE r.rolname IS NOT NULL), '{}') AS roles
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = 'public'
         LEFT JOIN pg_policy p ON p.polrelid = c.oid
         LEFT JOIN pg_roles r ON r.oid = ANY(p.polroles)
        WHERE c.relkind = 'r'
          AND (c.relname = ANY(?) OR EXISTS (
                SELECT 1 FROM pg_attribute a
                 WHERE a.attrelid = c.oid AND a.attname = 'school_id' AND NOT a.attisdropped))
        GROUP BY c.relname, c.relrowsecurity
        ORDER BY c.relname`,
      [CHILD_TABLES]
    )
    const tables = result.rows as { table: string; rls: boolean; roles: string[] }[]

    assert.isAbove(tables.length, CHILD_TABLES.length)
    for (const row of tables) {
      assert.isTrue(row.rls, `${row.table}: row-level security is off`)
      assert.includeMembers(
        row.roles,
        ['sigrak_app', 'sigrak_staff', 'sigrak_staff_readonly'],
        `${row.table}: policies`
      )
    }
  })

  test('the static guard knows every table with RLS (tests/rls_tables.ts)', async ({ assert }) => {
    const result = await db.connection('owner').rawQuery(
      `SELECT c.relname AS table FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = 'public'
        WHERE c.relkind = 'r' AND c.relrowsecurity
        ORDER BY c.relname`
    )
    assert.deepEqual(
      (result.rows as { table: string }[]).map((row) => row.table),
      [...RLS_TABLES].sort()
    )
  })

  test('the default connection is the app login; only the owner connection owns', async ({
    assert,
  }) => {
    const app = await db.rawQuery(
      `SELECT current_user AS login, r.rolbypassrls, r.rolsuper,
              pg_has_role(current_user, 'sigrak_app', 'USAGE') AS app_member,
              pg_has_role(current_user, 'sigrak_staff', 'USAGE') AS staff_inherited
         FROM pg_roles r WHERE r.rolname = current_user`
    )
    assert.deepEqual(app.rows[0], {
      login: env.get('DB_APP_USER', 'sigrak_app_user'),
      rolbypassrls: false,
      rolsuper: false,
      app_member: true,
      staff_inherited: false,
    })
    const owner = await db.connection('owner').rawQuery('SELECT current_user AS login')
    assert.equal(owner.rows[0].login, env.get('DB_USER'))
    // The migrations bookkeeping is out of the app's reach.
    await assert.rejects(() => db.from('adonis_schema').count('* as total'), /permission denied/)
  })

  test('the app role cannot bypass RLS and does not own the tables', async ({ assert }) => {
    const roles = await db.connection('owner').rawQuery(
      `SELECT rolname, rolsuper, rolbypassrls, rolcanlogin FROM pg_roles
        WHERE rolname IN ('sigrak_app', 'sigrak_staff', 'sigrak_staff_readonly') ORDER BY rolname`
    )
    assert.deepEqual(roles.rows, [
      { rolname: 'sigrak_app', rolsuper: false, rolbypassrls: false, rolcanlogin: false },
      { rolname: 'sigrak_staff', rolsuper: false, rolbypassrls: false, rolcanlogin: false },
      {
        rolname: 'sigrak_staff_readonly',
        rolsuper: false,
        rolbypassrls: false,
        rolcanlogin: false,
      },
    ])

    const owned = await db.connection('owner').rawQuery(
      `SELECT count(*)::int AS count FROM pg_tables
        WHERE schemaname = 'public'
          AND tableowner IN ('sigrak_app', 'sigrak_staff', 'sigrak_staff_readonly')`
    )
    assert.equal(owned.rows[0].count, 0)
  })
})
