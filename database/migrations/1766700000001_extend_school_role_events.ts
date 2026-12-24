import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_READ_ROLE, STAFF_ROLE } from '../../app/tenancy/database_roles.js'

const ADDED_ROLES = `('guru_piket', 'wakil_kepala', 'guru_bk')`

/** The columns a writer names; the others come from their defaults. */
const WRITTEN_COLUMNS = 'school_id, user_id, role, action, by_user_id, by_staff_id'

/**
 * Every password reset in `school_role_events`, and its 30-day
 * retention (RS-92 part b2; D-693, refines D-691).
 *
 * - `password_reset` is the reset of an account that never held Guru BK
 *   in the school; it is the only action without a role.
 *   `bk_password_reset` keeps `role = 'guru_bk'` and may now also name a
 *   staff actor (console reset). A CHECK that evaluates to NULL passes,
 *   so the role checks are written to answer true or false for a NULL
 *   role.
 * - `prune_school_role_events()` deletes the rows of every school older
 *   than 30 days, read or unread, and returns how many. No role has
 *   DELETE on the table, so the function takes no argument (nobody can
 *   ask for a shorter period) and only `sigrak_staff` may run it. It is
 *   SECURITY DEFINER with the table owner's rights.
 * - The app and staff roles insert only the columns a writer names, so
 *   nobody can backdate a row to have it deleted early, or write it as
 *   already read.
 *
 * No index on `created_at` alone: the table holds 30 days of rare
 * events and the delete runs once a day. RLS, the one-actor check, the
 * unread index and the append-only grants are unchanged. Forward-only
 * (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      ALTER TABLE school_role_events
        ALTER COLUMN role DROP NOT NULL,
        DROP CONSTRAINT school_role_events_role_check,
        DROP CONSTRAINT school_role_events_action_check,
        DROP CONSTRAINT school_role_events_bk_reset_check,
        ADD CONSTRAINT school_role_events_role_check
          CHECK (role IS NULL OR role IN ${ADDED_ROLES}),
        ADD CONSTRAINT school_role_events_action_check
          CHECK (action IN ('grant', 'remove', 'ended_with_teacher', 'bk_password_reset', 'password_reset')),
        ADD CONSTRAINT school_role_events_bk_reset_check
          CHECK (action <> 'bk_password_reset' OR role IS NOT DISTINCT FROM 'guru_bk'),
        ADD CONSTRAINT school_role_events_role_required_check
          CHECK ((role IS NULL) = (action = 'password_reset'))
    `)

    this.schema.raw(`
      CREATE FUNCTION prune_school_role_events() RETURNS bigint
      LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
      AS $$
        WITH pruned AS (
          DELETE FROM public.school_role_events
           WHERE created_at < now() - interval '30 days'
          RETURNING 1
        )
        SELECT count(*) FROM pruned
      $$
    `)
    for (const sql of [
      `REVOKE ALL ON FUNCTION prune_school_role_events() FROM PUBLIC, ${APP_ROLE}, ${STAFF_READ_ROLE}`,
      `GRANT EXECUTE ON FUNCTION prune_school_role_events() TO ${STAFF_ROLE}`,
      `REVOKE INSERT ON school_role_events FROM ${APP_ROLE}, ${STAFF_ROLE}`,
      `GRANT INSERT (${WRITTEN_COLUMNS}) ON school_role_events TO ${APP_ROLE}, ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }
  }

  async down() {
    this.schema.raw(`REVOKE INSERT ON school_role_events FROM ${APP_ROLE}, ${STAFF_ROLE}`)
    this.schema.raw(`GRANT INSERT ON school_role_events TO ${APP_ROLE}`)
    this.schema.raw('DROP FUNCTION IF EXISTS prune_school_role_events()')
    this.schema.raw(`DELETE FROM school_role_events WHERE action = 'password_reset'`)
    this.schema.raw(`
      ALTER TABLE school_role_events
        DROP CONSTRAINT school_role_events_role_required_check,
        DROP CONSTRAINT school_role_events_bk_reset_check,
        DROP CONSTRAINT school_role_events_action_check,
        DROP CONSTRAINT school_role_events_role_check,
        ADD CONSTRAINT school_role_events_role_check CHECK (role IN ${ADDED_ROLES}),
        ADD CONSTRAINT school_role_events_action_check
          CHECK (action IN ('grant', 'remove', 'ended_with_teacher', 'bk_password_reset')),
        ADD CONSTRAINT school_role_events_bk_reset_check
          CHECK (action <> 'bk_password_reset' OR role = 'guru_bk'),
        ALTER COLUMN role SET NOT NULL
    `)
  }
}
