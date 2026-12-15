import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * School document rows in `template_versions`, narrowed (RS-76 part b,
 * D-586; docs/drafts/configuration-model.md §15, §17).
 *
 * 1766100000001 let the app role write, and read, `document` rows of its
 * own school under any `template_key` and `part`, so a school could save
 * a row under the Nasional `print_frame` key at its own school. The
 * policy `template_versions_school` now names the school templates, as
 * 1766200000001 did for the change tables: `template_key` is
 * `school_letterhead` or `school_signers` with `part IS NULL`, in USING
 * as well as in WITH CHECK. The print frame parts stay staff-only.
 *
 * Unchanged: `template_versions_read` (the Nasional `message` and
 * `document` rows and the Wilayah rows), the staff policies, the grants
 * and the CHECKs. No row is deleted: a school row under another key (only
 * staff or the owner could have written one) stays, hidden from the app
 * role. Down restores the policy of 1766100000001. Forward-only in
 * production (D-085).
 */
const SCHOOL_TEMPLATES = ['school_letterhead', 'school_signers']
const OWN_BEFORE = `school_id = app_school_id() AND template_kind = 'document'`
const OWN_AFTER = `${OWN_BEFORE}
       AND template_key IN (${SCHOOL_TEMPLATES.map((key) => `'${key}'`).join(', ')})
       AND part IS NULL`

const schoolPolicy = (own: string) =>
  `ALTER POLICY template_versions_school ON template_versions
     USING (${own})
     WITH CHECK (${own})`

export default class extends BaseSchema {
  async up() {
    this.schema.raw(schoolPolicy(OWN_AFTER))
  }

  async down() {
    this.schema.raw(schoolPolicy(OWN_BEFORE))
  }
}
