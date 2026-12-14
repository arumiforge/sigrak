import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * Setting packages between staging and production (RS-73 part f, D-567,
 * D-575; docs/drafts/configuration-model.md §12, §17).
 *
 * - `setting_packages`: one row per export (on staging) and per import
 *   (on production). `items` holds the values that travel, with scopes
 *   as stable codes (Kemendagri region code, NPSN); it never holds a
 *   secret, a person-level value or an entry with an env name (D-575).
 *   `checksum` is the hex SHA-256 of the canonical items. `summary`
 *   holds the counts and the skipped list (key, scope code, reason).
 *   An import points at the one usulan it became (`change_request_id`).
 * - `setting_change_requests.package_id` (since 1765100000001) gets its
 *   foreign key to this table.
 * - The activity log gains the subject `package`.
 *
 * Staff only: the app role gets no grant at all (it never sees a
 * package), the staff role reads and inserts and may set only
 * `change_request_id` afterwards; nobody deletes a package. The
 * read-only staff role reads every row (the default grant plus the read
 * policy), as on the other configuration tables.
 */
const SUBJECT = 'package'
const SEQUENCE = 'setting_packages_id_seq'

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
    this.schema.createTable('setting_packages', (table) => {
      table.bigIncrements('id')
      table.string('direction', 10).notNullable()
      table.integer('format_version').notNullable()
      table.string('source_env', 20).notNullable()
      table.string('checksum', 64).notNullable()
      table.jsonb('items').notNullable()
      table.jsonb('summary').notNullable().defaultTo('{}')
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
      table
        .bigInteger('created_by_staff_id')
        .notNullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('RESTRICT')
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
    })
    this.schema.raw(`
      ALTER TABLE setting_packages
        ADD CONSTRAINT setting_packages_direction CHECK (direction IN ('export', 'import')),
        ADD CONSTRAINT setting_packages_format_version CHECK (format_version >= 1),
        ADD CONSTRAINT setting_packages_checksum CHECK (checksum ~ '^[0-9a-f]{64}$')
    `)
    this.schema.raw(
      `CREATE INDEX setting_packages_direction_created ON setting_packages (direction, created_at DESC)`
    )

    // Requests that name a package before this table existed point nowhere.
    this.schema.raw(
      `UPDATE setting_change_requests SET package_id = NULL WHERE package_id IS NOT NULL`
    )
    this.schema.raw(`
      ALTER TABLE setting_change_requests
        ADD CONSTRAINT setting_change_requests_package_fk FOREIGN KEY (package_id)
        REFERENCES setting_packages (id) ON DELETE SET NULL
    `)

    // The staff role reaches tables through its membership of the app
    // role; with the app role's grants revoked it gets its own.
    for (const sql of [
      `ALTER TABLE setting_packages ENABLE ROW LEVEL SECURITY`,
      ...staffPolicy('setting_packages'),
      `REVOKE ALL ON setting_packages FROM ${APP_ROLE}`,
      `REVOKE ALL ON SEQUENCE ${SEQUENCE} FROM ${APP_ROLE}`,
      `GRANT SELECT, INSERT ON setting_packages TO ${STAFF_ROLE}`,
      `GRANT UPDATE (change_request_id) ON setting_packages TO ${STAFF_ROLE}`,
      `GRANT USAGE, SELECT ON SEQUENCE ${SEQUENCE} TO ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(rebuildSubjectCheck(true))
  }

  async down() {
    this.schema.raw(`DELETE FROM staff_activity_logs WHERE subject_type = '${SUBJECT}'`)
    this.schema.raw(rebuildSubjectCheck(false))
    this.schema.raw(
      `ALTER TABLE setting_change_requests DROP CONSTRAINT IF EXISTS setting_change_requests_package_fk`
    )
    this.schema.raw(
      `UPDATE setting_change_requests SET package_id = NULL WHERE package_id IS NOT NULL`
    )
    for (const sql of dropRls('setting_packages')) this.schema.raw(sql)
    this.schema.dropTable('setting_packages')
  }
}
