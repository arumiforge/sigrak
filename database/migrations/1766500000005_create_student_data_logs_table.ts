import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_READ_ROLE, STAFF_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Columns the read-only staff role (support, D-469) may read: all but
 * `changes`, whose before and after values hold religion, the birth
 * date and the address of edited pupils (D-685). Column grants are a
 * snapshot: a later column it may read needs its own `GRANT SELECT
 * (<column>) ON student_data_logs TO sigrak_staff_readonly`.
 */
const LOG_STAFF_READ_COLUMNS = [
  'id',
  'school_id',
  'student_id',
  'actor_user_id',
  'group_id',
  'action',
  'subject_type',
  'subject_id',
  'created_at',
] as const

/**
 * Change log of pupil data (attendance design §9; D-685): pupil data
 * and enrolment changes, custom column changes, photo upload and
 * deletion, written in the same transaction as the change.
 *
 * - Append-only: the app role (and staff, through it) has no UPDATE,
 *   DELETE or TRUNCATE. Foreign key actions (a deleted pupil or user)
 *   still apply, because they run as the table owner.
 * - `student_id`: NULL for entries about no single pupil (a custom
 *   column); a pupil of the same school (composite foreign key), whose
 *   log goes with the record when the record is deleted.
 * - `group_id`: shared by the entries of one bulk action (an import).
 * - `subject_type`/`subject_id`: the row the entry is about (`student`,
 *   `enrollment`, `custom_field`, `custom_value`, `photo`).
 * - `changes`: before and after values. Parent numbers are masked
 *   there (D-608); a CHECK refuses any full `+62…` number as a last
 *   wall behind the service.
 *
 * School-owned, so RLS applies (D-398). The read-only staff role reads
 * only `LOG_STAFF_READ_COLUMNS` (column grants, as on `students`).
 */
export default class extends BaseSchema {
  protected tableName = 'student_data_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.bigInteger('student_id').nullable()
      table
        .bigInteger('actor_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .index()
      table.uuid('group_id').nullable()
      table.string('action', 50).notNullable()
      table.string('subject_type', 30).notNullable()
      table.bigInteger('subject_id').nullable()
      table.jsonb('changes').notNullable().defaultTo('{}')
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())

      table
        .foreign(['student_id', 'school_id'], 'student_data_logs_student_school_foreign')
        .references(['id', 'school_id'])
        .inTable('students')
        .onDelete('CASCADE')
      table.index(['school_id', 'created_at'])
      table.index(['student_id', 'created_at'])
      table.check(`action ~ '^[a-z][a-z_.]*$'`, [], 'student_data_logs_action_check')
      table.check(
        `subject_type IN ('student', 'enrollment', 'custom_field', 'custom_value', 'photo')`,
        [],
        'student_data_logs_subject_type_check'
      )
      table.check(`jsonb_typeof(changes) = 'object'`, [], 'student_data_logs_changes_object_check')
      table.check(`changes::text !~ '\\+62[0-9]{8,}'`, [], 'student_data_logs_changes_masked_check')
    })

    this.schema.raw(
      `CREATE INDEX student_data_logs_group_id_index ON student_data_logs (group_id) WHERE group_id IS NOT NULL`
    )

    for (const sql of [
      ...schoolRls(this.tableName),
      `REVOKE UPDATE, DELETE, TRUNCATE ON student_data_logs FROM ${APP_ROLE}`,
      `REVOKE UPDATE, DELETE, TRUNCATE ON student_data_logs FROM ${STAFF_ROLE}`,
      `REVOKE SELECT ON student_data_logs FROM ${STAFF_READ_ROLE}`,
      `GRANT SELECT (${LOG_STAFF_READ_COLUMNS.join(', ')}) ON student_data_logs TO ${STAFF_READ_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }
  }

  async down() {
    for (const sql of dropRls(this.tableName)) {
      this.schema.raw(sql)
    }
    this.schema.dropTable(this.tableName)
  }
}
