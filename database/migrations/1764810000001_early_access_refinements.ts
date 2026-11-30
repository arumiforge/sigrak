import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Early-access refinements (D-502, on top of RS-32; docs/drafts/
 * early-access.md):
 *
 * - `early_access_applications.whatsapp`: the applicant's WhatsApp
 *   number, stored as `+628…` (docs/fondasi/web-baseline.md §5).
 * - `early_access_invitations.region_id`: the region a link is limited
 *   to (province, kabupaten/kota or kecamatan, like staff scopes);
 *   null means every region.
 * - `teacher_home_schools`: the school an individual teacher said they
 *   teach at (NPSN from the directory, or typed), one row per user. It
 *   gives the teacher an area for Penjualan (approval, free month,
 *   trial) and community links, and is what B-01 (unclaimed school
 *   workspaces, D-500) builds on later: teachers with the same NPSN
 *   join that school's workspace. No `school_id` column on purpose (the
 *   RLS coverage test treats every `school_id` as school-owned); B-01
 *   adds its own link.
 * - `users.last_active_at`: the day a school user last used the app
 *   (touched at most once a day), for the retention of approved
 *   applications ("5 years after the account stops being active").
 * - `community_links`: SIGRAK community links (WhatsApp channel and
 *   groups, other https links) with an audience by role and region.
 * - A new activity log subject `community_link`.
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
  'beta_application',
  'beta_invitation',
]

const NEW_SUBJECT_TYPES = ['community_link']

const list = (values: string[]) => values.map((value) => `'${value}'`).join(', ')

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('early_access_applications', (table) => {
      table.string('whatsapp', 16).nullable()
      table.check(
        `whatsapp IS NULL OR whatsapp ~ '^\\+628[0-9]{8,11}$'`,
        [],
        'early_access_applications_whatsapp_check'
      )
    })

    this.schema.alterTable('early_access_invitations', (table) => {
      table
        .bigInteger('region_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('RESTRICT')
        .index()
    })

    this.schema.createTable('teacher_home_schools', (table) => {
      table.bigIncrements('id')
      table
        .bigInteger('user_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.string('npsn', 8).notNullable().index()
      table.string('school_name', 150).notNullable()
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
      table.string('source', 30).notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.check(`npsn ~ '^[0-9]{8}$'`, [], 'teacher_home_schools_npsn_check')
      table.check(`level IS NULL OR level IN ('sd', 'mi')`, [], 'teacher_home_schools_level_check')
      table.check(
        `source IN ('early_access_application', 'early_access_invitation')`,
        [],
        'teacher_home_schools_source_check'
      )
    })

    this.schema.alterTable('users', (table) => {
      table.timestamp('last_active_at', { useTz: true }).nullable()
    })

    this.schema.createTable('community_links', (table) => {
      table.bigIncrements('id')
      table.string('label', 100).notNullable()
      table.string('url', 500).notNullable()
      table.specificType('audience_roles', 'text[]').notNullable().defaultTo('{}')
      table
        .bigInteger('region_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('RESTRICT')
      table.integer('sort_order').notNullable().defaultTo(0)
      table.boolean('active').notNullable().defaultTo(true)
      table
        .bigInteger('updated_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.check(`url ~ '^https://'`, [], 'community_links_url_check')
      table.check(
        `audience_roles <@ ARRAY['principal', 'operator', 'teacher', 'supervisor']::text[]`,
        [],
        'community_links_roles_check'
      )
      table.index(['active', 'sort_order'])
    })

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
    this.schema.dropTable('community_links')
    this.schema.alterTable('users', (table) => {
      table.dropColumn('last_active_at')
    })
    this.schema.dropTable('teacher_home_schools')
    this.schema.alterTable('early_access_invitations', (table) => {
      table.dropColumn('region_id')
    })
    this.schema.alterTable('early_access_applications', (table) => {
      table.dropChecks(['early_access_applications_whatsapp_check'])
      table.dropColumn('whatsapp')
    })
  }
}
