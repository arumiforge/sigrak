import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_READ_ROLE } from '../../app/tenancy/database_roles.js'

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'

/**
 * What follows an id: the end, or the start of a subpath or query. No
 * literal question mark in these patterns: knex reads it as a binding,
 * also inside a quoted string.
 */
const END = '([^0-9a-z-]|$)'

/**
 * "Terakhir dibuka" and pupils (D-694, D-697).
 *
 * - Pages about one pupil are no longer recorded, so the rows written
 *   before this change go: `/murid/<public id>` and
 *   `/murid/draf/<public id>`, with any subpath or query. The list
 *   (`/murid`) and the import and export pages stay.
 * - `forget_student_recent_items(pupil_public_id)` removes what is left
 *   of one pupil for every account of the school: the pupil's pages and
 *   those of its drafts. Row-level security shows a person only their
 *   own rows, so the function is SECURITY DEFINER; it takes the school
 *   from the transaction (`app.school_id`) and refuses, with
 *   `insufficient_privilege`, a pupil that is not in that school or a
 *   transaction without a school, without telling which. It returns the
 *   number of rows. It looks the drafts up, so it runs **before** the
 *   pupil is deleted, in the same transaction.
 *
 * The ids in the patterns come from uuid columns, never from text a
 * person typed. Forward-only (D-085).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      DELETE FROM recent_items WHERE href ~* '^/murid/(draf/|)${UUID}${END}'
    `)

    this.schema.raw(`
      CREATE FUNCTION forget_student_recent_items(pupil_public_id uuid) RETURNS bigint
      LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
      AS $$
      DECLARE
        own_school bigint := public.app_school_id();
        pupil_id bigint;
        forgotten bigint;
      BEGIN
        SELECT s.id INTO pupil_id FROM public.students s
         WHERE s.public_id = pupil_public_id AND s.school_id = own_school;
        IF pupil_id IS NULL THEN
          RAISE EXCEPTION 'no such pupil in the school of this transaction'
            USING ERRCODE = 'insufficient_privilege';
        END IF;
        DELETE FROM public.recent_items r
         WHERE r.school_id = own_school
           AND r.href ~* ANY (
             SELECT '^/murid/' || pupil_public_id::text || '${END}'
             UNION ALL
             SELECT '^/murid/draf/' || m.public_id::text || '${END}'
               FROM public.student_movements m
              WHERE m.student_id = pupil_id AND m.school_id = own_school
           );
        GET DIAGNOSTICS forgotten = ROW_COUNT;
        RETURN forgotten;
      END
      $$
    `)
    this.schema.raw(
      `REVOKE ALL ON FUNCTION forget_student_recent_items(uuid) FROM PUBLIC, ${STAFF_READ_ROLE}`
    )
    this.schema.raw(`GRANT EXECUTE ON FUNCTION forget_student_recent_items(uuid) TO ${APP_ROLE}`)
  }

  async down() {
    this.schema.raw('DROP FUNCTION IF EXISTS forget_student_recent_items(uuid)')
  }
}
