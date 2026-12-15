import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * Editable templates (RS-76 part a, D-564, D-585;
 * docs/drafts/configuration-model.md §15, §16, §17).
 *
 * - `template_versions`: every save of a template is an immutable row.
 *   `template_kind` is `message` (emails and WhatsApp texts),
 *   `document` (Typst parts, letterhead, signatures; part b) or
 *   `ai_content` (D-013 prompt instructions; part c). `template_key`
 *   names the template in the code registry, `part` an editable part of
 *   a document template (null for a whole message). The scope is
 *   Nasional (`school_id` and `region_id` null), a Wilayah (`region_id`)
 *   or a school (`school_id`), never both; per kind: a message is
 *   Nasional or Wilayah with no part (D-585), a document Nasional or a
 *   school, an AI content template Nasional only (§15). `version` counts
 *   the versions per template, part and scope from 1; `body` is the JSON
 *   object the renderer reads (its shape per kind is the registry's);
 *   `default_hash` is the sha256 (hex) of the code default at save, so a
 *   default that changed is noticed. `change_request_id` and
 *   `created_by_*` name the request and the person that saved it.
 * - At most one `active` row per template, part and scope (partial
 *   unique index, nulls not distinct). A reset ("Kembalikan ke bawaan")
 *   sets the active row to `retired`; a restore saves a new version. A
 *   trigger keeps the rows immutable: an UPDATE may only retire an
 *   active row (and touch `updated_at`), or clear a foreign key that the
 *   database sets to null. No role but the owner deletes rows (a school
 *   or region that goes takes its rows with it).
 * - Statement triggers bump the `templates` stamp of `config_stamps`
 *   (§16) for Nasional and Wilayah rows and `templates:school:<id>` for
 *   school rows, from `config_stamp_seq`, in the transaction of every
 *   insert, update and delete; a TRUNCATE bumps `templates`.
 *
 * RLS, as on `text_overrides`: the app role (school requests) reads the
 *   Nasional and Wilayah `message` and `document` rows and its own
 *   school's `document` rows, never an `ai_content` row (prompt
 *   instructions stay with staff, D-013); it writes only its own
 *   school's `document` rows (the principal's apply of a letterhead in
 *   part b, `tenantTransaction`). Nasional and Wilayah rows are written
 *   by staff through the change flow (`staffTransaction`); the staff
 *   role writes through its membership of the app role (default
 *   grants) and reads every column through its own SELECT grant. The
 *   read-only staff role reads every row and column. DELETE and
 *   TRUNCATE are revoked from the app and staff roles.
 *
 * Column grants: the app role reads every column but
 *   `created_by_staff_id` and `change_request_id` (who on the SIGRAK
 *   team saved a version, and the request behind it, are staff
 *   records). Its SELECT is granted per column by name in
 *   `APP_COLUMNS`, so a later column stays hidden from the app role
 *   until a migration grants it. A query under the app role names its
 *   columns; `select *` is refused.
 *
 * The change tables: `setting_change_items.subject_kind` accepts
 * `template` since 1765100000001 and `config_versions.subject_kind` has
 * no CHECK. The item's `default_hash` (1765900000002, `text` only) now
 * also accepts `template` items. Template items and versions stay
 * staff-only (the school policies on both list `setting` and `text`).
 * `staff_activity_logs.subject_type` gains `template`.
 */
const KINDS = ['message', 'document', 'ai_content']
const STATUSES = ['active', 'retired']
/** The kinds a school reads; `ai_content` stays staff-only. */
const SCHOOL_KINDS = ['message', 'document']
/** The columns the app role may read: all but `created_by_staff_id` and `change_request_id`. */
const APP_COLUMNS = [
  'id',
  'template_kind',
  'template_key',
  'part',
  'school_id',
  'region_id',
  'version',
  'body',
  'status',
  'default_hash',
  'created_by_user_id',
  'created_at',
  'updated_at',
]
const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

const ITEM_HASH_BEFORE = `default_hash IS NULL OR (subject_kind = 'text' AND default_hash ~ '^[0-9a-f]{64}$')`
const ITEM_HASH_AFTER = `default_hash IS NULL OR (subject_kind IN ('text', 'template') AND default_hash ~ '^[0-9a-f]{64}$')`

/** Rebuilds the `staff_activity_logs` subject CHECK with or without `template`, as 1766000000001. */
const SUBJECT = 'template'
const rebuildSubjectCheck = (include: boolean) => `
DO $$
DECLARE
  definition text;
  subjects text;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO definition
    FROM pg_constraint WHERE conname = 'staff_activity_logs_subject_type_check';
  IF definition IS NULL THEN
    RETURN;
  END IF;
  SELECT string_agg(quote_literal(value), ', ' ORDER BY value) INTO subjects
    FROM (
      SELECT DISTINCT match[1] AS value
        FROM regexp_matches(definition, '''([a-z_]+)''', 'g') AS match
       WHERE match[1] <> '${SUBJECT}'
      ${include ? `UNION SELECT '${SUBJECT}'` : ''}
    ) AS listed;
  ALTER TABLE staff_activity_logs DROP CONSTRAINT staff_activity_logs_subject_type_check;
  EXECUTE format(
    'ALTER TABLE staff_activity_logs ADD CONSTRAINT staff_activity_logs_subject_type_check CHECK (subject_type IN (%s))',
    subjects
  );
END $$;
`

/** The stamp keys of the rows in `rows` (a transition table), in a fixed order. */
const scopesOf = (rows: string) => `
  SELECT DISTINCT CASE WHEN school_id IS NULL THEN 'templates'
      ELSE 'templates:school:' || school_id END AS scope
    FROM ${rows}
   ORDER BY 1`

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('template_versions', (table) => {
      table.bigIncrements('id')
      table.string('template_kind', 20).notNullable()
      table.string('template_key', 120).notNullable()
      table.string('part', 60).nullable()
      table
        .bigInteger('school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table
        .bigInteger('region_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('CASCADE')
      table.integer('version').notNullable()
      table.jsonb('body').notNullable()
      table.string('status', 10).notNullable().defaultTo('active')
      table.string('default_hash', 64).notNullable()
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
      table
        .bigInteger('created_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table
        .bigInteger('created_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })

    this.schema.raw(`
      ALTER TABLE template_versions
        ADD CONSTRAINT template_versions_kind CHECK (template_kind IN (${list(KINDS)})),
        ADD CONSTRAINT template_versions_key CHECK (template_key ~ '^[a-z][a-z0-9_]*(\\.[a-z0-9_]+)*$'),
        ADD CONSTRAINT template_versions_part CHECK (part IS NULL OR part ~ '^[a-z][a-z0-9_]*(\\.[a-z0-9_]+)*$'),
        ADD CONSTRAINT template_versions_scope CHECK (
          CASE template_kind
            WHEN 'message' THEN school_id IS NULL AND part IS NULL
            WHEN 'document' THEN region_id IS NULL
            ELSE school_id IS NULL AND region_id IS NULL
          END
        ),
        ADD CONSTRAINT template_versions_version CHECK (version >= 1),
        ADD CONSTRAINT template_versions_body CHECK (
          jsonb_typeof(body) = 'object' AND octet_length(body::text) <= 65536
        ),
        ADD CONSTRAINT template_versions_status CHECK (status IN (${list(STATUSES)})),
        ADD CONSTRAINT template_versions_default_hash CHECK (default_hash ~ '^[0-9a-f]{64}$'),
        ADD CONSTRAINT template_versions_creator CHECK (
          num_nonnulls(created_by_staff_id, created_by_user_id) <= 1
        ),
        ADD CONSTRAINT template_versions_unique_version UNIQUE NULLS NOT DISTINCT
          (template_kind, template_key, part, school_id, region_id, version)
    `)
    for (const sql of [
      `CREATE UNIQUE INDEX template_versions_one_active ON template_versions
         (template_kind, template_key, part, school_id, region_id)
         NULLS NOT DISTINCT WHERE status = 'active'`,
      `CREATE INDEX template_versions_school_index ON template_versions (school_id)
         WHERE school_id IS NOT NULL`,
      `CREATE INDEX template_versions_region_index ON template_versions (region_id)
         WHERE region_id IS NOT NULL`,
      `CREATE INDEX template_versions_change_request_index ON template_versions (change_request_id)
         WHERE change_request_id IS NOT NULL`,
    ]) {
      this.schema.raw(sql)
    }

    // Immutable versions: only active → retired, `updated_at`, and foreign keys the
    // database clears (ON DELETE SET NULL) may change.
    this.schema.raw(`
      CREATE FUNCTION template_versions_immutable() RETURNS trigger
      LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
      BEGIN
        IF (NEW.id, NEW.template_kind, NEW.template_key, NEW.part, NEW.school_id, NEW.region_id,
              NEW.version, NEW.body, NEW.default_hash, NEW.created_at)
            IS DISTINCT FROM
           (OLD.id, OLD.template_kind, OLD.template_key, OLD.part, OLD.school_id, OLD.region_id,
              OLD.version, OLD.body, OLD.default_hash, OLD.created_at)
          OR (NEW.status IS DISTINCT FROM OLD.status
              AND NOT (OLD.status = 'active' AND NEW.status = 'retired'))
          OR (NEW.change_request_id IS DISTINCT FROM OLD.change_request_id
              AND NEW.change_request_id IS NOT NULL)
          OR (NEW.created_by_staff_id IS DISTINCT FROM OLD.created_by_staff_id
              AND NEW.created_by_staff_id IS NOT NULL)
          OR (NEW.created_by_user_id IS DISTINCT FROM OLD.created_by_user_id
              AND NEW.created_by_user_id IS NOT NULL)
        THEN
          RAISE EXCEPTION 'template_versions rows are immutable; only an active row may be retired'
            USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION template_versions_immutable() FROM PUBLIC`)
    this.schema.raw(`
      CREATE TRIGGER template_versions_immutable BEFORE UPDATE ON template_versions
        FOR EACH ROW EXECUTE FUNCTION template_versions_immutable()
    `)

    // `templates` for Nasional and Wilayah rows, `templates:school:<id>` for school rows
    // (§16). Transition tables need one trigger per event.
    this.schema.raw(`
      CREATE FUNCTION template_versions_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      DECLARE
        scope text;
      BEGIN
        IF TG_OP = 'TRUNCATE' THEN
          PERFORM public.config_bump_stamp('templates');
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
    this.schema.raw(`REVOKE ALL ON FUNCTION template_versions_bump() FROM PUBLIC`)
    for (const sql of [
      `CREATE TRIGGER template_versions_bump_insert AFTER INSERT ON template_versions
         REFERENCING NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION template_versions_bump()`,
      `CREATE TRIGGER template_versions_bump_update AFTER UPDATE ON template_versions
         REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION template_versions_bump()`,
      `CREATE TRIGGER template_versions_bump_delete AFTER DELETE ON template_versions
         REFERENCING OLD TABLE AS old_rows
         FOR EACH STATEMENT EXECUTE FUNCTION template_versions_bump()`,
      `CREATE TRIGGER template_versions_bump_truncate AFTER TRUNCATE ON template_versions
         FOR EACH STATEMENT EXECUTE FUNCTION template_versions_bump()`,
    ]) {
      this.schema.raw(sql)
    }

    // FOR ALL with the write rule plus a SELECT-only policy for the Nasional and
    // Wilayah rows (permissive policies are OR-ed per command), as on text_overrides.
    // A school row is always a `document` (template_versions_scope); the policy says so too.
    const own = `school_id = app_school_id() AND template_kind = 'document'`
    for (const sql of [
      `ALTER TABLE template_versions ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY template_versions_school ON template_versions FOR ALL TO ${APP_ROLE}
         USING (${own})
         WITH CHECK (${own})`,
      `CREATE POLICY template_versions_read ON template_versions FOR SELECT TO ${APP_ROLE}
         USING (school_id IS NULL AND template_kind IN (${list(SCHOOL_KINDS)}))`,
      ...staffPolicy('template_versions'),
      `REVOKE DELETE, TRUNCATE ON template_versions FROM ${APP_ROLE}`,
      `REVOKE DELETE, TRUNCATE ON template_versions FROM ${STAFF_ROLE}`,
      // The staff role inherits the app role's grants; it keeps every column by its own grant.
      `REVOKE SELECT ON template_versions FROM ${APP_ROLE}`,
      `GRANT SELECT (${APP_COLUMNS.join(', ')}) ON template_versions TO ${APP_ROLE}`,
      `GRANT SELECT ON template_versions TO ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(`
      ALTER TABLE setting_change_items
        DROP CONSTRAINT setting_change_items_default_hash_check,
        ADD CONSTRAINT setting_change_items_default_hash_check CHECK (${ITEM_HASH_AFTER})
    `)
    this.schema.raw(rebuildSubjectCheck(true))
  }

  async down() {
    this.schema.raw(
      `UPDATE staff_activity_logs SET subject_type = 'setting' WHERE subject_type = '${SUBJECT}'`
    )
    this.schema.raw(rebuildSubjectCheck(false))
    this.schema.raw(`DELETE FROM config_versions WHERE subject_kind = 'template'`)
    this.schema.raw(`DELETE FROM setting_change_items WHERE subject_kind = 'template'`)
    this.schema.raw(`
      ALTER TABLE setting_change_items
        DROP CONSTRAINT setting_change_items_default_hash_check,
        ADD CONSTRAINT setting_change_items_default_hash_check CHECK (${ITEM_HASH_BEFORE})
    `)
    for (const sql of [
      ...dropRls('template_versions'),
      `DROP POLICY IF EXISTS template_versions_read ON template_versions`,
    ]) {
      this.schema.raw(sql)
    }
    this.schema.dropTable('template_versions')
    this.schema.raw(`DROP FUNCTION IF EXISTS template_versions_bump()`)
    this.schema.raw(`DROP FUNCTION IF EXISTS template_versions_immutable()`)
    this.schema.raw(`DELETE FROM config_stamps WHERE scope_key LIKE 'templates%'`)
  }
}
