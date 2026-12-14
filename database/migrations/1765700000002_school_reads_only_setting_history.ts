import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * The school role reads only setting history (RS-74 part c, D-578,
 * D-568; docs/drafts/configuration-model.md §11.2, §13, §17).
 *
 * Before: `config_versions_read` let the app role (`sigrak_app`, school
 * requests) read every Global and Wilayah version that carries no
 * secret marker, whatever its subject: also `role_power` versions (the
 * staff matrix history with the acting staff member's id) and Global
 * `feature` versions (switch history, plan and rollout targets with
 * staff ids). Nothing school-side reads either: the school's settings
 * log (`schoolLog` in app/configuration/history.ts) and a school's
 * restore (`restoreInputs`) select `subject_kind = 'setting'` only,
 * switch and role power changes are staff-only (`checkFeatureRight`,
 * `checkRolePowerRight` refuse a school proposer before any read), and
 * the `features` service reads `feature_targets`, never history.
 *
 * After: every app-role policy on the history and change tables names
 * `subject_kind = 'setting'`, a list of what schools may see rather
 * than a list of what they may not, so a later staff-only subject
 * (`staff_scope`, part d) stays hidden without a new migration:
 *
 * - `config_versions_read` (SELECT): Global and Wilayah setting versions
 *   without secret markers.
 * - `config_versions_school` (ALL): the own school's setting versions
 *   (a staff-written `school` switch target's history is hidden too).
 * - `setting_change_items_school` (ALL): already limited to the own
 *   school's requests, which hold only settings (no read gap); the
 *   subject is named as well, so the app role cannot write a switch or
 *   role power item into its own request either.
 *
 * Staff and read-only staff policies are unchanged.
 */
const SECRET_FREE = `NOT COALESCE(jsonb_typeof(value) = 'object' AND jsonb_exists(value, 'secret'), false)
          AND NOT COALESCE(
            jsonb_typeof(old_value) = 'object' AND jsonb_exists(old_value, 'secret'), false)`
const OWN_REQUEST = `EXISTS (SELECT 1 FROM setting_change_requests r
      WHERE r.id = change_request_id AND r.school_id = app_school_id())`

export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      ALTER POLICY config_versions_read ON config_versions
        USING (subject_kind = 'setting'
          AND level IN ('global', 'province', 'regency', 'district')
          AND ${SECRET_FREE})
    `)
    this.schema.raw(`
      ALTER POLICY config_versions_school ON config_versions
        USING (subject_kind = 'setting' AND level = 'school' AND school_id = app_school_id())
        WITH CHECK (subject_kind = 'setting' AND level = 'school' AND school_id = app_school_id())
    `)
    this.schema.raw(`
      ALTER POLICY setting_change_items_school ON setting_change_items
        USING (subject_kind = 'setting' AND ${OWN_REQUEST})
        WITH CHECK (subject_kind = 'setting' AND ${OWN_REQUEST}
          AND level = 'school' AND school_id = app_school_id())
    `)
  }

  async down() {
    this.schema.raw(`
      ALTER POLICY config_versions_read ON config_versions
        USING (level IN ('global', 'province', 'regency', 'district') AND ${SECRET_FREE})
    `)
    this.schema.raw(`
      ALTER POLICY config_versions_school ON config_versions
        USING (level = 'school' AND school_id = app_school_id())
        WITH CHECK (level = 'school' AND school_id = app_school_id())
    `)
    this.schema.raw(`
      ALTER POLICY setting_change_items_school ON setting_change_items
        USING (${OWN_REQUEST})
        WITH CHECK (${OWN_REQUEST} AND level = 'school' AND school_id = app_school_id())
    `)
  }
}
