import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '../../app/tenancy/database_roles.js'

/**
 * The app login becomes the default connection (R3-12): web, exam,
 * workers and the scheduler run as a member of `sigrak_app`, so
 * row-level security applies to everything they do.
 *
 * - The exam site signs a pupil in before any school is known. Two
 *   narrow SECURITY DEFINER lookups give it the school to open a tenant
 *   transaction for, like `invitation_school_id()` does for invitations:
 *   `exam_card_sessions(username)` lists the open sessions (and their
 *   school) that have a card with that username, and
 *   `exam_participant_school_id(id)` gives the school of a signed-in
 *   card. Neither returns a password or any pupil data.
 * - The migrations bookkeeping stays out of the app's reach: the
 *   tables were revoked in 1764300000001, their id sequence is revoked
 *   here too.
 *
 * Every other table already has the grants the app needs (default
 * privileges of 1764300000001); regions, the school directory and the
 * layer registry stay read-only for the app on purpose.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      CREATE FUNCTION exam_card_sessions(p_username text)
      RETURNS TABLE (exam_session_id bigint, school_id bigint)
      LANGUAGE sql STABLE SECURITY DEFINER
      SET search_path = pg_catalog, public
      AS $$
        SELECT s.id, s.school_id
          FROM exam_participants p
          JOIN exam_sessions s ON s.id = p.exam_session_id
         WHERE p.username = p_username AND s.status = 'open'
         ORDER BY s.id
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION exam_card_sessions(text) FROM PUBLIC`)
    this.schema.raw(`GRANT EXECUTE ON FUNCTION exam_card_sessions(text) TO ${APP_ROLE}`)

    this.schema.raw(`
      CREATE FUNCTION exam_participant_school_id(p_id bigint) RETURNS bigint
      LANGUAGE sql STABLE SECURITY DEFINER
      SET search_path = pg_catalog, public
      AS $$
        SELECT s.school_id
          FROM exam_participants p
          JOIN exam_sessions s ON s.id = p.exam_session_id
         WHERE p.id = p_id
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION exam_participant_school_id(bigint) FROM PUBLIC`)
    this.schema.raw(`GRANT EXECUTE ON FUNCTION exam_participant_school_id(bigint) TO ${APP_ROLE}`)

    this.schema.raw(`
      DO $$
      BEGIN
        IF to_regclass('public.adonis_schema_id_seq') IS NOT NULL THEN
          REVOKE ALL ON SEQUENCE adonis_schema_id_seq FROM ${APP_ROLE};
        END IF;
      END
      $$
    `)
  }

  async down() {
    this.schema.raw(`DROP FUNCTION IF EXISTS exam_participant_school_id(bigint)`)
    this.schema.raw(`DROP FUNCTION IF EXISTS exam_card_sessions(text)`)
  }
}
