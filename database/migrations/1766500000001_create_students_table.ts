import { BaseSchema } from '@adonisjs/lucid/schema'
import { STAFF_READ_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Columns the read-only staff role (support, D-469) may read. Religion
 * (D-036), the parent's number (D-608), the address and the birth date
 * stay out of its reach. Column grants are a snapshot: a later column
 * it may read needs its own `GRANT SELECT (<column>) ON students TO
 * sigrak_staff_readonly`.
 */
const STUDENT_STAFF_READ_COLUMNS = [
  'id',
  'public_id',
  'school_id',
  'name',
  'nisn',
  'nis',
  'gender',
  'parent_name',
  'created_at',
  'updated_at',
] as const

/**
 * Pupils of a school (data model: School year, classes, students;
 * attendance design §3; D-613, D-614, D-684).
 *
 * - **A record, never an account.** No status column: whether a pupil
 *   is on the roll on a date comes from `enrollments`.
 * - `nisn`: 10 digits as text, may be empty; unique per school among
 *   the filled-in values (partial unique index), never a key. `nis` is
 *   the school's own number, free text.
 * - `gender` ∈ {`l`,`p`}; `religion` is sensitive (D-036) and nullable
 *   (not recorded yet).
 * - `parent_whatsapp` stored as `+628…` (web baseline §5 phone rule,
 *   `app/accounts/phone.ts`); masked in lists (D-608), never in
 *   application logs, only masked in the change log (D-684).
 * - `address`: free text; never shown outside the school (D-684). A
 *   desa region code may come later with Dapodik (P4-01).
 * - `(id, school_id)` is unique so enrolments, custom values, photos
 *   and logs can point at a pupil of their own school only (composite
 *   foreign keys).
 *
 * School-owned, so RLS applies (D-398). The read-only staff role reads
 * only `STUDENT_STAFF_READ_COLUMNS` (column grants, as on
 * `setting_values`); the app and full staff roles read every column.
 */
export default class extends BaseSchema {
  protected tableName = 'students'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('name', 150).notNullable()
      table.string('nisn', 10).nullable()
      table.string('nis', 30).nullable()
      table.string('gender', 1).notNullable()
      table.date('birth_date').nullable()
      table.string('religion', 10).nullable()
      table.string('parent_name', 150).nullable()
      table.string('parent_whatsapp', 15).nullable()
      table.string('address', 500).nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.unique(['id', 'school_id'])
      table.index(['school_id', 'name'])
      table.check(`name = btrim(name) AND char_length(name) >= 2`, [], 'students_name_check')
      table.check(`nisn IS NULL OR nisn ~ '^[0-9]{10}$'`, [], 'students_nisn_check')
      table.check(`nis IS NULL OR (nis = btrim(nis) AND nis <> '')`, [], 'students_nis_check')
      table.check(`gender IN ('l', 'p')`, [], 'students_gender_check')
      table.check(
        `religion IS NULL OR religion IN ('islam', 'kristen', 'katolik', 'hindu', 'buddha', 'khonghucu')`,
        [],
        'students_religion_check'
      )
      table.check(
        `parent_name IS NULL OR (parent_name = btrim(parent_name) AND parent_name <> '')`,
        [],
        'students_parent_name_check'
      )
      table.check(
        `parent_whatsapp IS NULL OR parent_whatsapp ~ '^\\+628[0-9]{8,11}$'`,
        [],
        'students_parent_whatsapp_check'
      )
      table.check(
        `address IS NULL OR (address = btrim(address) AND address <> '')`,
        [],
        'students_address_check'
      )
    })

    this.schema.raw(
      `CREATE UNIQUE INDEX students_school_nisn_unique ON students (school_id, nisn) WHERE nisn IS NOT NULL`
    )

    for (const sql of schoolRls(this.tableName)) {
      this.schema.raw(sql)
    }

    this.schema.raw(`REVOKE SELECT ON students FROM ${STAFF_READ_ROLE}`)
    this.schema.raw(
      `GRANT SELECT (${STUDENT_STAFF_READ_COLUMNS.join(', ')}) ON students TO ${STAFF_READ_ROLE}`
    )
  }

  async down() {
    for (const sql of dropRls(this.tableName)) {
      this.schema.raw(sql)
    }
    this.schema.dropTable(this.tableName)
  }
}
