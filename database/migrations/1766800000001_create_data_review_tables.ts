import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * Data review by Tim Validasi (RS-62 part a, D-700…D-703;
 * docs/drafts/data-validation-flow.md §3, §5, §10).
 *
 * - `data_review_units`: one row per portion, the unit one decision
 *   covers. A curriculum portion is one version, subject and phase; every
 *   other portion is one file under `docs/data`. `key` follows from those
 *   columns (`curriculum:<version>:<subject>:<phase>`, `file:<path>`) and
 *   a CHECK keeps the two equal. `round` counts the review rounds;
 *   `owner_approved_at` and `validator_approved_at` hold for the current
 *   round only. `usable` is generated: approved by Pemilik or Tim
 *   Validasi, not stopped and still in the files (§5.3), so no code path
 *   can store another answer.
 * - `data_reviews`: every verdict, by a person in the console or, for
 *   Pemilik, from the sign-off in the file (`source = 'file'`, no person).
 * - `data_review_remarks`: the remarks of a verdict, one per part.
 *
 * `level` and `phase` point to the level tables and `used_by_levels` is
 * checked against them, like every level column (D-618). Staff ids carry
 * no foreign key on purpose, as in 1764570000001: these are global
 * tables, and a `TRUNCATE staff_users CASCADE` must not empty them.
 * Version and subject codes carry none either: the files hold versions
 * that are not imported yet (§4.2).
 *
 * RLS: on. The staff role reads and writes portions and only reads and
 *   adds verdicts and remarks (append-only: no UPDATE, no DELETE); it
 *   gets its own grants, since the app role holds none. The read-only
 *   staff role reads all three (default grant plus the read policy). The
 *   app role (school requests) has no grant and no policy. The sync
 *   command writes on the owner connection.
 */
const KINDS = [
  'curriculum',
  'calendar',
  'catalog',
  'taxonomy',
  'regulation_registry',
  'regulation',
  'profile',
  'subjects',
]
const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

/** Table → what the staff role may do; nobody deletes. */
const STAFF_GRANTS = {
  data_review_units: 'SELECT, INSERT, UPDATE',
  data_reviews: 'SELECT, INSERT',
  data_review_remarks: 'SELECT, INSERT',
}

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('data_review_units', (table) => {
      table.bigIncrements('id')
      table.string('key', 200).notNullable().unique()
      table.string('kind', 24).notNullable()
      table.string('source_path', 200).nullable()
      table.string('version_code', 60).nullable()
      table.string('subject_code', 20).nullable()
      table.text('phase').nullable().references('code').inTable('curriculum_phases')
      table.text('level').nullable().references('code').inTable('school_levels')
      table.specificType('used_by_levels', 'text[]').notNullable().defaultTo('{}')
      table.specificType('version_codes', 'text[]').notNullable().defaultTo('{}')
      table.string('title', 200).notNullable()
      table.specificType('fingerprint', 'char(64)').notNullable()
      table.timestamp('content_changed_at', { useTz: true }).notNullable()
      table.integer('round').notNullable().defaultTo(1)
      table.specificType('prepared_by_ids', 'bigint[]').notNullable().defaultTo('{}')
      table.timestamp('owner_approved_at', { useTz: true }).nullable()
      table.timestamp('validator_approved_at', { useTz: true }).nullable()
      table.bigInteger('claimed_by_id').nullable()
      table.timestamp('claimed_at', { useTz: true }).nullable()
      table.boolean('rejection_open').notNullable().defaultTo(false)
      table.timestamp('stopped_at', { useTz: true }).nullable()
      table.bigInteger('stopped_by_id').nullable()
      table.text('stop_reason').nullable()
      table.string('stopped_package', 120).nullable()
      table.timestamp('missing_since', { useTz: true }).nullable()
      table.specificType(
        'usable',
        `boolean GENERATED ALWAYS AS (
          (owner_approved_at IS NOT NULL OR validator_approved_at IS NOT NULL)
          AND stopped_at IS NULL AND missing_since IS NULL
        ) STORED`
      )
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.index(['kind'])
      table.index(['version_code', 'subject_code', 'phase'])
      table.index(['claimed_by_id'])
    })
    this.schema.raw(
      `CREATE INDEX data_review_units_version_codes_index ON data_review_units USING gin (version_codes)`
    )
    this.schema.raw(`
      ALTER TABLE data_review_units
        ALTER COLUMN usable SET NOT NULL,
        ADD CONSTRAINT data_review_units_kind_check CHECK (kind IN (${list(KINDS)})),
        ADD CONSTRAINT data_review_units_subject_check CHECK (
          CASE WHEN kind = 'curriculum'
            THEN num_nulls(version_code, subject_code, phase, level) = 0 AND source_path IS NULL
            ELSE num_nonnulls(version_code, subject_code, phase, level) = 0
              AND source_path IS NOT NULL AND cardinality(version_codes) = 0
          END
        ),
        ADD CONSTRAINT data_review_units_key_check CHECK (
          key = CASE WHEN kind = 'curriculum'
            THEN 'curriculum:' || version_code || ':' || subject_code || ':' || phase
            ELSE 'file:' || source_path
          END
        ),
        ADD CONSTRAINT data_review_units_fingerprint_check CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
        ADD CONSTRAINT data_review_units_round_check CHECK (round >= 1),
        ADD CONSTRAINT data_review_units_claim_check CHECK (
          num_nonnulls(claimed_by_id, claimed_at) IN (0, 2)
        ),
        ADD CONSTRAINT data_review_units_stop_check CHECK (
          num_nonnulls(stopped_at, stopped_by_id, stop_reason) IN (0, 3)
          AND (stopped_package IS NULL OR stopped_at IS NOT NULL)
        ),
        ADD CONSTRAINT data_review_units_stop_reason_check CHECK (
          char_length(stop_reason) BETWEEN 1 AND 2000
        )
    `)
    this.schema.raw(`
      CREATE TRIGGER data_review_units_used_by_levels_known
        BEFORE INSERT OR UPDATE OF used_by_levels ON data_review_units
        FOR EACH ROW EXECUTE FUNCTION school_levels_known('used_by_levels')
    `)

    this.schema.createTable('data_reviews', (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('unit_id')
        .notNullable()
        .references('id')
        .inTable('data_review_units')
        .onDelete('RESTRICT')
      table.integer('round').notNullable()
      table.specificType('fingerprint', 'char(64)').notNullable()
      table.string('party', 12).notNullable()
      table.string('verdict', 20).notNullable()
      table.string('source', 8).notNullable()
      table.bigInteger('staff_user_id').nullable()
      table.date('decided_on').notNullable()
      table.jsonb('checklist').nullable()
      table.text('note').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()

      table.index(['unit_id', 'round'])
      table.index(['staff_user_id'])
    })
    // `IS TRUE` where a missing JSON key would give null, which a CHECK lets through.
    this.schema.raw(`
      ALTER TABLE data_reviews
        ADD CONSTRAINT data_reviews_round_check CHECK (round >= 1),
        ADD CONSTRAINT data_reviews_fingerprint_check CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
        ADD CONSTRAINT data_reviews_party_check CHECK (party IN ('owner', 'validator')),
        ADD CONSTRAINT data_reviews_verdict_check CHECK (
          verdict IN ('approved', 'changes_requested', 'rejected')
          AND (party <> 'owner' OR verdict = 'approved')
        ),
        ADD CONSTRAINT data_reviews_source_check CHECK (
          source IN ('console', 'file') AND (source <> 'file' OR party = 'owner')
        ),
        ADD CONSTRAINT data_reviews_person_check CHECK (
          (source = 'file') = (staff_user_id IS NULL)
        ),
        ADD CONSTRAINT data_reviews_checklist_check CHECK (
          checklist IS NULL
          OR (jsonb_typeof(checklist -> 'items') = 'object' AND checklist -> 'version' IS NOT NULL) IS TRUE
        ),
        ADD CONSTRAINT data_reviews_checklist_required_check CHECK (
          party <> 'validator' OR verdict <> 'approved' OR checklist IS NOT NULL
        ),
        ADD CONSTRAINT data_reviews_note_check CHECK (char_length(note) <= 2000)
    `)

    this.schema.createTable('data_review_remarks', (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('review_id')
        .notNullable()
        .references('id')
        .inTable('data_reviews')
        .onDelete('RESTRICT')
      table.integer('position').notNullable()
      table.string('part_key', 200).notNullable()
      table.string('part_label', 200).notNullable()
      table.text('reason').notNullable()
      table.text('proposed_text').nullable()

      table.unique(['review_id', 'position'])
    })
    this.schema.raw(`
      ALTER TABLE data_review_remarks
        ADD CONSTRAINT data_review_remarks_position_check CHECK (position >= 1),
        ADD CONSTRAINT data_review_remarks_part_key_check CHECK (part_key <> ''),
        ADD CONSTRAINT data_review_remarks_reason_check CHECK (
          char_length(reason) BETWEEN 1 AND 2000
        ),
        ADD CONSTRAINT data_review_remarks_proposed_text_check CHECK (
          char_length(proposed_text) <= 5000
        )
    `)

    for (const [table, rights] of Object.entries(STAFF_GRANTS)) {
      for (const sql of [
        `ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`,
        ...staffPolicy(table),
        `REVOKE ALL ON ${table} FROM ${APP_ROLE}`,
        `REVOKE ALL ON SEQUENCE ${table}_id_seq FROM ${APP_ROLE}`,
        `GRANT ${rights} ON ${table} TO ${STAFF_ROLE}`,
        `GRANT USAGE, SELECT ON SEQUENCE ${table}_id_seq TO ${STAFF_ROLE}`,
      ]) {
        this.schema.raw(sql)
      }
    }
  }

  async down() {
    for (const table of Object.keys(STAFF_GRANTS).reverse()) {
      for (const sql of dropRls(table)) this.schema.raw(sql)
      this.schema.dropTable(table)
    }
  }
}
