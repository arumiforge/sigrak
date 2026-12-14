import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * Feature switch targets (RS-74 part a, D-559, D-576;
 * docs/drafts/configuration-model.md §6, §16, §17).
 *
 * - `feature_targets`: one row per feature and target. `feature_key` is
 *   the registry key of the feature entry. `target_kind` names the
 *   target: `global` (on/off for all of SIGRAK; an off is the emergency
 *   switch-off), `plan` (plan code), `level` (school level code),
 *   `region` (region id), `school` (school id) or `rollout` (a percent
 *   of the schools, §6.2). `target_ref` holds the plan code, level code,
 *   region id or school id as text, and is null for `global` and
 *   `rollout`. `state` is `on` or `off`, null only for `rollout`;
 *   `percent` (0–100) is set only for `rollout`. A CHECK per kind keeps
 *   exactly the columns of the kind; one row per feature, kind and ref
 *   (nulls not distinct, so one `global` and one `rollout` row each).
 * - `region_id` and `school_id` are generated from `target_ref` for the
 *   `region` and `school` kinds, so a target follows its region or
 *   school (foreign key, removed with it) and RLS can filter on the
 *   school without parsing text. Nobody writes them.
 * - A statement trigger bumps the `features` stamp of `config_stamps`
 *   (§16) from `config_stamp_seq` in the transaction of every change.
 *
 * RLS: the app role reads every row except the `school` rows of other
 *   schools (a school needs the global, plan, level, region and rollout
 *   rows to evaluate its switches) and writes nothing: it holds SELECT
 *   only. Switches are written by staff through the change flow
 *   (`staffTransaction`); the staff role gets its own write grants since
 *   it reaches tables through its membership of the app role. The
 *   read-only staff role reads every row (default grant plus the read
 *   policy), as on the other configuration tables.
 *
 * Also: the activity log gains the subject `feature` (§5), reserved for
 * now: no code writes it yet, since a switch change is logged with its
 * request under `setting_change` (`setting_change.applied`, the target
 * in its changes); it stays for a later per-switch entry. And the
 * stored Global value of `features.early_access` in `setting_values`
 * becomes its Global target (D-576); the setting row stays for one
 * release (§5). `setting_change_items.subject_kind` accepts `feature`
 * since 1765100000001; `config_versions.subject_kind` has no CHECK.
 */
const SUBJECT = 'feature'
const SEQUENCE = 'feature_targets_id_seq'
const KINDS = ['global', 'plan', 'level', 'region', 'school', 'rollout']
const ID_PATTERN = `'^[1-9][0-9]{0,17}$'`
const CODE_PATTERN = `'^[a-z][a-z0-9_]{0,29}$'`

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

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('feature_targets', (table) => {
      table.bigIncrements('id')
      table.string('feature_key', 120).notNullable()
      table.string('target_kind', 10).notNullable()
      table.string('target_ref', 30).nullable()
      table.string('state', 3).nullable()
      table.smallint('percent').nullable()
      table.boolean('locked').notNullable().defaultTo(false)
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
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })

    this.schema.raw(`
      ALTER TABLE feature_targets
        ADD COLUMN region_id bigint GENERATED ALWAYS AS (
          CASE WHEN target_kind = 'region' AND target_ref ~ ${ID_PATTERN}
            THEN target_ref::bigint END
        ) STORED REFERENCES regions (id) ON DELETE CASCADE,
        ADD COLUMN school_id bigint GENERATED ALWAYS AS (
          CASE WHEN target_kind = 'school' AND target_ref ~ ${ID_PATTERN}
            THEN target_ref::bigint END
        ) STORED REFERENCES schools (id) ON DELETE CASCADE
    `)
    this.schema.raw(`
      ALTER TABLE feature_targets
        ADD CONSTRAINT feature_targets_key CHECK (feature_key ~ '^[a-z][a-z0-9_]*(\\.[a-z0-9_]+)+$'),
        ADD CONSTRAINT feature_targets_kind CHECK (
          target_kind IN (${KINDS.map((kind) => `'${kind}'`).join(', ')})
        ),
        ADD CONSTRAINT feature_targets_state CHECK (state IN ('on', 'off')),
        ADD CONSTRAINT feature_targets_percent CHECK (percent BETWEEN 0 AND 100),
        ADD CONSTRAINT feature_targets_version CHECK (version >= 1),
        ADD CONSTRAINT feature_targets_shape CHECK (
          CASE target_kind
            WHEN 'global' THEN target_ref IS NULL AND state IS NOT NULL AND percent IS NULL
            WHEN 'rollout' THEN target_ref IS NULL AND state IS NULL AND percent IS NOT NULL
            WHEN 'plan' THEN target_ref IS NOT NULL AND target_ref ~ ${CODE_PATTERN} AND state IS NOT NULL AND percent IS NULL
            WHEN 'level' THEN target_ref IS NOT NULL AND target_ref ~ ${CODE_PATTERN} AND state IS NOT NULL AND percent IS NULL
            WHEN 'region' THEN region_id IS NOT NULL AND state IS NOT NULL AND percent IS NULL
            WHEN 'school' THEN school_id IS NOT NULL AND state IS NOT NULL AND percent IS NULL
            ELSE false
          END
        ),
        ADD CONSTRAINT feature_targets_unique_target UNIQUE NULLS NOT DISTINCT
          (feature_key, target_kind, target_ref)
    `)
    this.schema.raw(
      `CREATE INDEX feature_targets_school_index ON feature_targets (school_id) WHERE school_id IS NOT NULL`
    )
    this.schema.raw(
      `CREATE INDEX feature_targets_region_index ON feature_targets (region_id) WHERE region_id IS NOT NULL`
    )

    // One stamp for all switches (§16): readers compare it before they reuse a cached answer.
    this.schema.raw(`
      CREATE FUNCTION feature_targets_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      BEGIN
        PERFORM public.config_bump_stamp('features');
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION feature_targets_bump() FROM PUBLIC`)
    this.schema.raw(`
      CREATE TRIGGER feature_targets_bump AFTER INSERT OR UPDATE OR DELETE ON feature_targets
        FOR EACH STATEMENT EXECUTE FUNCTION feature_targets_bump()
    `)

    for (const sql of [
      `ALTER TABLE feature_targets ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY feature_targets_school ON feature_targets FOR SELECT TO ${APP_ROLE}
         USING (target_kind <> 'school' OR school_id = app_school_id())`,
      ...staffPolicy('feature_targets'),
      `REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON feature_targets FROM ${APP_ROLE}`,
      `REVOKE ALL ON SEQUENCE ${SEQUENCE} FROM ${APP_ROLE}`,
      `GRANT SELECT, INSERT, UPDATE, DELETE ON feature_targets TO ${STAFF_ROLE}`,
      `GRANT USAGE, SELECT ON SEQUENCE ${SEQUENCE} TO ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(rebuildSubjectCheck(true))

    // The stored Global value of early access becomes its Global target (D-576).
    this.schema.raw(`
      INSERT INTO feature_targets (feature_key, target_kind, state, locked, version,
        change_request_id, updated_by_staff_id, created_at, updated_at)
      SELECT key, 'global', CASE WHEN value = 'true'::jsonb THEN 'on' ELSE 'off' END,
        locked, 1, change_request_id, updated_by_staff_id, created_at, updated_at
        FROM setting_values
       WHERE key = 'features.early_access' AND level = 'global'
         AND jsonb_typeof(value) = 'boolean'
      ON CONFLICT DO NOTHING
    `)
  }

  async down() {
    this.schema.raw(`DELETE FROM staff_activity_logs WHERE subject_type = '${SUBJECT}'`)
    this.schema.raw(rebuildSubjectCheck(false))
    for (const sql of dropRls('feature_targets')) this.schema.raw(sql)
    this.schema.raw(`DROP TRIGGER IF EXISTS feature_targets_bump ON feature_targets`)
    this.schema.dropTable('feature_targets')
    this.schema.raw(`DROP FUNCTION IF EXISTS feature_targets_bump()`)
    this.schema.raw(`DELETE FROM config_stamps WHERE scope_key = 'features'`)
  }
}
