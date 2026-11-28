import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Schools behind one IP (D-479, D-482): Support, Teknis and Admin add a
 * school's public IP or range to the CrowdSec allowlist from the
 * console, with a reason and an end date. The server reads the active
 * entries (`node ace ip-allowlist:export`) and applies them on a timer
 * (deploy/server/sigrak-ip-allowlist-sync.sh).
 *
 * - `cidr`: one address (/32, /128) or a range, normalised by Postgres
 *   (`network(inet)`).
 * - `ends_on`: the last day (WIB) the entry applies; afterwards the
 *   export leaves it out. `removed_at` ends it early.
 * - The school is named in words: it may not have an account yet.
 *
 * Tim SIGRAK's own table: no school_id and no RLS, like
 * integration_settings. Every change is logged in staff_activity_logs
 * (new subject type `ip_allowlist`).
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
]

const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('ip_allowlist_entries', (table) => {
      table.bigIncrements('id')
      table.specificType('cidr', 'cidr').notNullable()
      table.string('school_name', 200).notNullable()
      table.text('reason').notNullable()
      table.date('ends_on').notNullable()
      table
        .bigInteger('created_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('removed_at', { useTz: true }).nullable()
      table
        .bigInteger('removed_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.check('char_length(reason) BETWEEN 1 AND 500', [], 'ip_allowlist_entries_reason_check')
      table.index(['ends_on'])
    })

    this.schema.alterTable('staff_activity_logs', (table) => {
      table.dropChecks(['staff_activity_logs_subject_type_check'])
      table.check(
        `subject_type IN (${list([...SUBJECT_TYPES, 'ip_allowlist'])})`,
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
    this.schema.dropTable('ip_allowlist_entries')
  }
}
