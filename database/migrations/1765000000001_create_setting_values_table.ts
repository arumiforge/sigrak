import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * Setting values and their cache stamps (RS-73 part a, D-557, D-558;
 * docs/drafts/configuration-model.md §4, §16, §17).
 *
 * - `setting_values`: one value per key and scope. The registry in
 *   `app/configuration/registry/` defines every key, its type and its
 *   default; this table holds values only. `level` names the scope:
 *   `global`, a region layer (`province`, `regency`, `district`, with
 *   `region_id`), `school` (`school_id`) or `user` (`user_id` for a
 *   school user, `staff_user_id` for Tim SIGRAK). A CHECK keeps exactly
 *   the scope columns of the level. Secrets go to `value_encrypted`
 *   (part c), never to `value`.
 * - `config_stamps`: one stamp per scope (`global`, `region:<id>`,
 *   `school:<id>`, `user:<id>`, `staff:<id>`), taken from one sequence
 *   by a SECURITY DEFINER trigger in the transaction of every change, so
 *   a stamp never repeats, not even after the table is emptied. Readers
 *   compare stamps before they reuse a cached value (§16). The app role
 *   reads stamps and never writes them.
 *
 * RLS: the app role reads global, region and user rows and its own
 * school's rows; it writes only user rows (display settings, written by
 * the person's own request, as `user_settings` was) and its own school's
 * rows. Global and region values are written by staff
 * (`staffTransaction`).
 *
 * The values of `app_settings` and `user_settings` are copied in (§5);
 * both old tables stay, unused, until a later migration drops them.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.createTable('setting_values', (table) => {
      table.bigIncrements('id')
      table.string('key', 120).notNullable()
      table.string('level', 10).notNullable()
      table
        .bigInteger('region_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('CASCADE')
      table
        .bigInteger('school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
        .index()
      table
        .bigInteger('user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .index()
      table
        .bigInteger('staff_user_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('CASCADE')
        .index()
      table.jsonb('value').nullable()
      table.text('value_encrypted').nullable()
      table.boolean('locked').notNullable().defaultTo(false)
      table.integer('version').notNullable().defaultTo(1)
      table
        .bigInteger('updated_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table
        .bigInteger('updated_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      // The change request that applied this value (part b adds the table and the key).
      table.bigInteger('change_request_id').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })

    this.schema.raw(`
      ALTER TABLE setting_values
        ADD CONSTRAINT setting_values_level CHECK (
          level IN ('global', 'province', 'regency', 'district', 'school', 'user')
        ),
        ADD CONSTRAINT setting_values_scope CHECK (
          CASE level
            WHEN 'global' THEN region_id IS NULL AND school_id IS NULL
              AND user_id IS NULL AND staff_user_id IS NULL
            WHEN 'school' THEN school_id IS NOT NULL AND region_id IS NULL
              AND user_id IS NULL AND staff_user_id IS NULL
            WHEN 'user' THEN region_id IS NULL AND school_id IS NULL
              AND ((user_id IS NULL) <> (staff_user_id IS NULL))
            ELSE region_id IS NOT NULL AND school_id IS NULL
              AND user_id IS NULL AND staff_user_id IS NULL
          END
        ),
        ADD CONSTRAINT setting_values_one_value CHECK (
          (value IS NULL) <> (value_encrypted IS NULL)
        ),
        ADD CONSTRAINT setting_values_unique_scope UNIQUE NULLS NOT DISTINCT
          (key, level, region_id, school_id, user_id, staff_user_id)
    `)
    this.schema.raw(
      `CREATE INDEX setting_values_region_index ON setting_values (region_id) WHERE region_id IS NOT NULL`
    )

    this.schema.createTable('config_stamps', (table) => {
      table.string('scope_key', 40).primary()
      table.bigInteger('stamp').notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
    })
    this.schema.raw(`CREATE SEQUENCE config_stamp_seq`)
    this.schema.raw(`REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON config_stamps FROM ${APP_ROLE}`)

    this.schema.raw(`
      CREATE FUNCTION setting_scope_key(level text, region_id bigint, school_id bigint,
        user_id bigint, staff_user_id bigint) RETURNS text
      LANGUAGE sql IMMUTABLE AS $$
        SELECT CASE level
          WHEN 'global' THEN 'global'
          WHEN 'school' THEN 'school:' || school_id
          WHEN 'user' THEN CASE WHEN user_id IS NOT NULL
            THEN 'user:' || user_id ELSE 'staff:' || staff_user_id END
          ELSE 'region:' || region_id
        END
      $$
    `)
    this.schema.raw(`
      CREATE FUNCTION config_bump_stamp(scope text) RETURNS void
      LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
        INSERT INTO public.config_stamps (scope_key, stamp, updated_at)
        VALUES (scope, nextval('public.config_stamp_seq'), now())
        ON CONFLICT (scope_key) DO UPDATE
          SET stamp = EXCLUDED.stamp, updated_at = EXCLUDED.updated_at
      $$
    `)
    this.schema.raw(`
      CREATE FUNCTION setting_values_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      BEGIN
        IF TG_OP <> 'INSERT' THEN
          PERFORM public.config_bump_stamp(public.setting_scope_key(OLD.level, OLD.region_id, OLD.school_id,
            OLD.user_id, OLD.staff_user_id));
        END IF;
        IF TG_OP <> 'DELETE' THEN
          PERFORM public.config_bump_stamp(public.setting_scope_key(NEW.level, NEW.region_id, NEW.school_id,
            NEW.user_id, NEW.staff_user_id));
        END IF;
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION config_bump_stamp(text) FROM PUBLIC`)
    this.schema.raw(
      `REVOKE ALL ON FUNCTION setting_scope_key(text, bigint, bigint, bigint, bigint) FROM PUBLIC`
    )
    this.schema.raw(`
      CREATE TRIGGER setting_values_bump AFTER INSERT OR UPDATE OR DELETE ON setting_values
        FOR EACH ROW EXECUTE FUNCTION setting_values_bump()
    `)

    // RLS: the app role reads the global and region rows, its own
    // school's rows and the signed-in person's own rows (`app_user_id()`,
    // set by tenantTransaction); it writes only the last two. Staff
    // members' own rows (`staff_user_id`) are for the staff roles only.
    // FOR ALL with the write rule plus a SELECT-only policy with the
    // read rule (permissive policies are OR-ed per command).
    const writable = `(level = 'school' AND school_id = app_school_id())
      OR (level = 'user' AND user_id = app_user_id())`
    for (const sql of [
      `ALTER TABLE setting_values ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY setting_values_school ON setting_values FOR ALL TO ${APP_ROLE}
         USING (${writable}) WITH CHECK (${writable})`,
      `CREATE POLICY setting_values_read ON setting_values FOR SELECT TO ${APP_ROLE}
         USING (level IN ('global', 'province', 'regency', 'district'))`,
      ...staffPolicy('setting_values'),
    ]) {
      this.schema.raw(sql)
    }

    // Copy the values in (§5). Renamed keys follow the inventory.
    this.schema.raw(`
      INSERT INTO setting_values (key, level, value, updated_by_staff_id, created_at, updated_at)
      SELECT CASE key
          WHEN 'early_access.school_quota' THEN 'early_access.quota.school'
          WHEN 'early_access.teacher_quota' THEN 'early_access.quota.teacher'
          WHEN 'early_access.enabled' THEN 'features.early_access'
          ELSE key
        END,
        'global', value, updated_by_staff_id, created_at, updated_at
      FROM app_settings
      ON CONFLICT DO NOTHING
    `)
    for (const [key, column, isDefault] of [
      ['display.motion', 'to_jsonb(motion)', `motion = 'device'`],
      ['display.keyboard_shortcuts', 'to_jsonb(keyboard_shortcuts)', 'keyboard_shortcuts'],
      ['display.sidebar_collapsed', 'to_jsonb(sidebar_collapsed)', 'NOT sidebar_collapsed'],
    ]) {
      this.schema.raw(`
        INSERT INTO setting_values (key, level, user_id, staff_user_id, value, created_at, updated_at)
        SELECT '${key}', 'user', user_id, staff_user_id, ${column}, created_at, updated_at
        FROM user_settings WHERE NOT (${isDefault})
        ON CONFLICT DO NOTHING
      `)
    }
  }

  async down() {
    for (const sql of [
      ...dropRls('setting_values'),
      `DROP POLICY IF EXISTS setting_values_read ON setting_values`,
    ]) {
      this.schema.raw(sql)
    }
    this.schema.raw(`DROP TRIGGER IF EXISTS setting_values_bump ON setting_values`)
    this.schema.dropTable('setting_values')
    this.schema.dropTable('config_stamps')
    this.schema.raw(`DROP FUNCTION IF EXISTS setting_values_bump()`)
    this.schema.raw(`DROP FUNCTION IF EXISTS config_bump_stamp(text)`)
    this.schema.raw(
      `DROP FUNCTION IF EXISTS setting_scope_key(text, bigint, bigint, bigint, bigint)`
    )
    this.schema.raw(`DROP SEQUENCE IF EXISTS config_stamp_seq`)
  }
}
