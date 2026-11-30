import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Early access (RS-32, D-498; design in docs/drafts/early-access.md).
 *
 * - `early_access_applications`: the waiting list. Tim SIGRAK's own
 *   table, no school_id and no RLS (like ip_allowlist_entries). One
 *   pending application per email and kind; a declined applicant may
 *   apply again (a new row). The retention job clears the personal
 *   columns later (`anonymised_at`), so they are nullable.
 * - `early_access_invitations`: special links made by Admin or
 *   Penjualan that skip the waiting list. Only the SHA-256 hash of the
 *   token is kept; single use, 14 days by default, revocable.
 * - `schools.beta_*` and `users.beta_*`: the free month (D-498). The
 *   school period covers its teachers through their memberships; the
 *   user period is for individual teachers.
 * - Two new activity log subjects.
 *
 * The school an approval or invitation made is `created_school_id`, not
 * `school_id`: these rows are not owned by a school (the RLS coverage
 * test treats every `school_id` column as school-owned).
 */
const SUBJECT_TYPES = [
  'school',
  'user',
  'setting',
  'invitation',
  'staff',
  'integration',
  'ai_model',
  'job',
  'announcement',
  'event',
  'story',
  'legal_document',
  'help_request',
  'support_session',
  'problem',
  'good_practice',
  'forum_meeting',
  'curriculum_version',
  'ip_allowlist',
]

const NEW_SUBJECT_TYPES = ['beta_application', 'beta_invitation']

const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('early_access_applications', (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table.string('kind', 10).notNullable()
      table.string('status', 10).notNullable().defaultTo('pending')
      table.string('applicant_name', 150).nullable()
      table.string('email', 254).nullable()
      table.string('school_name', 150).nullable()
      table.string('npsn', 8).nullable()
      table.string('level', 2).nullable()
      table
        .bigInteger('region_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('SET NULL')
        .index()
      table
        .bigInteger('district_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('SET NULL')
      table.boolean('from_directory').notNullable().defaultTo(false)
      table.text('message').nullable()
      table
        .bigInteger('decided_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('decided_at', { useTz: true }).nullable()
      table.text('decline_reason').nullable()
      table
        .bigInteger('created_school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('SET NULL')
      table.bigInteger('user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.timestamp('anonymised_at', { useTz: true }).nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.check(`kind IN ('school', 'teacher')`, [], 'early_access_applications_kind_check')
      table.check(
        `status IN ('pending', 'approved', 'declined')`,
        [],
        'early_access_applications_status_check'
      )
      table.check(
        `level IS NULL OR level IN ('sd', 'mi')`,
        [],
        'early_access_applications_level_check'
      )
      table.check(`npsn IS NULL OR npsn ~ '^[0-9]{8}$'`, [], 'early_access_applications_npsn_check')
      table.check(
        `message IS NULL OR char_length(message) <= 500`,
        [],
        'early_access_applications_message_check'
      )
      table.check(
        `decline_reason IS NULL OR char_length(decline_reason) <= 500`,
        [],
        'early_access_applications_reason_check'
      )
      table.index(['status', 'created_at'])
    })
    this.schema.raw(`
      CREATE UNIQUE INDEX early_access_applications_pending_email
        ON early_access_applications (lower(email), kind)
        WHERE status = 'pending' AND email IS NOT NULL
    `)

    this.schema.createTable('early_access_invitations', (table) => {
      table.bigIncrements('id')
      table.uuid('public_id').notNullable().unique()
      table.string('kind', 10).notNullable()
      table.string('note', 300).nullable()
      table.string('token_hash', 64).notNullable().unique()
      table.timestamp('expires_at', { useTz: true }).notNullable()
      table
        .bigInteger('created_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('revoked_at', { useTz: true }).nullable()
      table
        .bigInteger('revoked_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('accepted_at', { useTz: true }).nullable()
      table
        .bigInteger('created_school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('SET NULL')
      table.bigInteger('user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.check(`kind IN ('school', 'teacher')`, [], 'early_access_invitations_kind_check')
    })

    for (const name of ['schools', 'users']) {
      this.schema.alterTable(name, (table) => {
        table.timestamp('beta_started_at', { useTz: true }).nullable()
        table.timestamp('beta_ends_at', { useTz: true }).nullable()
        table.check(
          `(beta_started_at IS NULL) = (beta_ends_at IS NULL)`,
          [],
          `${name}_beta_period_check`
        )
      })
    }

    this.schema.alterTable('staff_activity_logs', (table) => {
      table.dropChecks(['staff_activity_logs_subject_type_check'])
      table.check(
        `subject_type IN (${list([...SUBJECT_TYPES, ...NEW_SUBJECT_TYPES])})`,
        [],
        'staff_activity_logs_subject_type_check'
      )
    })
  }

  async down() {
    this.schema.alterTable('staff_activity_logs', (table) => {
      table.dropChecks(['staff_activity_logs_subject_type_check'])
      table.check(
        `subject_type IN (${list(SUBJECT_TYPES)})`,
        [],
        'staff_activity_logs_subject_type_check'
      )
    })
    for (const name of ['users', 'schools']) {
      this.schema.alterTable(name, (table) => {
        table.dropChecks([`${name}_beta_period_check`])
        table.dropColumns('beta_started_at', 'beta_ends_at')
      })
    }
    this.schema.dropTable('early_access_invitations')
    this.schema.dropTable('early_access_applications')
  }
}
