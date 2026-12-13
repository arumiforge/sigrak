import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * The change flow of settings (RS-73 part b, D-560, D-561;
 * docs/drafts/configuration-model.md §7, §9, §11, §17).
 *
 * - `setting_change_requests`: one usulan perubahan. `status` follows
 *   §7.2. `school_id` is set only for a request made in the school app
 *   (origin `school`); a staff request has none, so a school never sees
 *   Tim SIGRAK's pending requests, only their result in its log.
 *   Exactly one proposer column is set.
 * - `setting_change_items`: one value per item, with the scope columns
 *   of `setting_values`, the version it was proposed against
 *   (`base_version`, 0 when no row existed) and the old and new value.
 *   `clears` removes the value so the level above applies again.
 *   `is_open` is true while the request waits; a partial unique index
 *   on it keeps one open usulan per setting and target (§7.4).
 *   `new_value_encrypted` holds a new secret until apply or rejection
 *   (part c); `new_value` then carries a marker only.
 * - `config_versions`: append-only history of every applied item (§9):
 *   no UPDATE or DELETE grant for the app role, and the staff role gets
 *   none either, so history is rewritten by nobody but a migration.
 *   Secrets are never stored here.
 *
 * RLS: the school app reads and writes its own school's requests and
 * their items, and its own school's versions (the school log, §11.2,
 * part d). Staff go through `staffTransaction()`.
 *
 * Also: the activity log gains the subject `setting_change`; the upper
 * bound of `users.trial_days` goes (only type checks stay, D-557); and
 * the school trial lengths of `schools.trial_days` become the school
 * level of `trial.default_days` (the column stays, unread, until the
 * old columns are dropped one release later, §5).
 */
const SUBJECT = 'setting_change'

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

const STATUSES = [
  'pending_principal',
  'pending_owner',
  'approved',
  'scheduled',
  'applied',
  'rejected',
  'withdrawn',
  'stale',
  'superseded',
  'failed',
]

const ORIGINS = ['console', 'school', 'restore', 'package', 'layer']

/** The scope columns of `setting_values`, on items and versions. */
const SCOPE_CHECK = (table: string) => `
  ALTER TABLE ${table}
    ADD CONSTRAINT ${table}_level CHECK (
      level IN ('global', 'province', 'regency', 'district', 'school', 'user')
    ),
    ADD CONSTRAINT ${table}_scope CHECK (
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
    )
`

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('setting_change_requests', (table) => {
      table.bigIncrements('id')
      table.string('status', 20).notNullable()
      table.string('origin', 10).notNullable()
      table
        .bigInteger('proposed_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table
        .bigInteger('proposed_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table
        .bigInteger('school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
        .index()
      table.text('reason').nullable()
      table.boolean('urgent').notNullable().defaultTo(false)
      table.jsonb('summary').notNullable().defaultTo('{}')
      table.timestamp('starts_at', { useTz: true }).nullable()
      table
        .bigInteger('principal_decided_by')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.timestamp('principal_decided_at', { useTz: true }).nullable()
      table
        .bigInteger('owner_decided_by')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('owner_decided_at', { useTz: true }).nullable()
      table.timestamp('owner_totp_at', { useTz: true }).nullable()
      table.text('decision_note').nullable()
      table.timestamp('applied_at', { useTz: true }).nullable()
      table.bigInteger('package_id').nullable()
      table.bigInteger('restore_of_version_id').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['status', 'created_at'])
    })
    this.schema.raw(`
      ALTER TABLE setting_change_requests
        ADD CONSTRAINT setting_change_requests_status CHECK (status IN (${STATUSES.map((s) => `'${s}'`).join(', ')})),
        ADD CONSTRAINT setting_change_requests_origin CHECK (origin IN (${ORIGINS.map((s) => `'${s}'`).join(', ')})),
        ADD CONSTRAINT setting_change_requests_school_origin CHECK ((origin = 'school') = (school_id IS NOT NULL))
    `)

    this.schema.createTable('setting_change_items', (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('change_request_id')
        .notNullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('CASCADE')
        .index()
      table.string('subject_kind', 20).notNullable().defaultTo('setting')
      table.string('subject_key', 120).notNullable()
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
      table.bigInteger('user_id').nullable().references('id').inTable('users').onDelete('CASCADE')
      table
        .bigInteger('staff_user_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('CASCADE')
      table.integer('base_version').notNullable()
      table.jsonb('old_value').nullable()
      table.jsonb('new_value').nullable()
      table.text('new_value_encrypted').nullable()
      table.boolean('clears').notNullable().defaultTo(false)
      table.boolean('locked').notNullable().defaultTo(false)
      table.boolean('is_open').notNullable().defaultTo(true)
    })
    this.schema.raw(SCOPE_CHECK('setting_change_items'))
    this.schema.raw(`
      ALTER TABLE setting_change_items
        ADD CONSTRAINT setting_change_items_kind CHECK (
          subject_kind IN ('setting', 'feature', 'text', 'template', 'role_power', 'staff_scope')
        )
    `)
    this.schema.raw(`
      CREATE UNIQUE INDEX setting_change_items_one_open ON setting_change_items
        (subject_kind, subject_key, level, region_id, school_id, user_id, staff_user_id)
        NULLS NOT DISTINCT WHERE is_open
    `)

    this.schema.createTable('config_versions', (table) => {
      table.bigIncrements('id')
      table.string('subject_kind', 20).notNullable().defaultTo('setting')
      table.string('subject_key', 120).notNullable()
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
      table.bigInteger('user_id').nullable().references('id').inTable('users').onDelete('CASCADE')
      table
        .bigInteger('staff_user_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('CASCADE')
      table.integer('version').notNullable()
      table.jsonb('value').nullable()
      table.boolean('cleared').notNullable().defaultTo(false)
      table.boolean('locked').notNullable().defaultTo(false)
      table
        .bigInteger('actor_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table
        .bigInteger('actor_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table
        .bigInteger('approved_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table
        .bigInteger('approved_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.index(['subject_kind', 'subject_key', 'created_at'])
      table.index(['school_id', 'created_at'])
    })
    this.schema.raw(SCOPE_CHECK('config_versions'))

    // The value row points at the request that last changed it.
    this.schema.raw(`
      ALTER TABLE setting_values
        ADD CONSTRAINT setting_values_change_request_fk FOREIGN KEY (change_request_id)
        REFERENCES setting_change_requests (id) ON DELETE SET NULL
    `)

    const ownRequest = `EXISTS (SELECT 1 FROM setting_change_requests r
      WHERE r.id = change_request_id AND r.school_id = app_school_id())`
    for (const sql of [
      `ALTER TABLE setting_change_requests ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY setting_change_requests_school ON setting_change_requests FOR ALL TO ${APP_ROLE}
         USING (school_id = app_school_id()) WITH CHECK (school_id = app_school_id())`,
      ...staffPolicy('setting_change_requests'),
      `ALTER TABLE setting_change_items ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY setting_change_items_school ON setting_change_items FOR ALL TO ${APP_ROLE}
         USING (${ownRequest})
         WITH CHECK (${ownRequest} AND level = 'school' AND school_id = app_school_id())`,
      ...staffPolicy('setting_change_items'),
      `ALTER TABLE config_versions ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY config_versions_school ON config_versions FOR ALL TO ${APP_ROLE}
         USING (level = 'school' AND school_id = app_school_id())
         WITH CHECK (level = 'school' AND school_id = app_school_id())`,
      ...staffPolicy('config_versions'),
      `REVOKE UPDATE, DELETE, TRUNCATE ON config_versions FROM ${APP_ROLE}`,
      `REVOKE UPDATE, DELETE, TRUNCATE ON config_versions FROM ${STAFF_ROLE}`,
      // A member reads the school values of their own active schools before a school is
      // chosen (the trial length of every school a teacher belongs to, trial.ts); only
      // that key, never an encrypted value.
      `CREATE POLICY setting_values_member_read ON setting_values FOR SELECT TO ${APP_ROLE}
         USING (level = 'school' AND key = 'trial.default_days' AND value_encrypted IS NULL
           AND EXISTS (SELECT 1 FROM school_memberships m
           WHERE m.school_id = setting_values.school_id AND m.user_id = app_user_id()
             AND m.status = 'active'))`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(rebuildSubjectCheck(true))

    this.schema.raw(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_trial_days_check`)
    this.schema.raw(
      `ALTER TABLE users ADD CONSTRAINT users_trial_days_check CHECK (trial_days >= 1)`
    )
    this.schema.raw(`
      INSERT INTO setting_values (key, level, school_id, value, created_at, updated_at)
      SELECT 'trial.default_days', 'school', id, to_jsonb(trial_days), now(), now()
        FROM schools WHERE trial_days IS NOT NULL
      ON CONFLICT DO NOTHING
    `)
  }

  async down() {
    this.schema.raw(
      `DELETE FROM setting_values WHERE key = 'trial.default_days' AND level = 'school'`
    )
    this.schema.raw(`DROP POLICY IF EXISTS setting_values_member_read ON setting_values`)
    this.schema.raw(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_trial_days_check`)
    this.schema.raw(
      `ALTER TABLE users ADD CONSTRAINT users_trial_days_check CHECK (trial_days BETWEEN 1 AND 3650)`
    )
    this.schema.raw(`DELETE FROM staff_activity_logs WHERE subject_type = '${SUBJECT}'`)
    this.schema.raw(rebuildSubjectCheck(false))
    this.schema.raw(
      `ALTER TABLE setting_values DROP CONSTRAINT IF EXISTS setting_values_change_request_fk`
    )
    this.schema.raw(`UPDATE setting_values SET change_request_id = NULL`)
    for (const table of ['config_versions', 'setting_change_items', 'setting_change_requests']) {
      for (const sql of dropRls(table)) this.schema.raw(sql)
    }
    this.schema.dropTable('config_versions')
    this.schema.dropTable('setting_change_items')
    this.schema.dropTable('setting_change_requests')
  }
}
