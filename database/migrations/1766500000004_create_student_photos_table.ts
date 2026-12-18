import { BaseSchema } from '@adonisjs/lucid/schema'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Pupil photos (attendance design §3; D-613, D-684): one row per pupil
 * with the storage key of the file on the private disk (purpose
 * `pupil_photo`, personal data). The table exists whatever the switch
 * says; `features.student_photos` gates upload and display. Never used
 * for face matching (D-520).
 *
 * - Pupil of the same school: composite foreign key; one photo per
 *   pupil (unique `student_id`). Deleting the row does not delete the
 *   file: the service queues that (deleted on leaving, D-613).
 * - `uploaded_by`: NULL once the uploader's account is gone.
 *
 * School-owned, so RLS applies (D-398).
 */
export default class extends BaseSchema {
  protected tableName = 'student_photos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.bigInteger('student_id').notNullable().unique()
      table.string('storage_key', 255).notNullable().unique()
      table.timestamp('uploaded_at', { useTz: true }).notNullable()
      table
        .bigInteger('uploaded_by')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .index()

      table
        .foreign(['student_id', 'school_id'], 'student_photos_student_school_foreign')
        .references(['id', 'school_id'])
        .inTable('students')
        .onDelete('CASCADE')
      table.check(`storage_key <> ''`, [], 'student_photos_storage_key_check')
    })

    for (const sql of schoolRls(this.tableName)) {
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
