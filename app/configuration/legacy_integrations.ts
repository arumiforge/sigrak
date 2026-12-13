import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { APP_ROLE, STAFF_READ_ROLE, STAFF_ROLE } from '#tenancy/database_roles'
import { purposeModelsKey } from './registry/ai.js'
import { registry } from './registry.js'
import { secretValues } from './secrets.js'
import { hasSecret, isEmptySecret, isValidValue, type SettingValue } from './types.js'

/**
 * Folding `integration_settings` and `ai_purpose_models` into
 * `setting_values` (RS-73 part c; configuration-model.md §5). Called
 * by the part c migrations, which run on the owner connection with the
 * app booted, so the app key is there to decrypt and re-encrypt.
 *
 * - `copyLegacyIntegrations`: each integration payload (one object,
 *   encrypted with purpose `integration:<key>`) becomes one global row
 *   per field; a secret, or a key list holding one, is re-encrypted
 *   into `value_encrypted`. Empty fields are skipped (absence means the
 *   default). The single `geminiKey` of R2-03 becomes the first Gemini
 *   test key. Each `ai_purpose_models` row becomes
 *   `ai.purpose.<purpose>.models`. `ON CONFLICT DO NOTHING`, so running
 *   it again changes nothing and never overwrites a newer value.
 * - `copyLegacyIntegrationsLogged`: the same, with its report logged
 *   (key names only); what it could not copy never fails the migration.
 * - `secretColumnGrants`: the app role and the read-only staff role read
 *   every column of `setting_values` and `setting_change_items` but the
 *   encrypted one; the staff role reads them all. The grant is a
 *   snapshot of the columns that exist when it runs: a migration that
 *   adds a column to either table must also
 *   `GRANT SELECT (<column>) ON <table> TO sigrak_app, sigrak_staff_readonly`,
 *   or those roles cannot read it (the grants test checks this).
 * - `legacyTablesReadOnly`: the old tables are kept, unwritten, for one
 *   release (dropped in part f).
 */

/** Where each field of a legacy payload goes. */
export const LEGACY_FIELDS: Record<string, Record<string, string>> = {
  mail: {
    host: 'mail.smtp.host',
    port: 'mail.smtp.port',
    security: 'mail.smtp.security',
    username: 'mail.smtp.username',
    password: 'mail.smtp.password',
    fromAddress: 'mail.from_address',
    fromName: 'mail.from_name',
  },
  chatbot: { baseUrl: 'chatbot.base_url', model: 'chatbot.model', keys: 'chatbot.keys' },
  storage: {
    endpoint: 'storage.public.s3.endpoint',
    region: 'storage.public.s3.region',
    bucket: 'storage.public.s3.bucket',
    accessKeyId: 'storage.public.s3.access_key_id',
    secretAccessKey: 'storage.public.s3.secret_access_key',
  },
  ai_team_key: { keys: 'ai.team_keys' },
  turnstile: {
    enabled: 'turnstile.enabled',
    siteKey: 'turnstile.site_key',
    secretKey: 'turnstile.secret_key',
  },
}

/** The id the single R2-03 Gemini key was shown with, kept so the page's links stay. */
export const LEGACY_GEMINI_KEY_ID = '00000000-0000-4000-8000-000000000000'

type Payload = Record<string, unknown>

/** The test keys of a legacy `ai_team_key` payload, `geminiKey` read as the first Gemini key. */
export function legacyTeamKeys(payload: Payload): SettingValue[] {
  const keys = Array.isArray(payload.keys)
    ? (payload.keys as Payload[])
    : typeof payload.geminiKey === 'string' && payload.geminiKey !== ''
      ? [
          {
            id: LEGACY_GEMINI_KEY_ID,
            provider: 'gemini',
            label: 'Gemini',
            secret: payload.geminiKey,
            baseUrl: null,
            addedAt: new Date(0).toISOString(),
          },
        ]
      : []
  return keys.map((key) => ({
    id: String(key.id ?? ''),
    provider: String(key.provider ?? ''),
    label: String(key.label ?? ''),
    secret: String(key.secret ?? ''),
    baseUrl: typeof key.baseUrl === 'string' ? key.baseUrl : '',
    addedAt: String(key.addedAt ?? ''),
  }))
}

function legacyChatbotKeys(value: unknown): SettingValue[] {
  if (!Array.isArray(value)) return []
  return (value as Payload[]).map((key) => ({
    id: String(key.id ?? ''),
    label: String(key.label ?? ''),
    secret: String(key.secret ?? ''),
    addedAt: String(key.addedAt ?? ''),
  }))
}

/** The setting values of one legacy payload, empty fields left out. */
export function legacyValues(integration: string, payload: Payload) {
  const fields = LEGACY_FIELDS[integration]
  if (!fields) return []
  const out: { key: string; value: SettingValue }[] = []
  for (const [field, key] of Object.entries(fields)) {
    let value = payload[field] as SettingValue | undefined
    if (key === 'ai.team_keys') value = legacyTeamKeys(payload)
    if (key === 'chatbot.keys') value = legacyChatbotKeys(value)
    if (value === undefined || isEmptySecret(value)) continue
    out.push({ key, value })
  }
  return out
}

async function tableExists(client: QueryClientContract, table: string) {
  const result = await client.rawQuery(`SELECT to_regclass(?) AS name`, [`public.${table}`])
  return Boolean(result.rows[0]?.name)
}

interface LegacyRow {
  updated_by_staff_id: number | null
  created_at: Date
  updated_at: Date
}

async function insertGlobal(
  client: QueryClientContract,
  key: string,
  value: SettingValue,
  row: LegacyRow
) {
  const secret = hasSecret(registry.get(key).type)
  const result = await client.rawQuery(
    `INSERT INTO setting_values (key, level, value, value_encrypted, updated_by_staff_id,
       created_at, updated_at)
     VALUES (?, 'global', ?::jsonb, ?, ?, ?, ?)
     ON CONFLICT DO NOTHING`,
    [
      key,
      secret ? null : JSON.stringify(value),
      secret ? secretValues.seal(key, { level: 'global' }, value) : null,
      row.updated_by_staff_id,
      row.created_at,
      row.updated_at,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number | Date)[]
  )
  return Number(result.rowCount ?? 0)
}

export interface CopyReport {
  /** Rows written now. */
  copied: number
  /** Fields not copied: no registry entry or a value that does not fit its type. */
  skipped: string[]
  /** Payloads the app key could not decrypt. */
  unreadable: string[]
}

/** Copies the legacy integration and AI model values in; idempotent. */
export async function copyLegacyIntegrations(client: QueryClientContract): Promise<CopyReport> {
  const report: CopyReport = { copied: 0, skipped: [], unreadable: [] }

  if (await tableExists(client, 'integration_settings')) {
    const rows = (await client
      .from('integration_settings')
      .select('key', 'payload', 'updated_by_staff_id', 'created_at', 'updated_at')
      .orderBy('key')) as (LegacyRow & { key: string; payload: string })[]
    for (const row of rows) {
      const payload = encryption.decrypt<Payload>(row.payload, `integration:${row.key}`)
      if (!payload || typeof payload !== 'object') {
        report.unreadable.push(row.key)
        continue
      }
      for (const { key, value } of legacyValues(row.key, payload)) {
        if (!registry.has(key) || !isValidValue(registry.get(key).type, value)) {
          report.skipped.push(key)
          continue
        }
        report.copied += await insertGlobal(client, key, value, row)
      }
    }
  }

  if (await tableExists(client, 'ai_purpose_models')) {
    const rows = (await client
      .from('ai_purpose_models')
      .select('purpose', 'models', 'updated_by_staff_id', 'created_at', 'updated_at')
      .orderBy('purpose')) as (LegacyRow & { purpose: string; models: string[] })[]
    for (const row of rows) {
      const key = purposeModelsKey(row.purpose)
      const models = [...(row.models ?? [])]
      if (!registry.has(key) || !isValidValue(registry.get(key).type, models)) {
        report.skipped.push(key)
        continue
      }
      report.copied += await insertGlobal(client, key, models, row)
    }
  }
  return report
}

/**
 * Logs a copy report: key names and counts only, never a value. What
 * was skipped is a warning and what could not be decrypted an error;
 * neither throws, so the migration goes on and the defaults apply.
 */
export function logCopyReport(report: CopyReport) {
  logger.info({ copied: report.copied }, 'Legacy integration settings copied')
  if (report.skipped.length > 0) {
    logger.warn(
      { keys: report.skipped },
      'Legacy integration settings skipped (no entry or wrong type)'
    )
  }
  if (report.unreadable.length > 0) {
    logger.error(
      { keys: report.unreadable },
      'Legacy integration settings could not be decrypted; set them again in the console'
    )
  }
  return report
}

/** `copyLegacyIntegrations` with its report logged, for the part c migration. */
export async function copyLegacyIntegrationsLogged(client: QueryClientContract) {
  return logCopyReport(await copyLegacyIntegrations(client))
}

/** Tables with an encrypted column only the staff role may read, and that column. */
export const SECRET_COLUMNS = [
  ['setting_values', 'value_encrypted'],
  ['setting_change_items', 'new_value_encrypted'],
] as const

/**
 * Column grants for the encrypted columns. The staff role is a member
 * of the app role, so it gets its own table-wide SELECT; the read-only
 * staff role is not, and gets the same column list as the app role.
 * Writes keep their table grants: the app role still inserts and
 * updates its own school and user rows (RLS), without reading a secret.
 */
export function secretColumnGrants(): string[] {
  return SECRET_COLUMNS.map(
    ([table, column]) => `
    DO $$
    DECLARE
      readable text;
    BEGIN
      SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO readable
        FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = '${table}' AND column_name <> '${column}';
      REVOKE SELECT ON ${table} FROM ${APP_ROLE}, ${STAFF_READ_ROLE};
      EXECUTE format('GRANT SELECT (%s) ON ${table} TO ${APP_ROLE}, ${STAFF_READ_ROLE}', readable);
      GRANT SELECT ON ${table} TO ${STAFF_ROLE};
    END $$`
  )
}

/**
 * Undoes `secretColumnGrants` (table-wide SELECT again). The stored
 * secrets go first: rows holding an encrypted value are deleted and
 * proposed encrypted values wiped, so no ciphertext becomes readable to
 * the app role. Rolling back therefore deletes every stored secret
 * (SMTP password, chatbot and AI test keys, storage and Turnstile
 * secrets); they must be entered again. Migrations are forward-only
 * (D-085): this exists for a broken deploy, not a routine step.
 */
export function secretColumnGrantsDown(): string[] {
  return [
    'DELETE FROM setting_values WHERE value_encrypted IS NOT NULL',
    'UPDATE setting_change_items SET new_value_encrypted = NULL WHERE new_value_encrypted IS NOT NULL',
    ...SECRET_COLUMNS.flatMap(([table]) => [
      `REVOKE SELECT ON ${table} FROM ${APP_ROLE}, ${STAFF_READ_ROLE}, ${STAFF_ROLE}`,
      `GRANT SELECT ON ${table} TO ${APP_ROLE}, ${STAFF_READ_ROLE}`,
    ]),
  ]
}

export const LEGACY_TABLES = ['integration_settings', 'ai_purpose_models'] as const

/** The old tables stay readable for one release; nobody writes them (part f drops them). */
export function legacyTablesReadOnly(): string[] {
  return LEGACY_TABLES.map(
    (table) => `REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ${table} FROM ${APP_ROLE}`
  )
}

export function legacyTablesReadOnlyDown(): string[] {
  return LEGACY_TABLES.map((table) => `GRANT INSERT, UPDATE, DELETE ON ${table} TO ${APP_ROLE}`)
}
