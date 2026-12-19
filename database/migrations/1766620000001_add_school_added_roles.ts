import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '../../app/tenancy/database_roles.js'
import { dropRls, schoolRls } from '../../app/tenancy/rls.js'

/** Roles an operator or Tim SIGRAK adds to a teacher (D-682, D-690). */
const ADDED_ROLES = `('guru_piket', 'wakil_kepala', 'guru_bk')`

/**
 * School roles as membership rows (RS-92 part b1; D-690, D-691; design
 * `docs/drafts/school-role-powers.md` §2 and §4).
 *
 * - `school_memberships.role` gains the added roles `guru_piket`,
 *   `wakil_kepala` and `guru_bk`. Base roles (`principal`, `operator`,
 *   `teacher`) are unchanged; `wali_kelas` is derived and never stored.
 * - An active added-role row needs an active `teacher` row of the same
 *   user in the same school: a deferred constraint trigger checks it at
 *   commit, so one transaction may write both rows in any order. It
 *   re-reads the row (a later statement may have ended it) and takes
 *   FOR SHARE on the teacher row, so a concurrent end of that row waits
 *   and the check sees it. It raises `check_violation` with the
 *   constraint name `school_memberships_added_role_check`.
 * - When a `teacher` row stops being active (ended, changed or deleted),
 *   the same user's active added rows in that school end on the teacher
 *   row's end date (today when deleted; never before their own start),
 *   each with an `ended_with_teacher` event. A deletion that comes with
 *   the user or the school writes nothing (the rows go with them). The
 *   actor is `app.user_id` (the tenant transaction), else
 *   `app.staff_id` when the console sets it, else none.
 * - `school_role_events`: the log of giving and removing added roles,
 *   their ending with the teacher row, and the operator's password reset
 *   of a Guru BK; the principal's "Perubahan peran" list on Persetujuan
 *   reads it (`principal_seen_at`). Append-only for the app and staff
 *   roles except `principal_seen_at`. School-owned, so RLS applies
 *   (D-398); events are never visible across schools.
 *
 * The triggers are SECURITY DEFINER so they read and end rows whatever
 * the caller's row-level security; they touch only the rows of the
 * changed row's school and user. Forward-only (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`ALTER TABLE school_memberships DROP CONSTRAINT school_memberships_role_check`)
    this.schema.raw(`
      ALTER TABLE school_memberships ADD CONSTRAINT school_memberships_role_check
        CHECK (role IN ('principal', 'operator', 'teacher', 'guru_piket', 'wakil_kepala', 'guru_bk'))
    `)

    this.schema.createTable('school_role_events', (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique().defaultTo(this.raw('gen_random_uuid()'))
      table
        .bigInteger('school_id')
        .notNullable()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table
        .bigInteger('user_id')
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .index()
      table.string('role', 20).notNullable()
      table.string('action', 30).notNullable()
      table
        .bigInteger('by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .index()
      table
        .bigInteger('by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
        .index()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('principal_seen_at', { useTz: true }).nullable()

      table.index(['school_id', 'created_at'])
      table.check(`role IN ${ADDED_ROLES}`, [], 'school_role_events_role_check')
      table.check(
        `action IN ('grant', 'remove', 'ended_with_teacher', 'bk_password_reset')`,
        [],
        'school_role_events_action_check'
      )
      table.check(
        `action <> 'bk_password_reset' OR role = 'guru_bk'`,
        [],
        'school_role_events_bk_reset_check'
      )
      table.check(
        'by_user_id IS NULL OR by_staff_id IS NULL',
        [],
        'school_role_events_one_actor_check'
      )
    })

    // The principal's unread count (header badge).
    this.schema.raw(
      `CREATE INDEX school_role_events_unseen_index ON school_role_events (school_id) WHERE principal_seen_at IS NULL`
    )

    // An active added role needs an active teacher row (checked at commit).
    this.schema.raw(`
      CREATE FUNCTION school_memberships_added_role_needs_teacher() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      DECLARE
        member_school bigint;
        member_user bigint;
      BEGIN
        SELECT m.school_id, m.user_id INTO member_school, member_user
          FROM school_memberships m
         WHERE m.id = NEW.id AND m.status = 'active' AND m.role IN ${ADDED_ROLES};
        IF NOT FOUND THEN
          RETURN NULL;
        END IF;
        PERFORM 1 FROM school_memberships t
         WHERE t.school_id = member_school AND t.user_id = member_user
           AND t.role = 'teacher' AND t.status = 'active'
           FOR SHARE;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'an added school role needs an active teacher membership in the same school'
            USING ERRCODE = 'check_violation', CONSTRAINT = 'school_memberships_added_role_check';
        END IF;
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`
      CREATE CONSTRAINT TRIGGER school_memberships_added_role_check
        AFTER INSERT OR UPDATE OF role, status, school_id, user_id ON school_memberships
        DEFERRABLE INITIALLY DEFERRED
        FOR EACH ROW
        WHEN (NEW.status = 'active' AND NEW.role IN ${ADDED_ROLES})
        EXECUTE FUNCTION school_memberships_added_role_needs_teacher()
    `)

    // Ending (changing or deleting) an active teacher row ends the
    // user's added roles in that school, with one event per role.
    this.schema.raw(`
      CREATE FUNCTION school_memberships_end_added_roles() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
      AS $$
      DECLARE
        end_date date;
        actor_user bigint := nullif(current_setting('app.user_id', true), '')::bigint;
        actor_staff bigint;
      BEGIN
        IF TG_OP = 'DELETE' THEN
          IF NOT EXISTS (SELECT 1 FROM users WHERE id = OLD.user_id)
             OR NOT EXISTS (SELECT 1 FROM schools WHERE id = OLD.school_id) THEN
            RETURN NULL;
          END IF;
          end_date := current_date;
        ELSE
          end_date := coalesce(NEW.ended_on, current_date);
        END IF;
        IF actor_user IS NULL THEN
          actor_staff := nullif(current_setting('app.staff_id', true), '')::bigint;
        END IF;
        WITH ended AS (
          UPDATE school_memberships m
             SET status = 'ended', ended_on = greatest(end_date, m.started_on), updated_at = now()
           WHERE m.school_id = OLD.school_id AND m.user_id = OLD.user_id
             AND m.status = 'active' AND m.role IN ${ADDED_ROLES}
          RETURNING m.school_id, m.user_id, m.role
        )
        INSERT INTO school_role_events (school_id, user_id, role, action, by_user_id, by_staff_id)
        SELECT e.school_id, e.user_id, e.role, 'ended_with_teacher', actor_user, actor_staff
          FROM ended e;
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`
      CREATE TRIGGER school_memberships_end_added_roles_on_update
        AFTER UPDATE OF role, status, school_id, user_id ON school_memberships
        FOR EACH ROW
        WHEN (OLD.role = 'teacher' AND OLD.status = 'active' AND (
          NEW.role <> 'teacher' OR NEW.status <> 'active'
          OR NEW.school_id <> OLD.school_id OR NEW.user_id <> OLD.user_id))
        EXECUTE FUNCTION school_memberships_end_added_roles()
    `)
    this.schema.raw(`
      CREATE TRIGGER school_memberships_end_added_roles_on_delete
        AFTER DELETE ON school_memberships
        FOR EACH ROW
        WHEN (OLD.role = 'teacher' AND OLD.status = 'active')
        EXECUTE FUNCTION school_memberships_end_added_roles()
    `)

    for (const sql of [
      ...schoolRls('school_role_events'),
      `REVOKE UPDATE, DELETE, TRUNCATE ON school_role_events FROM ${APP_ROLE}`,
      `REVOKE UPDATE, DELETE, TRUNCATE ON school_role_events FROM ${STAFF_ROLE}`,
      `GRANT UPDATE (principal_seen_at) ON school_role_events TO ${APP_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }
  }

  async down() {
    this.schema.raw(
      'DROP TRIGGER IF EXISTS school_memberships_end_added_roles_on_delete ON school_memberships'
    )
    this.schema.raw(
      'DROP TRIGGER IF EXISTS school_memberships_end_added_roles_on_update ON school_memberships'
    )
    this.schema.raw('DROP FUNCTION IF EXISTS school_memberships_end_added_roles()')
    this.schema.raw(
      'DROP TRIGGER IF EXISTS school_memberships_added_role_check ON school_memberships'
    )
    this.schema.raw('DROP FUNCTION IF EXISTS school_memberships_added_role_needs_teacher()')
    for (const sql of dropRls('school_role_events')) {
      this.schema.raw(sql)
    }
    this.schema.dropTable('school_role_events')
    this.schema.raw(`DELETE FROM school_memberships WHERE role IN ${ADDED_ROLES}`)
    this.schema.raw(`ALTER TABLE school_memberships DROP CONSTRAINT school_memberships_role_check`)
    this.schema.raw(`
      ALTER TABLE school_memberships ADD CONSTRAINT school_memberships_role_check
        CHECK (role IN ('principal', 'operator', 'teacher'))
    `)
  }
}
