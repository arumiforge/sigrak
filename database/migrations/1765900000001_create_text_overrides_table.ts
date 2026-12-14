import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * UI text and term overrides (RS-75 part a, D-581, D-568;
 * docs/drafts/configuration-model.md §14, §16, §17).
 *
 * - `text_overrides`: one override per lang key and scope, on top of
 *   `resources/lang/id`. `school_id` null is a Global override; set, it
 *   is that school's term (school term → Global override → lang file).
 *   `lang_key` is the dotted key of the lang file (`common.terms.
 *   homeroom_teacher.sd`), `value` the new text (never empty), and
 *   `default_hash` the sha256 (hex) of the lang-file text at save, so
 *   the texts service flags an override whose default changed since. A
 *   reset ("Kembalikan ke bawaan") deletes the row. `version` counts the
 *   saves for conflicts; `change_request_id` and `updated_by_*` name the
 *   request and person that last saved it. One row per key and scope
 *   (nulls not distinct, so one Global row per key).
 * - Statement triggers bump the `texts` stamp of `config_stamps` (§16)
 *   for Global rows and `texts:school:<id>` for school rows, from
 *   `config_stamp_seq`, in the transaction of every insert, update and
 *   delete (both the old and the new scope of a changed row); a
 *   TRUNCATE bumps `texts`, which every reader checks.
 *
 * RLS, as on `setting_values`: the app role (school requests) reads the
 *   Global rows and its own school's rows, and writes only its own
 *   school's rows, so the principal's apply in the school app
 *   (`tenantTransaction`) writes a school term the same way it writes a
 *   school setting. Its writes are limited to term keys
 *   (`common.terms.…`, D-581) as a second wall behind the registry.
 *   Global rows are written by staff through the change flow
 *   (`staffTransaction`); the staff role reaches the table through its
 *   membership of the app role (default grants). The read-only staff
 *   role reads every row (default grant plus the read policy). No
 *   TRUNCATE for the app role (it would skip RLS).
 *
 * The change tables: `setting_change_items.subject_kind` accepts `text`
 * since 1765100000001 and `config_versions.subject_kind` has no CHECK.
 * The app-role policies on both (1765700000002, settings only) now also
 * let a school read and write `text` items in its own requests and its
 * own school's `text` versions (the school log of its terms). Global and
 * Wilayah text history stays staff-only.
 */
const TERM_PREFIX = 'common.terms.'
const SUBJECTS_BEFORE = `subject_kind = 'setting'`
const SUBJECTS_AFTER = `subject_kind IN ('setting', 'text')`
const OWN_REQUEST = `EXISTS (SELECT 1 FROM setting_change_requests r
      WHERE r.id = change_request_id AND r.school_id = app_school_id())`

const changePolicies = (subjects: string) => [
  `ALTER POLICY config_versions_school ON config_versions
     USING (${subjects} AND level = 'school' AND school_id = app_school_id())
     WITH CHECK (${subjects} AND level = 'school' AND school_id = app_school_id())`,
  `ALTER POLICY setting_change_items_school ON setting_change_items
     USING (${subjects} AND ${OWN_REQUEST})
     WITH CHECK (${subjects} AND ${OWN_REQUEST}
       AND level = 'school' AND school_id = app_school_id())`,
]

/** The stamp keys of the rows in `rows` (a transition table), in a fixed order. */
const scopesOf = (rows: string) => `
  SELECT DISTINCT CASE WHEN school_id IS NULL THEN 'texts'
      ELSE 'texts:school:' || school_id END AS scope
    FROM ${rows}
   ORDER BY 1`

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('text_overrides', (table) => {
      table.bigIncrements('id')
      table.string('lang_key', 120).notNullable()
      table
        .bigInteger('school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.text('value').notNullable()
      table.string('default_hash', 64).notNullable()
      table.integer('version').notNullable().defaultTo(1)
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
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
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })

    this.schema.raw(`
      ALTER TABLE text_overrides
        ADD CONSTRAINT text_overrides_key CHECK (lang_key ~ '^[a-z][a-z0-9_]*(\\.[A-Za-z0-9_]+)+$'),
        ADD CONSTRAINT text_overrides_value CHECK (btrim(value) <> ''),
        ADD CONSTRAINT text_overrides_default_hash CHECK (default_hash ~ '^[0-9a-f]{64}$'),
        ADD CONSTRAINT text_overrides_version CHECK (version >= 1),
        ADD CONSTRAINT text_overrides_unique_scope UNIQUE NULLS NOT DISTINCT (lang_key, school_id)
    `)
    this.schema.raw(
      `CREATE INDEX text_overrides_school_index ON text_overrides (school_id) WHERE school_id IS NOT NULL`
    )

    // `texts` for Global rows, `texts:school:<id>` for school rows (§16). Transition
    // tables need one trigger per event; each branch reads only the tables its event has.
    this.schema.raw(`
      CREATE FUNCTION text_overrides_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      DECLARE
        scope text;
      BEGIN
        IF TG_OP = 'TRUNCATE' THEN
          PERFORM public.config_bump_stamp('texts');
        ELSIF TG_OP = 'INSERT' THEN
          FOR scope IN ${scopesOf('new_rows')} LOOP
            PERFORM public.config_bump_stamp(scope);
          END LOOP;
        ELSIF TG_OP = 'DELETE' THEN
          FOR scope IN ${scopesOf('old_rows')} LOOP
            PERFORM public.config_bump_stamp(scope);
          END LOOP;
        ELSE
          FOR scope IN ${scopesOf('(SELECT school_id FROM old_rows UNION ALL SELECT school_id FROM new_rows) AS changed')} LOOP
            PERFORM public.config_bump_stamp(scope);
          END LOOP;
        END IF;
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION text_overrides_bump() FROM PUBLIC`)
    for (const sql of [
      `CREATE TRIGGER text_overrides_bump_insert AFTER INSERT ON text_overrides
         REFERENCING NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION text_overrides_bump()`,
      `CREATE TRIGGER text_overrides_bump_update AFTER UPDATE ON text_overrides
         REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION text_overrides_bump()`,
      `CREATE TRIGGER text_overrides_bump_delete AFTER DELETE ON text_overrides
         REFERENCING OLD TABLE AS old_rows
         FOR EACH STATEMENT EXECUTE FUNCTION text_overrides_bump()`,
      `CREATE TRIGGER text_overrides_bump_truncate AFTER TRUNCATE ON text_overrides
         FOR EACH STATEMENT EXECUTE FUNCTION text_overrides_bump()`,
    ]) {
      this.schema.raw(sql)
    }

    // FOR ALL with the write rule plus a SELECT-only policy for the Global rows
    // (permissive policies are OR-ed per command), as on setting_values.
    const own = `school_id = app_school_id()`
    for (const sql of [
      `ALTER TABLE text_overrides ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY text_overrides_school ON text_overrides FOR ALL TO ${APP_ROLE}
         USING (${own})
         WITH CHECK (${own} AND starts_with(lang_key, '${TERM_PREFIX}'))`,
      `CREATE POLICY text_overrides_read ON text_overrides FOR SELECT TO ${APP_ROLE}
         USING (school_id IS NULL)`,
      ...staffPolicy('text_overrides'),
      `REVOKE TRUNCATE ON text_overrides FROM ${APP_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    for (const sql of changePolicies(SUBJECTS_AFTER)) this.schema.raw(sql)
  }

  async down() {
    this.schema.raw(`DELETE FROM config_versions WHERE subject_kind = 'text'`)
    this.schema.raw(`DELETE FROM setting_change_items WHERE subject_kind = 'text'`)
    for (const sql of changePolicies(SUBJECTS_BEFORE)) this.schema.raw(sql)
    for (const sql of [
      ...dropRls('text_overrides'),
      `DROP POLICY IF EXISTS text_overrides_read ON text_overrides`,
    ]) {
      this.schema.raw(sql)
    }
    this.schema.dropTable('text_overrides')
    this.schema.raw(`DROP FUNCTION IF EXISTS text_overrides_bump()`)
    this.schema.raw(`DELETE FROM config_stamps WHERE scope_key LIKE 'texts%'`)
  }
}
