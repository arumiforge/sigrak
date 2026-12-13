import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE } from '#tenancy/database_roles'

/**
 * History, schedule, the school's settings log and layer proposals
 * through Pemilik (RS-73 part d, D-560…D-562, D-573;
 * docs/drafts/configuration-model.md §7.1, §9, §10, §11.2).
 *
 * - `config_versions.old_value`: the value in force before the change
 *   (a marker for a secret), so the school log shows old → new without
 *   reading staff requests. Filled for the rows written so far from
 *   their change item.
 * - `config_versions.actor_staff_role`: the acting staff member's
 *   highest role when the row was written; the school log shows staff as
 *   "Tim SIGRAK" plus that role, never a name (D-568).
 * - `config_versions_read`: the app role reads the Global and Wilayah
 *   history (the values themselves are readable in `setting_values`
 *   already), for the changes that
 *   reach a school (§11.2), without the rows of secret entries (their
 *   markers name a key list's keys by label and last four). School rows
 *   stay limited to the own school.
 * - `setting_change_requests.layer_proposal_id`: an area-approved layer
 *   proposal waiting for Pemilik's final approval is a request with
 *   origin `layer` and no items; exactly the `layer` requests carry it,
 *   and one proposal has at most one open request.
 * - `layer_proposals.status` gains `pending_owner` (approved by the area,
 *   waiting for Pemilik); the column widens to 20 characters.
 */
const PROPOSAL_STATUSES = [
  'draft',
  'submitted',
  'returned',
  'pending_owner',
  'approved',
  'rejected',
  'withdrawn',
]
const OLD_PROPOSAL_STATUSES = PROPOSAL_STATUSES.filter((status) => status !== 'pending_owner')
const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      ALTER TABLE config_versions
        ADD COLUMN old_value jsonb,
        ADD COLUMN actor_staff_role varchar(30)
    `)
    this.schema.raw(`
      UPDATE config_versions v
         SET old_value = i.old_value
        FROM setting_change_items i
       WHERE i.change_request_id = v.change_request_id
         AND i.subject_kind = v.subject_kind AND i.subject_key = v.subject_key
         AND i.level = v.level
         AND i.region_id IS NOT DISTINCT FROM v.region_id
         AND i.school_id IS NOT DISTINCT FROM v.school_id
    `)
    this.schema.raw(`
      UPDATE config_versions v
         SET actor_staff_role = (
           SELECT a.role FROM staff_role_assignments a
            WHERE a.staff_user_id = v.actor_staff_id
            ORDER BY array_position(ARRAY[${list([
              'owner',
              'admin',
              'validator',
              'content',
              'curriculum',
              'support',
              'marketing',
              'sales',
              'regional_lead',
              'finance',
              'engineer',
              'researcher',
            ])}]::text[], a.role::text)
            LIMIT 1)
       WHERE v.actor_staff_id IS NOT NULL
    `)
    this.schema.raw(`
      CREATE POLICY config_versions_read ON config_versions FOR SELECT TO ${APP_ROLE}
        USING (level IN ('global', 'province', 'regency', 'district')
          AND NOT COALESCE(jsonb_typeof(value) = 'object' AND jsonb_exists(value, 'secret'), false)
          AND NOT COALESCE(
            jsonb_typeof(old_value) = 'object' AND jsonb_exists(old_value, 'secret'), false))
    `)

    this.schema.raw(`
      ALTER TABLE setting_change_requests
        ADD COLUMN layer_proposal_id bigint REFERENCES layer_proposals (id) ON DELETE CASCADE,
        ADD CONSTRAINT setting_change_requests_layer_origin
          CHECK ((origin = 'layer') = (layer_proposal_id IS NOT NULL))
    `)
    this.schema.raw(`
      CREATE UNIQUE INDEX setting_change_requests_one_open_layer ON setting_change_requests
        (layer_proposal_id) WHERE status = 'pending_owner'
    `)

    this.schema.raw(`ALTER TABLE layer_proposals ALTER COLUMN status TYPE varchar(20)`)
    this.schema.raw(`
      ALTER TABLE layer_proposals
        DROP CONSTRAINT layer_proposals_status_check,
        ADD CONSTRAINT layer_proposals_status_check CHECK (status IN (${list(PROPOSAL_STATUSES)})),
        DROP CONSTRAINT layer_proposals_decided_check,
        ADD CONSTRAINT layer_proposals_decided_check CHECK (
          (status IN ('pending_owner', 'approved', 'rejected', 'returned')) = (decided_at IS NOT NULL))
    `)
  }

  async down() {
    // A proposal waiting for Pemilik goes back to the area's queue.
    this.schema.raw(`
      UPDATE layer_proposals
         SET status = 'submitted', decided_by_staff_id = NULL, decided_at = NULL
       WHERE status = 'pending_owner'
    `)
    this.schema.raw(`
      ALTER TABLE layer_proposals
        DROP CONSTRAINT layer_proposals_decided_check,
        ADD CONSTRAINT layer_proposals_decided_check CHECK (
          (status IN ('approved', 'rejected', 'returned')) = (decided_at IS NOT NULL)),
        DROP CONSTRAINT layer_proposals_status_check,
        ADD CONSTRAINT layer_proposals_status_check CHECK (status IN (${list(OLD_PROPOSAL_STATUSES)}))
    `)
    this.schema.raw(`ALTER TABLE layer_proposals ALTER COLUMN status TYPE varchar(10)`)
    this.schema.raw(`DELETE FROM setting_change_requests WHERE origin = 'layer'`)
    this.schema.raw(`DROP INDEX IF EXISTS setting_change_requests_one_open_layer`)
    this.schema.raw(`
      ALTER TABLE setting_change_requests
        DROP CONSTRAINT IF EXISTS setting_change_requests_layer_origin,
        DROP COLUMN IF EXISTS layer_proposal_id
    `)
    this.schema.raw(`DROP POLICY IF EXISTS config_versions_read ON config_versions`)
    this.schema.raw(`
      ALTER TABLE config_versions
        DROP COLUMN IF EXISTS actor_staff_role,
        DROP COLUMN IF EXISTS old_value
    `)
  }
}
