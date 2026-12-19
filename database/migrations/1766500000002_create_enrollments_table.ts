import { BaseSchema } from '@adonisjs/lucid/schema'
import { STAFF_READ_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Columns the read-only staff role (support, D-469) may read: all but
 * `end_note`, free text a school may fill with health or family
 * details (D-685). Column grants are a snapshot: a later column it may
 * read needs its own `GRANT SELECT (<column>) ON enrollments TO
 * sigrak_staff_readonly`.
 */
const ENROLLMENT_STAFF_READ_COLUMNS = [
  'id',
  'public_id',
  'school_id',
  'student_id',
  'class_id',
  'started_on',
  'ended_on',
  'end_reason',
  'cancelled_at',
  'cancelled_by',
  'movement_id',
  'created_at',
  'updated_at',
] as const

/**
 * Dated enrolments: which class a pupil is in, from which day to which
 * day (attendance design §3; D-614, D-615, D-685). Replaces the old
 * `status` design of the data model.
 *
 * - Pupil and class of the same school: composite foreign keys on
 *   `(student_id, school_id)` and `(class_id, school_id)`. A class with
 *   enrolments cannot be deleted (RESTRICT); a deleted pupil takes its
 *   enrolments along (CASCADE).
 * - `ended_on` is always a real date: the last day of the class's
 *   school year when written, moved earlier when the pupil leaves or
 *   changes class. `started_on <= ended_on`.
 * - Both dates of an uncancelled enrolment lie inside the class's
 *   school year: an AFTER trigger checks every insert and every change
 *   of school, class, dates or cancellation (so un-cancelling is
 *   checked too), and the reverse triggers on `academic_years` (dates)
 *   and `classes` (year) refuse a change that would leave an
 *   uncancelled enrolment outside its year. All raise `check_violation`
 *   with the constraint name `enrollments_school_year_check` and a
 *   message without dates or ids.
 * - No overlap per pupil while uncancelled: an exclusion constraint on
 *   the date range (btree_gist), so a pupil is in at most one class on
 *   any date, even with two requests at the same time.
 * - `cancelled_at`/`cancelled_by`: "Salah input", the enrolment counts
 *   as never existing (D-304, D-614).
 * - `movement_id`: the D-304 draft (kenaikan or mutasi) whose
 *   *Tetapkan* wrote it; its foreign key comes with the draft table in
 *   RS-91 part c.
 *
 * School-owned, so RLS applies (D-398). The read-only staff role reads
 * only `ENROLLMENT_STAFF_READ_COLUMNS` (column grants, as on
 * `students`); the app and full staff roles read every column.
 */
export default class extends BaseSchema {
  protected tableName = 'enrollments'

  async up() {
    this.schema.raw('CREATE EXTENSION IF NOT EXISTS btree_gist')

    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.bigInteger('student_id').notNullable()
      table.bigInteger('class_id').notNullable()
      table.date('started_on').notNullable()
      table.date('ended_on').notNullable()
      table.string('end_reason', 20).nullable()
      table.string('end_note', 500).nullable()
      table.timestamp('cancelled_at', { useTz: true }).nullable()
      table
        .bigInteger('cancelled_by')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .index()
      table.bigInteger('movement_id').nullable().index()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table
        .foreign(['student_id', 'school_id'], 'enrollments_student_school_foreign')
        .references(['id', 'school_id'])
        .inTable('students')
        .onDelete('CASCADE')
      table
        .foreign(['class_id', 'school_id'], 'enrollments_class_school_foreign')
        .references(['id', 'school_id'])
        .inTable('classes')
        .onDelete('RESTRICT')
      table.index(['student_id', 'started_on'])
      table.index(['class_id', 'started_on', 'ended_on'])
      table.check('started_on <= ended_on', [], 'enrollments_dates_check')
      table.check(
        `end_reason IS NULL OR end_reason IN ('moved_class', 'promoted', 'retained', 'graduated', 'transferred_out', 'left', 'deceased', 'other')`,
        [],
        'enrollments_end_reason_check'
      )
      table.check(
        `end_note IS NULL OR (end_note = btrim(end_note) AND end_note <> '')`,
        [],
        'enrollments_end_note_check'
      )
      table.check(
        'cancelled_by IS NULL OR cancelled_at IS NOT NULL',
        [],
        'enrollments_cancelled_check'
      )
    })

    this.schema.raw(`
      ALTER TABLE enrollments ADD CONSTRAINT enrollments_no_overlap
      EXCLUDE USING gist (student_id WITH =, daterange(started_on, ended_on, '[]') WITH &&)
      WHERE (cancelled_at IS NULL)
    `)

    // Dates inside the class's school year, for every uncancelled
    // enrolment. SECURITY DEFINER so the check reads the year whatever
    // the caller's row-level security; an AFTER trigger, so it runs only
    // once the row has passed the RLS WITH CHECK and the composite
    // foreign keys (RI triggers sort before it), and never reads another
    // school's class or year. FOR SHARE on the class and year rows waits
    // for, and then sees, a concurrent change of the year's dates or the
    // class's year, so neither can slip past (the reverse triggers check
    // the other order). The message names no dates: the app maps the
    // error by its constraint name.
    this.schema.raw(`
      CREATE FUNCTION enrollments_inside_school_year() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      DECLARE
        year_start date;
        year_end date;
      BEGIN
        IF NEW.cancelled_at IS NOT NULL THEN
          RETURN NULL;
        END IF;
        SELECT y.starts_on, y.ends_on INTO year_start, year_end
          FROM classes c JOIN academic_years y ON y.id = c.academic_year_id
         WHERE c.id = NEW.class_id AND c.school_id = NEW.school_id
           FOR SHARE OF c, y;
        IF FOUND AND (NEW.started_on < year_start OR NEW.ended_on > year_end) THEN
          RAISE EXCEPTION 'enrollment dates lie outside the class''s school year'
            USING ERRCODE = 'check_violation', CONSTRAINT = 'enrollments_school_year_check';
        END IF;
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER enrollments_school_year_check
        AFTER INSERT OR UPDATE OF school_id, class_id, started_on, ended_on, cancelled_at
        ON enrollments
        FOR EACH ROW EXECUTE FUNCTION enrollments_inside_school_year()
    `)

    // The reverse side: a year's dates or a class's year change only
    // while every uncancelled enrolment stays inside.
    this.schema.raw(`
      CREATE FUNCTION academic_years_keep_enrollments_inside() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM enrollments e JOIN classes c ON c.id = e.class_id
           WHERE c.academic_year_id = NEW.id AND e.cancelled_at IS NULL
             AND (e.started_on < NEW.starts_on OR e.ended_on > NEW.ends_on)
        ) THEN
          RAISE EXCEPTION 'the change would leave enrolments outside their school year'
            USING ERRCODE = 'check_violation', CONSTRAINT = 'enrollments_school_year_check';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER academic_years_enrollments_check
        AFTER UPDATE OF starts_on, ends_on ON academic_years
        FOR EACH ROW
        WHEN (OLD.starts_on IS DISTINCT FROM NEW.starts_on OR OLD.ends_on IS DISTINCT FROM NEW.ends_on)
        EXECUTE FUNCTION academic_years_keep_enrollments_inside()
    `)
    this.schema.raw(`
      CREATE FUNCTION classes_keep_enrollments_inside() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM enrollments e JOIN academic_years y ON y.id = NEW.academic_year_id
           WHERE e.class_id = NEW.id AND e.cancelled_at IS NULL
             AND (e.started_on < y.starts_on OR e.ended_on > y.ends_on)
        ) THEN
          RAISE EXCEPTION 'the change would leave enrolments outside their school year'
            USING ERRCODE = 'check_violation', CONSTRAINT = 'enrollments_school_year_check';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER classes_enrollments_check
        AFTER UPDATE OF academic_year_id ON classes
        FOR EACH ROW
        WHEN (OLD.academic_year_id IS DISTINCT FROM NEW.academic_year_id)
        EXECUTE FUNCTION classes_keep_enrollments_inside()
    `)

    for (const sql of schoolRls(this.tableName)) {
      this.schema.raw(sql)
    }

    this.schema.raw(`REVOKE SELECT ON enrollments FROM ${STAFF_READ_ROLE}`)
    this.schema.raw(
      `GRANT SELECT (${ENROLLMENT_STAFF_READ_COLUMNS.join(', ')}) ON enrollments TO ${STAFF_READ_ROLE}`
    )
  }

  async down() {
    this.schema.raw('DROP TRIGGER IF EXISTS classes_enrollments_check ON classes')
    this.schema.raw('DROP FUNCTION IF EXISTS classes_keep_enrollments_inside()')
    this.schema.raw('DROP TRIGGER IF EXISTS academic_years_enrollments_check ON academic_years')
    this.schema.raw('DROP FUNCTION IF EXISTS academic_years_keep_enrollments_inside()')
    for (const sql of dropRls(this.tableName)) {
      this.schema.raw(sql)
    }
    this.schema.dropTable(this.tableName)
    this.schema.raw('DROP FUNCTION IF EXISTS enrollments_inside_school_year()')
  }
}
