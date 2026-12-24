import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * A school's changes to the school power matrix (RS-92 part b2, D-690;
 * docs/drafts/school-role-powers.md §3.2, §3.3, §3.4).
 *
 * - `school_role_powers`: one row per changed cell of a school, with
 *   the `scope` the cell now holds, the row's `version` for conflicts,
 *   and the request and the person that last changed it. No seed: a
 *   cell without a row follows the default in
 *   `app/school_roles/powers.ts`, and "Kembalikan ke bawaan" deletes
 *   the row. Which scopes a power accepts is checked in code.
 * - Second wall for §3.2: `role` holds only the five editable columns
 *   (never `principal` or `operator`), and `school_role_powers_locked_check`
 *   refuses the locked groups `accounts.` (giving roles, managing
 *   accounts, editing the matrix) and `counselling.` (D-522).
 * - Statement triggers bump the stamp `powers:school:<id>` of
 *   `config_stamps` for every school an insert, update or delete
 *   touches, in the same transaction. A TRUNCATE bumps every such stamp
 *   that exists (a school with rows always has one).
 *
 * RLS: the school policy and the staff policies. The app role reads and
 *   writes its own school's rows (the principal's apply runs in
 *   `tenantTransaction`), with two limits: it cannot name a staff member
 *   as the author, and an UPDATE cannot move a row to another cell. The
 *   staff role writes through its membership of the app role, and the
 *   read-only staff role reads (default grant).
 *
 * The change tables: `setting_change_items.subject_kind` accepts
 * `school_role_power` (`config_versions` has no list). On both tables
 * such a row exists only at school level, with a key `<role>:<power>`
 * that is an editable cell. The app-role policies let a school read and
 * write them for itself only. Forward-only (D-085).
 */
const ROLES = ['teacher', 'wali_kelas', 'guru_piket', 'wakil_kepala', 'guru_bk']
const SCOPES = [
  'none',
  'numbers',
  'today',
  'own_class',
  'handled_pupils',
  'all',
  'all_any_date',
  'yes',
]
const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

const POWER = '[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*'
const LOCKED = '(accounts|counselling)\\.'

const KINDS_BEFORE = ['setting', 'feature', 'text', 'template', 'role_power', 'staff_scope']
const KINDS_AFTER = [...KINDS_BEFORE, 'school_role_power']
const CHANGE_TABLES = ['setting_change_items', 'config_versions']
const CELL = `subject_kind <> 'school_role_power' OR (
  level = 'school' AND subject_key ~ '^(${ROLES.join('|')}):${POWER}$'
  AND subject_key !~ '^[a-z_]+:${LOCKED}')`

const OWN_SCHOOL = `level = 'school' AND school_id = app_school_id()`
/** As 1766200000001. */
const SCHOOL_TEMPLATE = `(subject_kind = 'template'
         AND subject_key IN ('school_letterhead', 'school_signers')
         AND ${OWN_SCHOOL})`
const SUBJECTS_BEFORE = `(subject_kind IN ('setting', 'text') OR ${SCHOOL_TEMPLATE})`
const SUBJECTS_AFTER = `(subject_kind IN ('setting', 'text') OR ${SCHOOL_TEMPLATE}
       OR (subject_kind = 'school_role_power' AND ${OWN_SCHOOL}))`
const OWN_REQUEST = `EXISTS (SELECT 1 FROM setting_change_requests r
      WHERE r.id = change_request_id AND r.school_id = app_school_id())`

const changePolicies = (subjects: string) => [
  `ALTER POLICY config_versions_school ON config_versions
     USING (${subjects} AND ${OWN_SCHOOL})
     WITH CHECK (${subjects} AND ${OWN_SCHOOL})`,
  `ALTER POLICY setting_change_items_school ON setting_change_items
     USING (${subjects} AND ${OWN_REQUEST})
     WITH CHECK (${subjects} AND ${OWN_REQUEST} AND ${OWN_SCHOOL})`,
]

const itemKinds = (kinds: string[]) => `
  ALTER TABLE setting_change_items
    DROP CONSTRAINT setting_change_items_kind,
    ADD CONSTRAINT setting_change_items_kind CHECK (subject_kind IN (${list(kinds)}))
`

/** The stamp keys of the rows in `rows` (a transition table), in a fixed order. */
const scopesOf = (rows: string) => `
  SELECT DISTINCT 'powers:school:' || school_id AS scope FROM ${rows} ORDER BY 1`

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('school_role_powers', (table) => {
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('role', 20).notNullable()
      table.string('power', 80).notNullable()
      table.string('scope', 20).notNullable()
      table.integer('version').notNullable().defaultTo(1)
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
      table
        .bigInteger('updated_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table
        .bigInteger('updated_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.primary(['school_id', 'role', 'power'])
    })
    this.schema.raw(`
      ALTER TABLE school_role_powers
        ADD CONSTRAINT school_role_powers_role_check CHECK (role IN (${list(ROLES)})),
        ADD CONSTRAINT school_role_powers_power_check CHECK (power ~ '^${POWER}$'),
        ADD CONSTRAINT school_role_powers_locked_check CHECK (power !~ '^${LOCKED}'),
        ADD CONSTRAINT school_role_powers_scope_check CHECK (scope IN (${list(SCOPES)})),
        ADD CONSTRAINT school_role_powers_version_check CHECK (version >= 1),
        ADD CONSTRAINT school_role_powers_one_author_check CHECK (
          num_nonnulls(updated_by_user_id, updated_by_staff_id) <= 1
        )
    `)

    this.schema.raw(`
      CREATE FUNCTION school_role_powers_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      DECLARE
        scope text;
      BEGIN
        IF TG_OP = 'TRUNCATE' THEN
          UPDATE public.config_stamps
             SET stamp = nextval('public.config_stamp_seq'), updated_at = now()
           WHERE starts_with(scope_key, 'powers:school:');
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
    this.schema.raw(`REVOKE ALL ON FUNCTION school_role_powers_bump() FROM PUBLIC`)
    for (const sql of [
      `CREATE TRIGGER school_role_powers_bump_insert AFTER INSERT ON school_role_powers
         REFERENCING NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION school_role_powers_bump()`,
      `CREATE TRIGGER school_role_powers_bump_update AFTER UPDATE ON school_role_powers
         REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
         FOR EACH STATEMENT EXECUTE FUNCTION school_role_powers_bump()`,
      `CREATE TRIGGER school_role_powers_bump_delete AFTER DELETE ON school_role_powers
         REFERENCING OLD TABLE AS old_rows
         FOR EACH STATEMENT EXECUTE FUNCTION school_role_powers_bump()`,
      `CREATE TRIGGER school_role_powers_bump_truncate AFTER TRUNCATE ON school_role_powers
         FOR EACH STATEMENT EXECUTE FUNCTION school_role_powers_bump()`,
    ]) {
      this.schema.raw(sql)
    }

    for (const sql of [
      `ALTER TABLE school_role_powers ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY school_role_powers_school ON school_role_powers FOR ALL TO ${APP_ROLE}
         USING (school_id = app_school_id())
         WITH CHECK (school_id = app_school_id() AND updated_by_staff_id IS NULL)`,
      ...staffPolicy('school_role_powers'),
      `REVOKE UPDATE, TRUNCATE ON school_role_powers FROM ${APP_ROLE}`,
      `GRANT UPDATE (scope, version, change_request_id, updated_by_user_id, updated_by_staff_id,
         updated_at) ON school_role_powers TO ${APP_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(itemKinds(KINDS_AFTER))
    for (const table of CHANGE_TABLES) {
      this.schema.raw(
        `ALTER TABLE ${table} ADD CONSTRAINT ${table}_school_role_power_check CHECK (${CELL})`
      )
    }
    for (const sql of changePolicies(SUBJECTS_AFTER)) this.schema.raw(sql)
  }

  async down() {
    for (const sql of changePolicies(SUBJECTS_BEFORE)) this.schema.raw(sql)
    for (const table of CHANGE_TABLES) {
      this.schema.raw(`DELETE FROM ${table} WHERE subject_kind = 'school_role_power'`)
      this.schema.raw(`ALTER TABLE ${table} DROP CONSTRAINT ${table}_school_role_power_check`)
    }
    this.schema.raw(itemKinds(KINDS_BEFORE))
    for (const sql of dropRls('school_role_powers')) this.schema.raw(sql)
    this.schema.dropTable('school_role_powers')
    this.schema.raw(`DROP FUNCTION IF EXISTS school_role_powers_bump()`)
    this.schema.raw(`DELETE FROM config_stamps WHERE starts_with(scope_key, 'powers:school:')`)
  }
}
