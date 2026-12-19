import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * NIS unique within a school (RS-91 part b, D-686, D-687).
 *
 * The pupil import matches a row on NISN, then NIS, then name and
 * birth date (D-686), so an NIS must name one pupil of a school. The
 * index compares the trimmed, lower-cased NIS among the filled-in
 * values: `4a-001` and `4A-001` clash, pupils without NIS repeat
 * freely, and another school may use the same NIS. `students_nis_check`
 * already refuses outer spaces; `btrim` keeps the index right should
 * that check ever loosen. The app answers a clash with a field message,
 * never the database detail (D-687).
 *
 * No other change: RLS and the column grants on `students` stay as in
 * 1766500000001. Forward-only (D-085).
 */
export default class extends BaseSchema {
  protected tableName = 'students'

  async up() {
    this.schema.raw(
      `CREATE UNIQUE INDEX students_school_nis_unique ON students (school_id, lower(btrim(nis))) WHERE nis IS NOT NULL`
    )
  }

  async down() {
    this.schema.raw(`DROP INDEX IF EXISTS students_school_nis_unique`)
  }
}
