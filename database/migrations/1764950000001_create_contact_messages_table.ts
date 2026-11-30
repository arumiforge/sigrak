import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Messages from the contact form on sigrak.com/kontak (UX-12c, D-459;
 * docs/drafts/marketing-site/sitemap.md `/kontak`, privacy policy §2).
 *
 * - Tim SIGRAK's own table, like `early_access_applications`: no
 *   school_id and no RLS. Read in the console inbox (Pesan kontak).
 * - The fields the privacy policy lists, nothing more: name, role,
 *   school or area (optional), one way back (email or WhatsApp, exactly
 *   one), topic and the message. No IP address, browser or cookie is
 *   stored; the per-IP flood brake lives in the limiter store only.
 * - `status` is `new` or `answered`; `answered_at` drives retention
 *   (app/publishing/contact_retention.ts): deleted 180 days after it
 *   was answered, or 365 days after it arrived when nobody marked it.
 *
 * The activity log gains the subject `contact_message` (answer, reopen,
 * delete). The check is rebuilt from the list in the database, so a
 * subject another migration added stays.
 */
const SUBJECT = 'contact_message'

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
  protected tableName = 'contact_messages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.string('name', 120).notNullable()
      table.string('role', 20).notNullable()
      table.string('school', 160).nullable()
      table.string('email', 254).nullable()
      table.string('whatsapp', 20).nullable()
      table.string('topic', 20).notNullable()
      table.text('message').notNullable()
      table.string('status', 10).notNullable().defaultTo('new')
      table.timestamp('answered_at', { useTz: true }).nullable()
      table
        .bigInteger('answered_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['status', 'created_at'])
    })
    const statements = [
      `ALTER TABLE contact_messages
         ADD CONSTRAINT contact_messages_status_check CHECK (status IN ('new', 'answered')),
         ADD CONSTRAINT contact_messages_one_contact CHECK ((email IS NULL) <> (whatsapp IS NULL)),
         ADD CONSTRAINT contact_messages_answered_check
           CHECK ((status = 'answered') = (answered_at IS NOT NULL)),
         ADD CONSTRAINT contact_messages_role_check
           CHECK (role IN ('teacher', 'principal', 'operator', 'supervisor', 'other')),
         ADD CONSTRAINT contact_messages_topic_check
           CHECK (topic IN ('school', 'trial', 'help', 'partner', 'other'))`,
      rebuildSubjectCheck(true),
    ]
    for (const sql of statements) this.schema.raw(sql)
  }

  async down() {
    this.schema.raw(`DELETE FROM staff_activity_logs WHERE subject_type = '${SUBJECT}'`)
    this.schema.raw(rebuildSubjectCheck(false))
    this.schema.dropTable(this.tableName)
  }
}
