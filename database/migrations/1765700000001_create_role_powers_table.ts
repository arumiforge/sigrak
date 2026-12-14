import { BaseSchema } from '@adonisjs/lucid/schema'
import { APP_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { dropRls, staffPolicy } from '#tenancy/rls'

/**
 * The editable power matrix (RS-74 part c, D-314, D-578;
 * docs/drafts/configuration-model.md §13, §16, §17).
 *
 * - `role_powers`: one row per staff role and power (ability key of
 *   app/staff/abilities.ts) with `granted` true or false, the row's
 *   `version` for conflicts, and the request and staff member that last
 *   changed it. Primary key (`role`, `ability`).
 * - The Pemilik column is never stored: `role <> 'owner'` and `role` is
 *   one of the eleven other roles of app/staff/roles.ts. Pemilik's
 *   powers stay `POWERS.owner` in code (D-340, D-578), so no matrix edit
 *   can lock the owner out.
 * - Seed: a literal snapshot of the starting matrix (`ROLE_POWER_SEED`,
 *   written here, never read from app code, since a migration must give
 *   the same rows whenever it runs): every role but owner times every
 *   ability known on 2026-12-14, including the part c powers
 *   (`access.manage`, `texts.manage`, `message_templates.manage`,
 *   `document_templates.manage`, the four `announcements.kind_*`) with
 *   their starting holders. `tests/functional/configuration/role_powers.spec.ts`
 *   checks fixed facts about the snapshot (no owner, known abilities,
 *   `access.view` for every role); later changes to a seeded cell need a
 *   forward migration or an usulan (D-579).
 * - A cell without a row takes its `POWERS` value in code (D-578): a
 *   power added in code later starts with its code default until someone
 *   changes it, and an emptied table (tests truncate every table) means
 *   the code matrix. A row whose ability code no longer knows is ignored
 *   by code.
 * - A statement trigger bumps the `powers` stamp of `config_stamps`
 *   (§16) from `config_stamp_seq` in the transaction of every insert,
 *   update and delete, and after a TRUNCATE, so a cached matrix is
 *   always read again after any change.
 *
 * RLS: on. The staff role reads and writes every row (the change flow
 *   applies through `staffTransaction`); it gets its own grants, since
 *   the app role (through which staff reach other tables) holds none.
 *   The read-only staff role reads every row (default grant plus the
 *   read policy). The app role (school requests) has no grant and no
 *   policy: schools never see the staff matrix.
 *
 * `setting_change_items.subject_kind` accepts `role_power` since
 * 1765100000001; `config_versions.subject_kind` has no CHECK.
 */

/** The eleven roles stored in the matrix: every staff role except owner. */
export const MATRIX_ROLES = [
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
] as const

export type MatrixRole = (typeof MATRIX_ROLES)[number]

const ABILITIES = [
  // team
  'staff.view',
  'staff.manage',
  'staff.manage_high',
  'staff.reset_2fa',
  'audit.view',
  'access.view',
  'access.manage',
  // schools
  'schools.view',
  'schools.manage',
  'users.view',
  'invitations.manage',
  'trials.manage',
  'trials.extend',
  'regions.review',
  'layers.propose',
  'layers.approve',
  'early_access.view',
  'early_access.decide',
  'early_access.invite',
  // business
  'subscriptions.view',
  'subscriptions.manage',
  'payments.view',
  'payments.record',
  'payments.confirm',
  'invoices.manage',
  'prices.view',
  'prices.manage',
  // content
  'templates.view',
  'templates.prepare',
  'templates.signoff',
  'catalogs.view',
  'catalogs.prepare',
  'catalogs.signoff',
  'embeds.view',
  'embeds.prepare',
  'embeds.signoff',
  'embeds.manage',
  // curriculum
  'curriculum.view',
  'curriculum.draft',
  'curriculum.signoff',
  'curriculum.publish',
  // communication
  'announcements.manage',
  'announcements.write',
  'announcements.public',
  'announcements.kind_general',
  'announcements.kind_event',
  'announcements.kind_curriculum',
  'announcements.kind_maintenance',
  'events.manage',
  'stories.manage',
  'legal_pages.manage',
  // help
  'help_requests.view',
  'help_requests.manage',
  'support_sessions.start',
  'support_sessions.view',
  'supervisor_requests.manage',
  // problems
  'problems.view',
  'problems.record',
  'problems.triage',
  'problems.analyse',
  'problems.deliver',
  'problems.decide',
  'good_practices.view',
  'good_practices.manage',
  'forum.view',
  'forum.manage',
  // system
  'settings.view',
  'settings.manage',
  'features.view',
  'features.manage',
  'config_packages.export',
  'config_packages.import',
  'community_links.manage',
  'integrations.view',
  'integrations.manage',
  'ai_models.view',
  'ai_models.manage',
  'texts.manage',
  'message_templates.manage',
  'document_templates.manage',
  'system_health.view',
  'system_health.manage',
  'ip_allowlist.manage',
  'reports.view',
] as const

const EVERYONE = ['access.view', 'layers.propose']
const TEAMS = ['problems.view', 'good_practices.view', 'forum.view']
const FIELD_TEAM = [...TEAMS, 'problems.record', 'problems.triage']
const RESEARCH_TEAM = [...TEAMS, 'problems.analyse', 'good_practices.manage']
const GENERAL_KINDS = ['announcements.kind_general', 'announcements.kind_event']

const SALES = [
  ...EVERYONE,
  ...FIELD_TEAM,
  'schools.view',
  'users.view',
  'trials.extend',
  'early_access.view',
  'early_access.decide',
  'early_access.invite',
  'payments.record',
  'announcements.write',
  ...GENERAL_KINDS,
  'help_requests.view',
  'reports.view',
]

/** The granted cells per role; every other cell of `abilities` is seeded as not granted. */
const GRANTED: Record<MatrixRole, readonly string[]> = {
  admin: [
    ...EVERYONE,
    'staff.view',
    'staff.manage',
    'staff.reset_2fa',
    'audit.view',
    'access.manage',
    'schools.view',
    'schools.manage',
    'users.view',
    'invitations.manage',
    'trials.manage',
    'regions.review',
    'layers.approve',
    'early_access.view',
    'early_access.decide',
    'early_access.invite',
    'subscriptions.view',
    'subscriptions.manage',
    'payments.view',
    'prices.view',
    'templates.view',
    'catalogs.view',
    'embeds.view',
    'embeds.manage',
    'curriculum.view',
    'announcements.manage',
    'announcements.write',
    'announcements.public',
    ...GENERAL_KINDS,
    'announcements.kind_curriculum',
    'announcements.kind_maintenance',
    'events.manage',
    'stories.manage',
    'legal_pages.manage',
    'help_requests.view',
    'help_requests.manage',
    'support_sessions.view',
    'supervisor_requests.manage',
    'problems.view',
    'problems.record',
    'problems.triage',
    'good_practices.view',
    'forum.view',
    'forum.manage',
    'settings.view',
    'settings.manage',
    'features.view',
    'features.manage',
    'config_packages.export',
    'config_packages.import',
    'community_links.manage',
    'integrations.view',
    'integrations.manage',
    'ai_models.view',
    'ai_models.manage',
    'texts.manage',
    'message_templates.manage',
    'document_templates.manage',
    'system_health.view',
    'ip_allowlist.manage',
    'reports.view',
  ],
  validator: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'layers.approve',
    'templates.view',
    'templates.signoff',
    'catalogs.view',
    'catalogs.signoff',
    'embeds.view',
    'embeds.signoff',
    'curriculum.view',
    'curriculum.signoff',
    'reports.view',
  ],
  content: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'templates.view',
    'templates.prepare',
    'catalogs.view',
    'catalogs.prepare',
    'embeds.view',
    'embeds.prepare',
    'curriculum.view',
    'curriculum.draft',
    'help_requests.view',
    'reports.view',
  ],
  curriculum: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'curriculum.view',
    'curriculum.publish',
    'announcements.write',
    'announcements.kind_curriculum',
    'reports.view',
  ],
  support: [
    ...EVERYONE,
    ...FIELD_TEAM,
    'schools.view',
    'users.view',
    'subscriptions.view',
    'regions.review',
    'announcements.write',
    ...GENERAL_KINDS,
    'help_requests.view',
    'help_requests.manage',
    'support_sessions.start',
    'supervisor_requests.manage',
    'ip_allowlist.manage',
    'reports.view',
  ],
  marketing: [
    ...EVERYONE,
    ...FIELD_TEAM,
    'announcements.write',
    'announcements.public',
    ...GENERAL_KINDS,
    'events.manage',
    'stories.manage',
    'reports.view',
  ],
  sales: SALES,
  regional_lead: [
    ...SALES,
    'layers.approve',
    'subscriptions.view',
    'payments.view',
    'community_links.manage',
  ],
  finance: [
    ...EVERYONE,
    'schools.view',
    'subscriptions.view',
    'subscriptions.manage',
    'trials.manage',
    'payments.view',
    'payments.confirm',
    'invoices.manage',
    'prices.view',
    'ai_models.view',
    'help_requests.view',
    'reports.view',
  ],
  engineer: [
    ...EVERYONE,
    ...TEAMS,
    'problems.deliver',
    'audit.view',
    'prices.view',
    'ai_models.view',
    'integrations.view',
    'embeds.view',
    'announcements.write',
    'announcements.kind_maintenance',
    'help_requests.view',
    'system_health.view',
    'system_health.manage',
    'ip_allowlist.manage',
    'reports.view',
  ],
  researcher: [...EVERYONE, ...RESEARCH_TEAM, 'curriculum.view'],
}

/** The starting matrix as of this migration (RS-74 part c). */
export const ROLE_POWER_SEED = {
  abilities: ABILITIES as readonly string[],
  granted: GRANTED,
}

const quote = (value: string) => `'${value.replaceAll("'", "''")}'`

/**
 * The seed INSERT: one row per matrix role and ability, version 1,
 * no request and no staff member. Existing rows are kept.
 */
export function roleSeedSql() {
  const values = MATRIX_ROLES.flatMap((role) =>
    ABILITIES.map(
      (ability) =>
        `(${quote(role)}, ${quote(ability)}, ${GRANTED[role].includes(ability) ? 'true' : 'false'})`
    )
  )
  return `
    INSERT INTO role_powers (role, ability, granted, version, created_at, updated_at)
    SELECT role, ability, granted, 1, now(), now()
      FROM (VALUES ${values.join(',\n      ')}) AS seed (role, ability, granted)
    ON CONFLICT (role, ability) DO NOTHING
  `
}

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('role_powers', (table) => {
      table.string('role', 20).notNullable()
      table.string('ability', 80).notNullable()
      table.boolean('granted').notNullable()
      table.integer('version').notNullable().defaultTo(1)
      table
        .bigInteger('change_request_id')
        .nullable()
        .references('id')
        .inTable('setting_change_requests')
        .onDelete('SET NULL')
      table
        .bigInteger('updated_by_staff_id')
        .nullable()
        .references('id')
        .inTable('staff_users')
        .onDelete('SET NULL')
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.primary(['role', 'ability'])
    })

    this.schema.raw(`
      ALTER TABLE role_powers
        ADD CONSTRAINT role_powers_not_owner CHECK (role <> 'owner'),
        ADD CONSTRAINT role_powers_role CHECK (
          role IN (${MATRIX_ROLES.map(quote).join(', ')})
        ),
        ADD CONSTRAINT role_powers_ability CHECK (ability ~ '^[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*$'),
        ADD CONSTRAINT role_powers_version CHECK (version >= 1)
    `)

    // One stamp for the whole matrix (§16): readers compare it before they reuse a cached map.
    this.schema.raw(`
      CREATE FUNCTION role_powers_bump() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
      BEGIN
        PERFORM public.config_bump_stamp('powers');
        RETURN NULL;
      END
      $$
    `)
    this.schema.raw(`REVOKE ALL ON FUNCTION role_powers_bump() FROM PUBLIC`)
    this.schema.raw(`
      CREATE TRIGGER role_powers_bump AFTER INSERT OR UPDATE OR DELETE ON role_powers
        FOR EACH STATEMENT EXECUTE FUNCTION role_powers_bump()
    `)
    this.schema.raw(`
      CREATE TRIGGER role_powers_bump_truncate AFTER TRUNCATE ON role_powers
        FOR EACH STATEMENT EXECUTE FUNCTION role_powers_bump()
    `)

    for (const sql of [
      `ALTER TABLE role_powers ENABLE ROW LEVEL SECURITY`,
      ...staffPolicy('role_powers'),
      `REVOKE ALL ON role_powers FROM ${APP_ROLE}`,
      `GRANT SELECT, INSERT, UPDATE, DELETE ON role_powers TO ${STAFF_ROLE}`,
    ]) {
      this.schema.raw(sql)
    }

    this.schema.raw(roleSeedSql())
  }

  async down() {
    for (const sql of dropRls('role_powers')) this.schema.raw(sql)
    this.schema.raw(`DROP TRIGGER IF EXISTS role_powers_bump_truncate ON role_powers`)
    this.schema.raw(`DROP TRIGGER IF EXISTS role_powers_bump ON role_powers`)
    this.schema.dropTable('role_powers')
    this.schema.raw(`DROP FUNCTION IF EXISTS role_powers_bump()`)
    this.schema.raw(`DELETE FROM config_stamps WHERE scope_key = 'powers'`)
  }
}
