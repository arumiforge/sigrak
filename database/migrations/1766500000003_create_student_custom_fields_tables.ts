import { BaseSchema } from '@adonisjs/lucid/schema'
import { STAFF_READ_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Columns of `student_custom_values` the read-only staff role (support,
 * D-469) may read: all but `value`, free text a school may fill with
 * health or family details (D-684). Column grants are a snapshot: a
 * later column it may read needs its own `GRANT SELECT (<column>) ON
 * student_custom_values TO sigrak_staff_readonly`.
 */
const CUSTOM_VALUE_STAFF_READ_COLUMNS = [
  'id',
  'school_id',
  'student_id',
  'field_id',
  'created_at',
  'updated_at',
] as const

/**
 * Custom pupil columns a school adds itself (attendance design §3;
 * D-614, D-684).
 *
 * `student_custom_fields`:
 * - `kind` ∈ {`text`,`number`,`date`,`choice`}; `choices` is a JSON
 *   array for `choice` and NULL for every other kind.
 * - `label` unique per school among fields still in use (ignoring
 *   case), so the import template's headings read back to one field.
 * - `archived_at`: a field taken out of use keeps its values.
 * - The number of fields is capped by the setting
 *   `students.custom_columns.max`, checked in the service, not here.
 *   The sensitive-word check on the label is the service's too.
 *
 * `student_custom_values`: one text value per pupil and field; an empty
 * value is no row. Pupil and field of the same school: composite
 * foreign keys.
 *
 * Both school-owned, so RLS applies (D-398). The read-only staff role
 * reads every field column but only `CUSTOM_VALUE_STAFF_READ_COLUMNS`
 * of the values (column grants, as on `students`).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.createTable('student_custom_fields', (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('label', 60).notNullable()
      table.string('kind', 10).notNullable()
      table.jsonb('choices').nullable()
      table.smallint('position').notNullable()
      table.timestamp('archived_at', { useTz: true }).nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.unique(['id', 'school_id'])
      table.index(['school_id', 'position'])
      table.check(`label = btrim(label) AND label <> ''`, [], 'student_custom_fields_label_check')
      table.check(
        `kind IN ('text', 'number', 'date', 'choice')`,
        [],
        'student_custom_fields_kind_check'
      )
      table.check(
        `(kind = 'choice' AND choices IS NOT NULL AND jsonb_typeof(choices) = 'array') OR (kind <> 'choice' AND choices IS NULL)`,
        [],
        'student_custom_fields_choices_check'
      )
      table.check('position >= 0', [], 'student_custom_fields_position_check')
    })

    this.schema.raw(
      `CREATE UNIQUE INDEX student_custom_fields_school_label_unique
         ON student_custom_fields (school_id, lower(label)) WHERE archived_at IS NULL`
    )

    this.schema.createTable('student_custom_values', (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.bigInteger('student_id').notNullable()
      table.bigInteger('field_id').notNullable()
      table.string('value', 500).notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table
        .foreign(['student_id', 'school_id'], 'student_custom_values_student_school_foreign')
        .references(['id', 'school_id'])
        .inTable('students')
        .onDelete('CASCADE')
      table
        .foreign(['field_id', 'school_id'], 'student_custom_values_field_school_foreign')
        .references(['id', 'school_id'])
        .inTable('student_custom_fields')
        .onDelete('CASCADE')
      table.unique(['student_id', 'field_id'])
      table.index(['field_id'])
      table.check(`value <> ''`, [], 'student_custom_values_value_check')
    })

    for (const sql of [
      ...schoolRls('student_custom_fields'),
      ...schoolRls('student_custom_values'),
      `REVOKE SELECT ON student_custom_values FROM ${STAFF_READ_ROLE}`,
      `GRANT SELECT (${CUSTOM_VALUE_STAFF_READ_COLUMNS.join(', ')}) ON student_custom_values TO ${STAFF_READ_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }
  }

  async down() {
    for (const sql of [...dropRls('student_custom_values'), ...dropRls('student_custom_fields')]) {
      this.schema.raw(sql)
    }
    this.schema.dropTable('student_custom_values')
    this.schema.dropTable('student_custom_fields')
  }
}
