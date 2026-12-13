import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '#tenancy/database_roles'

/**
 * Level-neutral schema (RS-45, D-521, D-618).
 *
 * - `school_levels` and `curriculum_phases`: reference tables with the
 *   values of `docs/data/profiles/levels.json`, written here as literals
 *   (a migration never reads a data file that may change later); a test
 *   keeps the tables and the file equal. Global, so no `school_id` and
 *   no RLS. The app role only reads them: a new level comes with a
 *   migration.
 * - Single `level` columns (schools, school_directory_entries, problems,
 *   good_practices, early_access_applications, teacher_home_schools)
 *   lose their `IN ('sd', 'mi')` check, become `text` and reference
 *   `school_levels`.
 * - `subjects.school_level` and `layer_packages.level_scope` become a
 *   non-empty `levels text[]`; `both` becomes `{sd,mi}`, so nothing
 *   changes in meaning. Every writer names its levels (no default).
 * - Level arrays (those two, staff scopes and announcement targets) are
 *   checked by a trigger against `school_levels`; an empty array still
 *   means "every level" where it did before.
 * - `phase` columns reference `curriculum_phases`; `grade BETWEEN 1 AND
 *   6` becomes 1–12, and triggers keep a class's grade inside the
 *   grade range of its school's level, on both sides: a class needs a
 *   school with a level, and a school's level cannot change while it
 *   has classes outside the new range.
 * - Pending `create_package` proposals get `levels` in their payload
 *   in place of `level_scope`, as the packages do.
 *
 * Column type changes use ALTER ... USING, which rewrites rows without
 * firing row triggers (the layer guards stay quiet). RLS on the existing
 * tables is untouched.
 *
 * Production is forward-only (D-085). `down()` only drops what this
 * migration created (tables, functions and their foreign keys and
 * triggers), so a full rollback, as the test runner does after a run,
 * can drop the older tables; the column types are left as they are.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      CREATE TABLE school_levels (
        code text PRIMARY KEY,
        first_grade smallint NOT NULL,
        last_grade smallint NOT NULL,
        final_grade smallint NOT NULL,
        offered boolean NOT NULL,
        sort smallint NOT NULL UNIQUE,
        CONSTRAINT school_levels_code_check CHECK (code ~ '^[a-z]{2,10}$'),
        CONSTRAINT school_levels_grades_check CHECK (
          first_grade BETWEEN 1 AND 12 AND last_grade BETWEEN first_grade AND 12
          AND final_grade BETWEEN first_grade AND last_grade)
      )
    `)
    this.schema.raw(`
      CREATE TABLE curriculum_phases (
        code text PRIMARY KEY,
        first_grade smallint NOT NULL,
        last_grade smallint NOT NULL,
        CONSTRAINT curriculum_phases_code_check CHECK (code ~ '^[A-Z]$'),
        CONSTRAINT curriculum_phases_grades_check CHECK (
          first_grade BETWEEN 1 AND 12 AND last_grade BETWEEN first_grade AND 12)
      )
    `)
    this.schema.raw(`
      INSERT INTO school_levels (code, first_grade, last_grade, final_grade, offered, sort) VALUES
        ('sd', 1, 6, 6, true, 1),
        ('mi', 1, 6, 6, true, 2),
        ('smp', 7, 9, 9, false, 3),
        ('mts', 7, 9, 9, false, 4)
    `)
    this.schema.raw(`
      INSERT INTO curriculum_phases (code, first_grade, last_grade) VALUES
        ('A', 1, 2),
        ('B', 3, 4),
        ('C', 5, 6),
        ('D', 7, 9)
    `)
    this.schema.raw(
      `REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON school_levels, curriculum_phases FROM ${APP_ROLE}`
    )
    this.schema.raw(`GRANT SELECT ON school_levels, curriculum_phases TO ${APP_ROLE}`)

    // Single level columns: text with a foreign key instead of IN ('sd', 'mi').
    const levelColumns: [table: string, check: string][] = [
      ['schools', 'schools_level_check'],
      ['school_directory_entries', 'school_directory_entries_level_check'],
      ['problems', 'problems_level_check'],
      ['good_practices', 'good_practices_level_check'],
      ['early_access_applications', 'early_access_applications_level_check'],
      ['teacher_home_schools', 'teacher_home_schools_level_check'],
    ]
    for (const [table, check] of levelColumns) {
      this.schema.raw(`
        ALTER TABLE ${table}
          DROP CONSTRAINT ${check},
          ALTER COLUMN level TYPE text,
          ADD CONSTRAINT ${table}_level_foreign FOREIGN KEY (level) REFERENCES school_levels (code)
      `)
    }

    // Level arrays: every element must be a known level.
    this.schema.raw(`
      CREATE FUNCTION school_levels_known() RETURNS trigger
      LANGUAGE plpgsql SET search_path = public, pg_temp
      AS $$
      DECLARE
        unknown text;
      BEGIN
        SELECT item INTO unknown
          FROM jsonb_array_elements_text(COALESCE(to_jsonb(NEW) -> TG_ARGV[0], '[]'::jsonb)) AS item
         WHERE NOT EXISTS (SELECT 1 FROM school_levels l WHERE l.code = item)
         LIMIT 1;
        IF FOUND THEN
          RAISE EXCEPTION 'insert or update on table "%" violates constraint "%_%_known": unknown school level "%" in %',
            TG_TABLE_NAME, TG_TABLE_NAME, TG_ARGV[0], unknown, TG_ARGV[0]
            USING ERRCODE = 'foreign_key_violation',
                  CONSTRAINT = TG_TABLE_NAME || '_' || TG_ARGV[0] || '_known';
        END IF;
        RETURN NEW;
      END
      $$
    `)

    this.schema.raw(`
      ALTER TABLE subjects
        DROP CONSTRAINT subjects_school_level_check,
        ALTER COLUMN school_level TYPE text[] USING (
          CASE school_level WHEN 'both' THEN ARRAY['sd', 'mi'] ELSE ARRAY[school_level::text] END)
    `)
    this.schema.raw(`ALTER TABLE subjects RENAME COLUMN school_level TO levels`)

    this.schema.raw(`
      ALTER TABLE layer_packages
        DROP CONSTRAINT layer_packages_level_scope_check,
        ALTER COLUMN level_scope DROP DEFAULT,
        ALTER COLUMN level_scope TYPE text[] USING (
          CASE
            WHEN kind = 'school' THEN ARRAY['sd', 'mi', 'smp', 'mts']
            WHEN level_scope = 'both' THEN ARRAY['sd', 'mi']
            ELSE ARRAY[level_scope::text]
          END)
    `)
    this.schema.raw(`ALTER TABLE layer_packages RENAME COLUMN level_scope TO levels`)

    // Open package proposals (draft, submitted, or returned and still editable)
    // carry the package fields in their payload; approval re-validates them,
    // so `level_scope` becomes `levels` there too. Decided proposals keep
    // what was proposed. The proposal guard only checks the region.
    this.schema.raw(`
      UPDATE layer_proposals
         SET payload = (payload - 'level_scope') || jsonb_build_object('levels',
               CASE payload->>'level_scope'
                 WHEN 'both' THEN '["sd", "mi"]'::jsonb
                 ELSE jsonb_build_array(payload->>'level_scope') END)
       WHERE action = 'create_package'
         AND status IN ('draft', 'submitted', 'returned')
         AND jsonb_typeof(payload -> 'level_scope') = 'string'
    `)

    for (const table of ['subjects', 'layer_packages']) {
      this.schema.raw(`
        ALTER TABLE ${table} ADD CONSTRAINT ${table}_levels_check
          CHECK (cardinality(levels) > 0 AND array_position(levels, NULL) IS NULL)
      `)
    }
    this.schema.raw(
      `ALTER TABLE staff_role_assignments DROP CONSTRAINT staff_role_assignments_levels_check`
    )
    this.schema.raw(`ALTER TABLE announcements DROP CONSTRAINT announcements_target_levels_check`)

    const levelArrays: [table: string, column: string][] = [
      ['subjects', 'levels'],
      ['layer_packages', 'levels'],
      ['staff_role_assignments', 'levels'],
      ['announcements', 'target_levels'],
    ]
    for (const [table, column] of levelArrays) {
      this.schema.raw(`
        CREATE TRIGGER ${table}_${column}_known
          BEFORE INSERT OR UPDATE OF ${column} ON ${table}
          FOR EACH ROW EXECUTE FUNCTION school_levels_known('${column}')
      `)
    }

    // Phases: a foreign key instead of IN ('A', 'B', 'C').
    for (const table of ['subject_allocations', 'learning_outcomes', 'topics']) {
      this.schema.raw(`
        ALTER TABLE ${table}
          DROP CONSTRAINT ${table}_phase_check,
          ALTER COLUMN phase TYPE text,
          ADD CONSTRAINT ${table}_phase_foreign FOREIGN KEY (phase) REFERENCES curriculum_phases (code)
      `)
    }

    // Grades: 1–12 in the row; the level narrows it for classes.
    for (const table of ['classes', 'topics', 'subject_allocations']) {
      this.schema.raw(`
        ALTER TABLE ${table}
          DROP CONSTRAINT ${table}_grade_check,
          ADD CONSTRAINT ${table}_grade_check CHECK (grade BETWEEN 1 AND 12)
      `)
    }
    this.schema.raw(`
      CREATE FUNCTION classes_grade_in_level() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      DECLARE
        level_code text;
        first_grade smallint;
        last_grade smallint;
      BEGIN
        SELECT l.code, l.first_grade, l.last_grade INTO level_code, first_grade, last_grade
          FROM schools s LEFT JOIN school_levels l ON l.code = s.level
         WHERE s.id = NEW.school_id;
        IF NOT FOUND OR level_code IS NULL THEN
          RAISE EXCEPTION 'new row for relation "classes" violates check constraint "classes_grade_level_check": school % has no level',
            NEW.school_id
            USING ERRCODE = 'check_violation', CONSTRAINT = 'classes_grade_level_check';
        END IF;
        IF NEW.grade NOT BETWEEN first_grade AND last_grade THEN
          RAISE EXCEPTION 'new row for relation "classes" violates check constraint "classes_grade_level_check": grade % is outside level % (% to %)',
            NEW.grade, level_code, first_grade, last_grade
            USING ERRCODE = 'check_violation', CONSTRAINT = 'classes_grade_level_check';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER classes_grade_in_level
        BEFORE INSERT OR UPDATE OF grade, school_id ON classes
        FOR EACH ROW EXECUTE FUNCTION classes_grade_in_level()
    `)

    // The other side: a school keeps its level while it has classes outside
    // the new level's grades.
    this.schema.raw(`
      CREATE FUNCTION schools_level_fits_classes() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      DECLARE
        first_grade smallint;
        last_grade smallint;
      BEGIN
        SELECT l.first_grade, l.last_grade INTO first_grade, last_grade
          FROM school_levels l WHERE l.code = NEW.level;
        PERFORM 1
          FROM classes c
         WHERE c.school_id = NEW.id
           AND (first_grade IS NULL OR c.grade NOT BETWEEN first_grade AND last_grade)
         LIMIT 1;
        IF FOUND THEN
          RAISE EXCEPTION 'new row for relation "schools" violates check constraint "schools_level_classes_check": a class is outside level %',
            NEW.level
            USING ERRCODE = 'check_violation', CONSTRAINT = 'schools_level_classes_check';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER schools_level_fits_classes
        BEFORE UPDATE OF level ON schools
        FOR EACH ROW WHEN (NEW.level IS DISTINCT FROM OLD.level)
        EXECUTE FUNCTION schools_level_fits_classes()
    `)
  }

  async down() {
    this.schema.raw('DROP FUNCTION IF EXISTS schools_level_fits_classes() CASCADE')
    this.schema.raw('DROP FUNCTION IF EXISTS classes_grade_in_level() CASCADE')
    this.schema.raw('DROP FUNCTION IF EXISTS school_levels_known() CASCADE')
    this.schema.raw('DROP TABLE IF EXISTS curriculum_phases, school_levels CASCADE')
  }
}
