import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * School document templates in the change tables (RS-76 part b, D-586,
 * D-568; docs/drafts/configuration-model.md §15, §17).
 *
 * The operator proposes a new letterhead or new signers in Pengaturan
 * sekolah and the principal approves; both run under the app role
 * (`tenantTransaction`), so the school writes `template` items into its
 * own requests and `template` versions of its own school, next to
 * `setting` and `text` (1765900000001).
 *
 * The app-role policies on both tables gain one subject, narrow on
 * purpose: `subject_kind = 'template'` only for the school templates
 * `school_letterhead` and `school_signers`, only at `level = 'school'`
 * and only for `school_id = app_school_id()`, in USING as well as in
 * WITH CHECK. The Nasional print frame parts (`print_frame.footer`,
 * `print_frame.signature`) and the message templates stay staff-only,
 * also when staff write them into a school's request. The Global and
 * Wilayah read policy `config_versions_read` stays `setting` only.
 *
 * Unchanged: `template_versions` (the school already writes its own
 * `document` rows, 1766100000001), `setting_change_items.subject_kind`
 * (accepts `template` since 1765100000001), `config_versions` (no
 * subject CHECK), the item's `default_hash` CHECK and
 * `staff_activity_logs` (both accept `template` since 1766100000001;
 * the school's log reads `config_versions`, it has no table of its
 * own). Down restores the policies of 1765900000001; no row is deleted
 * (template rows of a school stay, hidden from the app role again).
 * Forward-only in production (D-085).
 */
const SCHOOL_TEMPLATES = ['school_letterhead', 'school_signers']
const OWN_SCHOOL = `level = 'school' AND school_id = app_school_id()`
const SUBJECTS_BEFORE = `subject_kind IN ('setting', 'text')`
const SUBJECTS_AFTER = `(subject_kind IN ('setting', 'text')
       OR (subject_kind = 'template'
         AND subject_key IN (${SCHOOL_TEMPLATES.map((key) => `'${key}'`).join(', ')})
         AND ${OWN_SCHOOL}))`
const OWN_REQUEST = `EXISTS (SELECT 1 FROM setting_change_requests r
      WHERE r.id = change_request_id AND r.school_id = app_school_id())`

const changePolicies = (subjects: string) => [
  `ALTER POLICY config_versions_school ON config_versions
     USING (${subjects} AND ${OWN_SCHOOL})
     WITH CHECK (${subjects} AND ${OWN_SCHOOL})`,
  `ALTER POLICY setting_change_items_school ON setting_change_items
     USING (${subjects} AND ${OWN_REQUEST})
     WITH CHECK (${subjects} AND ${OWN_REQUEST} AND ${OWN_SCHOOL})`,
]

export default class extends BaseSchema {
  async up() {
    for (const sql of changePolicies(SUBJECTS_AFTER)) this.schema.raw(sql)
  }

  async down() {
    for (const sql of changePolicies(SUBJECTS_BEFORE)) this.schema.raw(sql)
  }
}
