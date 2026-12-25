import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_READ_ROLE, STAFF_ROLE } from '../../app/tenancy/database_roles.js'

/** The columns a writer names; `id` and `created_at` come from their defaults. */
const WRITTEN_COLUMNS =
  'school_id, student_id, actor_user_id, group_id, action, subject_type, subject_id, changes'

/**
 * The change log of pupil data gets the drafts of D-697 and the
 * retention of D-696.
 *
 * - `subject_type` may be `movement` (`student_movements`).
 * - A `student.deleted` row names no pupil by foreign key (`student_id`
 *   NULL), so it survives the deletion it records.
 * - `prune_student_data_logs(retention_years)` deletes the rows of
 *   every school older than the period, except `student.deleted`, and
 *   returns how many. The period is a global setting, so it is an
 *   argument; NULL or less than one year is refused here as well. No
 *   role has DELETE on the table: the function is SECURITY DEFINER with
 *   the table owner's rights and only `sigrak_staff` may run it.
 * - The app and staff roles insert only the columns a writer names, so
 *   nobody can backdate a row to have it deleted early.
 *   `database/schema_rules.ts` keeps the model from sending
 *   `created_at`.
 *
 * The BRIN index serves the daily delete: rows arrive in the order of
 * `created_at`, so it stays tiny. Forward-only (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      ALTER TABLE student_data_logs
        DROP CONSTRAINT student_data_logs_subject_type_check,
        ADD CONSTRAINT student_data_logs_subject_type_check
          CHECK (subject_type IN ('student', 'enrollment', 'custom_field', 'custom_value', 'photo', 'movement')),
        ADD CONSTRAINT student_data_logs_deleted_check
          CHECK (action <> 'student.deleted' OR student_id IS NULL)
    `)
    this.schema.raw(`
      CREATE INDEX student_data_logs_created_at_brin ON student_data_logs USING brin (created_at)
    `)

    this.schema.raw(`
      CREATE FUNCTION prune_student_data_logs(retention_years integer) RETURNS bigint
      LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
      AS $$
      DECLARE
        pruned bigint;
      BEGIN
        IF retention_years IS NULL OR retention_years < 1 THEN
          RAISE EXCEPTION 'the change log of pupil data is kept for at least one year'
            USING ERRCODE = 'invalid_parameter_value';
        END IF;
        DELETE FROM public.student_data_logs
         WHERE created_at < now() - make_interval(years => retention_years)
           AND action <> 'student.deleted';
        GET DIAGNOSTICS pruned = ROW_COUNT;
        RETURN pruned;
      END
      $$
    `)
    for (const sql of [
      `REVOKE ALL ON FUNCTION prune_student_data_logs(integer) FROM PUBLIC, ${APP_ROLE}, ${STAFF_READ_ROLE}`,
      `GRANT EXECUTE ON FUNCTION prune_student_data_logs(integer) TO ${STAFF_ROLE}`,
      `REVOKE INSERT ON student_data_logs FROM ${APP_ROLE}, ${STAFF_ROLE}`,
      `GRANT INSERT (${WRITTEN_COLUMNS}) ON student_data_logs TO ${APP_ROLE}, ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }
  }

  async down() {
    this.schema.raw(`REVOKE INSERT ON student_data_logs FROM ${APP_ROLE}, ${STAFF_ROLE}`)
    this.schema.raw(`GRANT INSERT ON student_data_logs TO ${APP_ROLE}`)
    this.schema.raw('DROP FUNCTION IF EXISTS prune_student_data_logs(integer)')
    this.schema.raw('DROP INDEX IF EXISTS student_data_logs_created_at_brin')
    this.schema.raw(`DELETE FROM student_data_logs WHERE subject_type = 'movement'`)
    this.schema.raw(`
      ALTER TABLE student_data_logs
        DROP CONSTRAINT student_data_logs_deleted_check,
        DROP CONSTRAINT student_data_logs_subject_type_check,
        ADD CONSTRAINT student_data_logs_subject_type_check
          CHECK (subject_type IN ('student', 'enrollment', 'custom_field', 'custom_value', 'photo'))
    `)
  }
}
