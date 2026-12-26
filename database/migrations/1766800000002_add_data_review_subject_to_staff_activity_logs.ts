import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * The activity log gains the subject `data_review` (RS-62 part a, D-702;
 * docs/drafts/data-validation-flow.md §10.4): claims, verdicts, stops and
 * syncs of the data review portions (`data_review.*` actions).
 *
 * The CHECK `staff_activity_logs_subject_type_check` is rebuilt from its
 * current definition (last changed in 1766100000001), so every other
 * subject stays as it is. Down keeps the audit history: it re-files the
 * `data_review` entries under `setting`, as 1766000000001 does, and then
 * restores the previous list. No row is deleted.
 * Forward-only in production (D-085).
 */
const SUBJECT = 'data_review'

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
    this.schema.raw(rebuildSubjectCheck(true))
  }

  async down() {
    this.schema.raw(
      `UPDATE staff_activity_logs SET subject_type = 'setting' WHERE subject_type = '${SUBJECT}'`
    )
    this.schema.raw(rebuildSubjectCheck(false))
  }
}
