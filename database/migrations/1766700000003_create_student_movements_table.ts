import { BaseSchema } from '@adonisjs/lucid/schema'
import { STAFF_READ_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/**
 * Columns the read-only staff role (support, D-469) may read: all but
 * `note` and `return_note`, free text a school may fill with health or
 * family details (D-697). Column grants are a snapshot: a later column
 * it may read needs its own `GRANT SELECT (<column>) ON
 * student_movements TO sigrak_staff_readonly`.
 */
const MOVEMENT_STAFF_READ_COLUMNS = [
  'id',
  'public_id',
  'school_id',
  'student_id',
  'kind',
  'status',
  'class_id',
  'effective_on',
  'reason',
  'revision',
  'created_by',
  'submitted_by',
  'submitted_at',
  'returned_by',
  'returned_at',
  'applied_by',
  'applied_at',
  'created_at',
  'updated_at',
] as const

/** Free text: trimmed, not empty, at most 500 characters. */
const textCheck = (column: string) =>
  `${column} IS NULL OR (${column} = btrim(${column}) AND ${column} <> '' AND char_length(${column}) <= 500)`

/**
 * Drafts about one pupil (D-304, D-695, D-697): entering, leaving,
 * moving class, "Salah input" and the proposal to delete. Nothing
 * changes before the principal's *Tetapkan*; P5-08 adds its kinds here.
 *
 * - `kind` decides which of `class_id`, `effective_on` and `reason` are
 *   filled, in every status: `enter` and `move` need a class and the
 *   first day in it, `leave` the last day on the roll and a reason,
 *   `delete` a reason, `wrong_input` none of them. The checks are
 *   written to answer true or false for a NULL, since a CHECK that
 *   evaluates to NULL passes.
 * - `status` with its times: `submitted` has `submitted_at`; `returned`
 *   also `returned_at` and the principal's `return_note`; `applied` has
 *   `submitted_at` and `applied_at`, and only `applied` has the latter.
 *   The accounts (`*_by`) are never required, because a deleted user
 *   sets them NULL; one is filled only together with its time.
 * - Two people (D-695): the account that submitted a draft is not the
 *   one that applied it, whatever its role at the time.
 * - At most one draft per pupil that is not applied
 *   (`student_movements_one_open_per_student`).
 * - `revision` counts the edits; the principal's press names the one
 *   that was on the page (checked by the service).
 * - Pupil and class of the same school: composite foreign keys. A
 *   deleted pupil takes its drafts along (CASCADE); a class named by a
 *   draft cannot be deleted (RESTRICT).
 * - **An applied row is final.** A trigger refuses every UPDATE and
 *   DELETE of it, unless the statement runs as the table's owner. The
 *   foreign key actions do (a deleted pupil or school, a deleted user),
 *   and so do migrations; the app and staff roles never do.
 *
 * `enrollments.movement_id` gets its foreign key here: the draft that
 * wrote the enrolment. NO ACTION, checked at the end of the statement:
 * deleting a pupil removes both sides through their own cascades first.
 *
 * School-owned, so RLS applies (D-398). The read-only staff role reads
 * only `MOVEMENT_STAFF_READ_COLUMNS`. Forward-only (D-085).
 */
export default class extends BaseSchema {
  protected tableName = 'student_movements'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      const account = (column: string) =>
        table
          .bigInteger(column)
          .nullable()
          .references('id')
          .inTable('users')
          .onDelete('SET NULL')
          .index()

      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.bigInteger('student_id').notNullable().index()
      table.string('kind', 20).notNullable()
      table.string('status', 20).notNullable().defaultTo('draft')
      table.bigInteger('class_id').nullable().index()
      table.date('effective_on').nullable()
      table.string('reason', 20).nullable()
      table.text('note').nullable()
      table.text('return_note').nullable()
      table.integer('revision').notNullable().defaultTo(1)
      account('created_by')
      account('submitted_by')
      table.timestamp('submitted_at', { useTz: true }).nullable()
      account('returned_by')
      table.timestamp('returned_at', { useTz: true }).nullable()
      account('applied_by')
      table.timestamp('applied_at', { useTz: true }).nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.unique(['id', 'school_id'])
      table
        .foreign(['student_id', 'school_id'], 'student_movements_student_school_foreign')
        .references(['id', 'school_id'])
        .inTable('students')
        .onDelete('CASCADE')
      table
        .foreign(['class_id', 'school_id'], 'student_movements_class_school_foreign')
        .references(['id', 'school_id'])
        .inTable('classes')
        .onDelete('RESTRICT')
      // The drafts page: a school's drafts by status, newest first.
      table.index(['school_id', 'status', 'updated_at'])

      table.check(
        `kind IN ('enter', 'leave', 'move', 'wrong_input', 'delete')`,
        [],
        'student_movements_kind_check'
      )
      table.check(
        `status IN ('draft', 'submitted', 'returned', 'applied')`,
        [],
        'student_movements_status_check'
      )
      table.check(
        `(class_id IS NOT NULL) = (kind IN ('enter', 'move'))`,
        [],
        'student_movements_class_check'
      )
      table.check(
        `(effective_on IS NOT NULL) = (kind IN ('enter', 'move', 'leave'))`,
        [],
        'student_movements_effective_on_check'
      )
      table.check(
        `CASE kind
           WHEN 'leave' THEN reason IS NOT NULL
             AND reason IN ('transferred_out', 'left', 'deceased', 'other')
           WHEN 'delete' THEN reason IS NOT NULL
             AND reason IN ('retention_over', 'wrong_input', 'parent_request', 'never_placed')
           ELSE reason IS NULL
         END`,
        [],
        'student_movements_reason_check'
      )
      table.check(textCheck('note'), [], 'student_movements_note_check')
      table.check(textCheck('return_note'), [], 'student_movements_return_note_check')
      table.check('revision >= 1', [], 'student_movements_revision_check')
      table.check(
        `(status = 'draft' OR submitted_at IS NOT NULL)
         AND (status <> 'returned' OR (returned_at IS NOT NULL AND return_note IS NOT NULL))
         AND (status = 'applied') = (applied_at IS NOT NULL)`,
        [],
        'student_movements_progress_check'
      )
      table.check(
        `(submitted_by IS NULL OR submitted_at IS NOT NULL)
         AND (returned_by IS NULL OR returned_at IS NOT NULL)
         AND (applied_by IS NULL OR applied_at IS NOT NULL)`,
        [],
        'student_movements_accounts_check'
      )
      table.check(
        'submitted_by IS NULL OR applied_by IS NULL OR submitted_by <> applied_by',
        [],
        'student_movements_two_people_check'
      )
    })

    this.schema.raw(`
      CREATE UNIQUE INDEX student_movements_one_open_per_student
        ON student_movements (student_id) WHERE status <> 'applied'
    `)

    // Runs with the rights of the statement (not SECURITY DEFINER), so
    // current_user tells a foreign key action, which PostgreSQL runs as
    // the table's owner, from a statement of the app or staff role.
    this.schema.raw(`
      CREATE FUNCTION student_movements_keep_applied() RETURNS trigger
      LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp
      AS $$
      BEGIN
        IF current_user <> (SELECT pg_get_userbyid(relowner) FROM pg_class WHERE oid = TG_RELID) THEN
          RAISE EXCEPTION 'an applied pupil draft cannot be changed or deleted'
            USING ERRCODE = 'check_violation', CONSTRAINT = 'student_movements_applied_final';
        END IF;
        IF TG_OP = 'DELETE' THEN
          RETURN OLD;
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER student_movements_applied_final
        BEFORE UPDATE OR DELETE ON student_movements
        FOR EACH ROW WHEN (OLD.status = 'applied')
        EXECUTE FUNCTION student_movements_keep_applied()
    `)

    for (const sql of schoolRls(this.tableName)) {
      this.schema.raw(sql)
    }

    this.schema.raw(`REVOKE SELECT ON student_movements FROM ${STAFF_READ_ROLE}`)
    this.schema.raw(
      `GRANT SELECT (${MOVEMENT_STAFF_READ_COLUMNS.join(', ')}) ON student_movements TO ${STAFF_READ_ROLE}`
    )

    this.schema.raw(`
      ALTER TABLE enrollments ADD CONSTRAINT enrollments_movement_school_foreign
        FOREIGN KEY (movement_id, school_id) REFERENCES student_movements (id, school_id)
    `)
  }

  async down() {
    this.schema.raw('ALTER TABLE enrollments DROP CONSTRAINT enrollments_movement_school_foreign')
    for (const sql of dropRls(this.tableName)) {
      this.schema.raw(sql)
    }
    this.schema.dropTable(this.tableName)
    this.schema.raw('DROP FUNCTION IF EXISTS student_movements_keep_applied()')
  }
}
