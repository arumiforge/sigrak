import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import env from '#start/env'
import type StaffUser from '#models/staff_user'
import { logStaffActivity } from '#accounts/activity_log'
import {
  applySchoolScope,
  hasRole,
  loadStaffAccess,
  regionScopeOf,
  schoolScopeOf,
  staffCan,
} from '#staff/access'
import { isStaffAbility, type StaffAbility } from '#staff/abilities'
import { defaultHas } from '#staff/powers'
import type { StaffRole } from '#staff/roles'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { packageItemRefusals, type AnyChangeInput, type Refusal, type Target } from './changes.js'
import { TARGET_KINDS, type FeatureEntry, type TargetKind } from './features/entries.js'
import { featureRegistry } from './features/registry.js'
import {
  REGION_TARGET_LEVELS,
  type FeatureChangeInput,
  type FeatureTarget,
  type FeatureTargetView,
} from './features/targets.js'
import { registry } from './registry.js'
import { parseRolePowerKey, rolePowerInput, rolePowerKey, storedRolePowers } from './role_powers.js'
import { levelOf } from './resolve.js'
import { defaultTextOf, hashOf, isTextKeyShape, textOverridesOf } from './texts.js'
import { defaultHashOf, TEMPLATE_KEY_SHAPE, templateRegistry } from './templates/registry.js'
import { nationalTemplates } from './templates/store.js'
import { hasSecret, type SettingEntry, type SettingValue } from './types.js'

/**
 * Paket pengaturan (RS-73 part f, D-567, D-575;
 * docs/drafts/configuration-model.md §12).
 *
 * Export (never on production): the staff member picks stored values at
 * Global, Wilayah and school level. A value travels only when its entry
 * is in the registry, holds no secret, has no env name and is not
 * server-specific (mail, the public bucket); person-level
 * rows never travel. Scopes travel as stable codes (the Kemendagri code
 * of a region, a school's NPSN). The file:
 *
 *   { format_version: 1, source_env, created_at, items, checksum, signature }
 *
 * `checksum` is the hex SHA-256 of the canonical JSON of `items` (keys
 * sorted at every depth); `signature` the hex HMAC-SHA256 under
 * `CONFIG_PACKAGE_KEY` of the canonical `{ format_version, source_env,
 * created_at, checksum }`. Both are compared in constant time, the
 * signature first: the items are hashed only for a file signed with
 * this key, and only after a non-recursive check that they nest at most
 * `MAX_PACKAGE_DEPTH` levels.
 *
 * Import: a file over 1 MB or 500 items, another format version, bad
 * JSON, a changed file or another key is refused as a whole. Each item
 * is then checked like a hand-made change by the importer
 * (`packageItemRefusals`); a skipped item is listed with its reason,
 * never guessed. What remains becomes one usulan (origin `package`)
 * through the Ringkasan perubahan, which always needs Pemilik (Pemilik's
 * own import with a fresh code). Nothing applies before that.
 *
 * `locked_above` is judged against what production holds now: an item
 * under a lock stored above its target here is skipped, even when the
 * same package carries a higher item that would lift or change that
 * lock. The package's own items are not applied first; such an item
 * can be imported again once the higher change has applied (D-575).
 *
 * Both directions are kept in `setting_packages` (staff only) and the
 * staff log (subject `package`, keys and counts, never values). An
 * import row keeps only the items that may travel on this server
 * (`travels`); unknown, secret, env-backed, server-specific and person-level items are
 * listed as skipped by key and their values are never stored.
 *
 * Switch targets (RS-74 part b, D-577) travel in the same file, format
 * version 1: an item with `subject: 'feature'` holds the feature key,
 * the target (`kind` and `ref` as a stable code: plan code, level code,
 * Kemendagri region code, NPSN; null for global and rollout), `state`
 * (on/off, null for a rollout), `percent` (only a rollout), `locked`
 * and `base_version`. An item without `subject` is a setting. A switch
 * with an env name never travels (D-575). Import checks a switch item
 * like a hand-made switch change, and skips one whose target has an
 * open usulan (`already_open`).
 *
 * Role powers (RS-74 part c, D-578) travel too: an item with `subject:
 * 'role_power'` holds `key` `<role>:<ability>`, `value` (granted or
 * not) and `base_version`. Only cells that differ from the code matrix
 * are offered for export. Import checks them like a hand-made change on
 * the Peran page (unknown role or ability, the Pemilik column, a role
 * the importer holds, no `access.manage`, an open usulan, no change).
 *
 * Global texts (D-583) travel as `subject: 'text'` with `key`, `value`,
 * `default_hash` (the hex SHA-256 of the lang-file text it was written
 * against) and `base_version`; the level is always Global. School terms
 * never travel. An imported text whose default differs from this
 * server's is skipped (`default_changed`); otherwise it is checked like
 * a hand-made change on Teks dan istilah.
 *
 * Nasional message templates (D-585) travel as `subject: 'template'`
 * with `key`, `body` (the channel's shape), `default_hash` (the hex
 * SHA-256 of the code default it was written for) and `base_version`;
 * the level is always Nasional, Wilayah versions never travel. As for
 * texts, an imported template whose default differs from this server's
 * is skipped (`default_changed`); otherwise it is checked like a change
 * on Templat. A version flagged "Bawaan berubah" is not offered.
 *
 * Export checks each entry's own view power (D-578): a setting its
 * group's (`settings.view`; `integrations.view`, `ai_models.view` for
 * those entries; `features.view` for `site.*`), a switch
 * `features.view`, a role power `access.view`, a text `settings.view`
 * or `texts.manage`, a template `settings.view` or
 * `message_templates.manage`.
 */

export const PACKAGE_FORMAT_VERSION = 1
export const MAX_PACKAGE_BYTES = 1024 * 1024
export const MAX_PACKAGE_ITEMS = 500
/**
 * The deepest nesting `items` may have, the items array counting as
 * level 1 and each item as level 2 (a value may nest 30 levels).
 */
export const MAX_PACKAGE_DEPTH = 32
/** A shorter `CONFIG_PACKAGE_KEY` is treated as none (D-575). */
export const MIN_PACKAGE_KEY_LENGTH = 32

export const PACKAGE_LEVELS = ['global', 'province', 'regency', 'district', 'school'] as const
export type PackageLevel = (typeof PACKAGE_LEVELS)[number]

export interface PackageItem {
  key: string
  level: PackageLevel
  /** Kemendagri code (region levels), NPSN (school), null (global). */
  scope: string | null
  value: SettingValue
  locked: boolean
  /** The row's version on the exporting server. */
  base_version: number
}

/** A switch target in a package (D-577). */
export interface FeaturePackageItem {
  subject: 'feature'
  key: string
  target: { kind: TargetKind; ref: string | null }
  state: 'on' | 'off' | null
  percent: number | null
  locked: boolean
  base_version: number
}

/** A cell of the Peran matrix in a package (D-578). */
export interface RolePowerPackageItem {
  subject: 'role_power'
  /** `<role>:<ability>`. */
  key: string
  value: boolean
  base_version: number
}

/** A Global text override in a package (D-583). */
export interface TextPackageItem {
  subject: 'text'
  key: string
  value: string
  /** Hex SHA-256 of the lang-file text on the exporting server. */
  default_hash: string
  base_version: number
}

/** A Nasional message template version in a package (D-585). */
export interface TemplatePackageItem {
  subject: 'template'
  key: string
  /** The channel's body shape (`templates/body.ts`), judged on import. */
  body: Record<string, unknown>
  /** Hex SHA-256 of the code default on the exporting server. */
  default_hash: string
  base_version: number
}

/**
 * A staff scope (D-580) in a file. It never travels: no export writes
 * one, and an import skips it as `unknown_key` (its other fields are not
 * read).
 */
export interface StaffScopePackageItem {
  subject: 'staff_scope'
  key: string
}

/**
 * A school's own role power (D-690) in a file: like a staff scope it
 * never travels, so an import skips it as `unknown_key`.
 */
export interface SchoolRolePowerPackageItem {
  subject: 'school_role_power'
  key: string
}

export type AnyPackageItem =
  | PackageItem
  | FeaturePackageItem
  | RolePowerPackageItem
  | TextPackageItem
  | TemplatePackageItem
  | StaffScopePackageItem
  | SchoolRolePowerPackageItem

export function isFeaturePackageItem(item: AnyPackageItem): item is FeaturePackageItem {
  return (item as { subject?: unknown }).subject === 'feature'
}

export function isRolePowerPackageItem(item: AnyPackageItem): item is RolePowerPackageItem {
  return (item as { subject?: unknown }).subject === 'role_power'
}

export function isTextPackageItem(item: AnyPackageItem): item is TextPackageItem {
  return (item as { subject?: unknown }).subject === 'text'
}

export function isTemplatePackageItem(item: AnyPackageItem): item is TemplatePackageItem {
  return (item as { subject?: unknown }).subject === 'template'
}

/** An item kind that never travels: a staff scope (D-580) or a school's role power (D-690). */
function neverTravels(
  item: AnyPackageItem
): item is StaffScopePackageItem | SchoolRolePowerPackageItem {
  const { subject } = item as { subject?: unknown }
  return subject === 'staff_scope' || subject === 'school_role_power'
}

/** A setting item (no `subject`). */
function isSettingPackageItem(item: AnyPackageItem): item is PackageItem {
  return !('subject' in item)
}

export interface PackageFile {
  format_version: number
  source_env: string
  created_at: string
  items: AnyPackageItem[]
  checksum: string
  signature: string
}

export const PACKAGE_ERRORS = [
  'production',
  'no_key',
  'no_power',
  'bad_file',
  'bad_signature',
  'wrong_format_version',
  'too_large',
  'too_many_items',
  'nothing_to_import',
  'nothing_selected',
] as const
export type PackageError = (typeof PACKAGE_ERRORS)[number]

/** A refused export or import; the page shows `setting_packages.messages.<code>`. */
export class PackageRefusedException extends Exception {
  static status = 422
  static code = 'E_PACKAGE_REFUSED'

  constructor(readonly reason: PackageError) {
    super(`Setting package refused: ${reason}`)
  }
}

/**
 * Why an import skips an item: `not_portable` for an entry that may not
 * travel (secret, env name, person level, a level the entry does not
 * take), `no_right` when the importer may not change it (Pemilik only,
 * no power, outside their area).
 */
export const SKIP_REASONS = [
  'unknown_key',
  'not_portable',
  'no_right',
  'scope_not_found',
  'invalid_value',
  'no_change',
  'locked_above',
  'already_open',
  /** A text or template whose default differs on this server (D-583, D-585). */
  'default_changed',
] as const
export type SkipReason = (typeof SKIP_REASONS)[number]

export interface SkippedItem {
  key: string
  scopeCode: string | null
  /** A setting's level, or a switch target's kind (`global`, `plan`, `level`, `region`, `school`, `rollout`). */
  scopeLevel: string
  reason: SkipReason
  /** A switch item (D-577), a role power (D-578), a text (D-583) or a template (D-585); absent for a setting. */
  subject?: 'feature' | 'role_power' | 'text' | 'template'
  /** A role-power item's Peran cell; null when its key names no known cell. Only with `subject: 'role_power'`. */
  rolePower?: { role: StaffRole; ability: StaffAbility } | null
}

/* ----------------------------------------------------------------------
 * Environment and key
 * -------------------------------------------------------------------- */

/** Production or staging on the servers; NODE_ENV where APP_ENV is unset. */
export function currentEnvironment(): string {
  return env.get('APP_ENV') ?? env.get('NODE_ENV')
}

export function exportForbiddenHere() {
  return currentEnvironment() === 'production'
}

/** The signing key, or null when unset, empty or shorter than 32 characters. */
export function packageKey(): string | null {
  const raw = env.get('CONFIG_PACKAGE_KEY') as unknown
  const value =
    typeof raw === 'string'
      ? raw
      : raw && typeof (raw as { release?: unknown }).release === 'function'
        ? String((raw as { release: () => unknown }).release())
        : ''
  return value.length >= MIN_PACKAGE_KEY_LENGTH ? value : null
}

/* ----------------------------------------------------------------------
 * Canonical form, checksum and signature
 * -------------------------------------------------------------------- */

/** JSON with the keys of every object sorted, no spaces: the same bytes on both servers. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export function checksumOf(items: unknown[]) {
  return createHash('sha256').update(canonicalJson(items)).digest('hex')
}

export function signatureOf(
  header: Pick<PackageFile, 'format_version' | 'source_env' | 'created_at' | 'checksum'>,
  key: string
) {
  return createHmac('sha256', key)
    .update(
      canonicalJson({
        format_version: header.format_version,
        source_env: header.source_env,
        created_at: header.created_at,
        checksum: header.checksum,
      })
    )
    .digest('hex')
}

const HEX64 = /^[0-9a-f]{64}$/

function sameHex(a: string, b: string) {
  return HEX64.test(a) && HEX64.test(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

/** A signed package of `items` made now on this server. */
export function signPackage(items: AnyPackageItem[], key: string, now = new Date()): PackageFile {
  const header = {
    format_version: PACKAGE_FORMAT_VERSION,
    source_env: currentEnvironment(),
    created_at: now.toISOString(),
    checksum: checksumOf(items),
  }
  return { ...header, items, signature: signatureOf(header, key) }
}

/* ----------------------------------------------------------------------
 * Reading a file (strict: anything unexpected refuses it whole)
 * -------------------------------------------------------------------- */

const FILE_FIELDS = [
  'format_version',
  'source_env',
  'created_at',
  'items',
  'checksum',
  'signature',
].sort()
const ITEM_FIELDS = ['key', 'level', 'scope', 'value', 'locked', 'base_version'].sort()
const FEATURE_ITEM_FIELDS = [
  'subject',
  'key',
  'target',
  'state',
  'percent',
  'locked',
  'base_version',
].sort()
const ROLE_POWER_ITEM_FIELDS = ['subject', 'key', 'value', 'base_version'].sort()
const TEXT_ITEM_FIELDS = ['subject', 'key', 'value', 'default_hash', 'base_version'].sort()
const TEMPLATE_ITEM_FIELDS = ['subject', 'key', 'body', 'default_hash', 'base_version'].sort()
/** The longest text a file may carry; the copy checks cap it at 2,000 on import. */
const MAX_PACKAGE_TEXT = 20_000
const ROLE_POWER_KEY = /^[a-z_]{1,20}:[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/
const TARGET_FIELDS = ['kind', 'ref'].sort()
const SCOPE_CODE = /^[0-9A-Za-z.]{1,20}$/

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const hasExactly = (record: Record<string, unknown>, fields: string[]) =>
  canonicalJson(Object.keys(record).sort()) === canonicalJson(fields)

/**
 * The deepest nesting in `value`, counting `value` itself as level 1;
 * stops as soon as it passes `limit`. Iterative, so a file nested
 * hundreds of thousands of levels deep cannot overflow the stack.
 */
function depthExceeds(value: unknown, limit: number) {
  const stack: [unknown, number][] = [[value, 1]]
  while (stack.length > 0) {
    const [current, depth] = stack.pop()!
    if (current === null || typeof current !== 'object') continue
    if (depth > limit) return true
    const children = Array.isArray(current) ? current : Object.values(current)
    for (const child of children) {
      if (child !== null && typeof child === 'object') stack.push([child, depth + 1])
    }
  }
  return false
}

/**
 * The verified package in `raw`, or a refusal: `too_large`, `bad_file`
 * (not JSON, not this shape, nested deeper than `MAX_PACKAGE_DEPTH`),
 * `wrong_format_version`, `too_many_items`, `bad_signature` (a changed
 * file or another key).
 *
 * Order matters: the shape and the nesting depth are checked first
 * (both cheap and non-recursive), then the HMAC over the header (which
 * holds the claimed checksum), and only a file signed with this key has
 * its items hashed and compared with that checksum.
 */
export function readPackage(raw: Buffer | string, key: string): PackageFile {
  const size = typeof raw === 'string' ? Buffer.byteLength(raw) : raw.length
  if (size > MAX_PACKAGE_BYTES) throw new PackageRefusedException('too_large')
  let parsed: unknown
  try {
    parsed = JSON.parse(typeof raw === 'string' ? raw : raw.toString('utf8'))
  } catch {
    throw new PackageRefusedException('bad_file')
  }
  if (!isRecord(parsed) || typeof parsed.format_version !== 'number') {
    throw new PackageRefusedException('bad_file')
  }
  if (parsed.format_version !== PACKAGE_FORMAT_VERSION) {
    throw new PackageRefusedException('wrong_format_version')
  }
  if (!hasExactly(parsed, FILE_FIELDS) || !Array.isArray(parsed.items)) {
    throw new PackageRefusedException('bad_file')
  }
  if (parsed.items.length > MAX_PACKAGE_ITEMS) {
    throw new PackageRefusedException('too_many_items')
  }
  const { source_env: sourceEnv, created_at: createdAt, checksum, signature } = parsed
  if (
    typeof sourceEnv !== 'string' ||
    !/^[a-z]{1,20}$/.test(sourceEnv) ||
    typeof createdAt !== 'string' ||
    createdAt.length > 40 ||
    Number.isNaN(Date.parse(createdAt)) ||
    typeof checksum !== 'string' ||
    typeof signature !== 'string'
  ) {
    throw new PackageRefusedException('bad_file')
  }
  // Before any recursive walk (canonicalJson): a deep file is refused, not a stack overflow.
  if (depthExceeds(parsed.items, MAX_PACKAGE_DEPTH)) throw new PackageRefusedException('bad_file')
  const file = parsed as unknown as PackageFile
  // The signature covers the header with the claimed checksum: check it before hashing items.
  if (!sameHex(signatureOf(file, key), signature)) {
    throw new PackageRefusedException('bad_signature')
  }
  let actual: string
  try {
    actual = checksumOf(file.items)
  } catch (error) {
    if (error instanceof RangeError) throw new PackageRefusedException('bad_file')
    throw error
  }
  if (!sameHex(actual, checksum)) throw new PackageRefusedException('bad_signature')
  // Signed by a server holding the key; still read strictly.
  const seen = new Set<string>()
  for (const item of file.items as unknown[]) {
    if (isRecord(item) && item.subject === 'role_power') {
      if (!isRolePowerItem(item)) throw new PackageRefusedException('bad_file')
      const id = canonicalJson(['role_power', item.key])
      if (seen.has(id)) throw new PackageRefusedException('bad_file')
      seen.add(id)
      continue
    }
    if (isRecord(item) && item.subject === 'text') {
      if (!isTextItem(item)) throw new PackageRefusedException('bad_file')
      const id = canonicalJson(['text', item.key])
      if (seen.has(id)) throw new PackageRefusedException('bad_file')
      seen.add(id)
      continue
    }
    if (isRecord(item) && item.subject === 'template') {
      if (!isTemplateItem(item)) throw new PackageRefusedException('bad_file')
      const id = canonicalJson(['template', item.key])
      if (seen.has(id)) throw new PackageRefusedException('bad_file')
      seen.add(id)
      continue
    }
    if (
      isRecord(item) &&
      (item.subject === 'staff_scope' || item.subject === 'school_role_power')
    ) {
      // Never imported (D-580, D-690); only its key is read, for the skipped list.
      if (typeof item.key !== 'string' || item.key.length === 0 || item.key.length > 120) {
        throw new PackageRefusedException('bad_file')
      }
      continue
    }
    if (isRecord(item) && 'subject' in item) {
      if (!isFeatureItem(item)) throw new PackageRefusedException('bad_file')
      const id = canonicalJson(['feature', item.key, item.target.kind, item.target.ref])
      if (seen.has(id)) throw new PackageRefusedException('bad_file')
      seen.add(id)
      continue
    }
    if (
      !isRecord(item) ||
      !hasExactly(item, ITEM_FIELDS) ||
      typeof item.key !== 'string' ||
      item.key.length === 0 ||
      item.key.length > 120 ||
      typeof item.level !== 'string' ||
      item.level.length > 20 ||
      !(item.scope === null || (typeof item.scope === 'string' && SCOPE_CODE.test(item.scope))) ||
      typeof item.locked !== 'boolean' ||
      !Number.isSafeInteger(item.base_version) ||
      (item.base_version as number) < 0
    ) {
      throw new PackageRefusedException('bad_file')
    }
    const id = canonicalJson([item.key, item.level, item.scope])
    if (seen.has(id)) throw new PackageRefusedException('bad_file')
    seen.add(id)
  }
  return file
}

/** The strict shape of a role-power item (the role and ability are judged on import). */
function isRolePowerItem(
  item: Record<string, unknown>
): item is Record<string, unknown> & RolePowerPackageItem {
  return (
    hasExactly(item, ROLE_POWER_ITEM_FIELDS) &&
    item.subject === 'role_power' &&
    typeof item.key === 'string' &&
    item.key.length <= 120 &&
    ROLE_POWER_KEY.test(item.key) &&
    typeof item.value === 'boolean' &&
    Number.isSafeInteger(item.base_version) &&
    (item.base_version as number) >= 0
  )
}

/** The strict shape of a text item (the key and text are judged on import). */
function isTextItem(
  item: Record<string, unknown>
): item is Record<string, unknown> & TextPackageItem {
  return (
    hasExactly(item, TEXT_ITEM_FIELDS) &&
    item.subject === 'text' &&
    isTextKeyShape(item.key) &&
    typeof item.value === 'string' &&
    item.value.length <= MAX_PACKAGE_TEXT &&
    typeof item.default_hash === 'string' &&
    /^[0-9a-f]{64}$/.test(item.default_hash) &&
    Number.isSafeInteger(item.base_version) &&
    (item.base_version as number) >= 0
  )
}

/** The strict shape of a template item (the key and body are judged on import). */
function isTemplateItem(
  item: Record<string, unknown>
): item is Record<string, unknown> & TemplatePackageItem {
  return (
    hasExactly(item, TEMPLATE_ITEM_FIELDS) &&
    item.subject === 'template' &&
    typeof item.key === 'string' &&
    item.key.length <= 120 &&
    TEMPLATE_KEY_SHAPE.test(item.key) &&
    isRecord(item.body) &&
    typeof item.default_hash === 'string' &&
    HEX64.test(item.default_hash) &&
    Number.isSafeInteger(item.base_version) &&
    (item.base_version as number) >= 0
  )
}

/** The strict shape of a switch item (values are judged on import). */
function isFeatureItem(
  item: Record<string, unknown>
): item is Record<string, unknown> & FeaturePackageItem {
  const target = item.target
  return (
    hasExactly(item, FEATURE_ITEM_FIELDS) &&
    item.subject === 'feature' &&
    typeof item.key === 'string' &&
    item.key.length > 0 &&
    item.key.length <= 120 &&
    isRecord(target) &&
    hasExactly(target, TARGET_FIELDS) &&
    typeof target.kind === 'string' &&
    (TARGET_KINDS as readonly string[]).includes(target.kind) &&
    (target.ref === null || (typeof target.ref === 'string' && SCOPE_CODE.test(target.ref))) &&
    (item.state === null || item.state === 'on' || item.state === 'off') &&
    (item.percent === null || Number.isSafeInteger(item.percent)) &&
    typeof item.locked === 'boolean' &&
    Number.isSafeInteger(item.base_version) &&
    (item.base_version as number) >= 0
  )
}

/* ----------------------------------------------------------------------
 * What travels
 * -------------------------------------------------------------------- */

/**
 * Whether values of `entry` at `level` may travel (D-575): no secret,
 * no env name, not server-specific (mail, the public bucket), and a
 * level the entry takes (person level never).
 */
export function travels(entry: SettingEntry, level: string) {
  if (hasSecret(entry.type) || entry.env || entry.serverSpecific) return false
  if (!(PACKAGE_LEVELS as readonly string[]).includes(level)) return false
  return entry.levels.includes(levelOf(level as PackageLevel))
}

/**
 * Whether targets of a switch of this kind may travel (D-575, D-577): no
 * env name (server-specific) and a kind the switch takes.
 */
export function featureTravels(entry: FeatureEntry, kind: string) {
  if (entry.env || entry.envOff) return false
  return (entry.targets as readonly string[]).includes(kind)
}

/** A registered switch whose targets of `kind` may travel, else null. */
function travellingFeature(key: string, kind: string) {
  if (!featureRegistry.has(key)) return null
  const entry = featureRegistry.get(key)
  return featureTravels(entry, kind) ? entry : null
}

interface StoredRow {
  id: number | string
  key: string
  level: PackageLevel
  value: SettingValue
  locked: boolean
  version: number
  region_code: string | null
  region_name: string | null
  npsn: string | null
  school_name: string | null
}

export interface ExportableValue {
  /** A setting row's id, or `f<id>` for a switch target (D-577). */
  id: string
  key: string
  /** A setting's level; for a switch, the level its target is kept at (Global for plan, level and rollout). */
  scopeLevel: PackageLevel
  scopeName: string | null
  scopeCode: string | null
  valuePreview: string
  locked: boolean
  subject: 'setting' | 'feature' | 'role_power' | 'text' | 'template'
  /** A switch target (kind, ref as stored, region or school name); null otherwise. */
  featureTarget: FeatureTargetView | null
  /** A Peran cell (D-578); null otherwise. */
  rolePower: { role: StaffRole; ability: StaffAbility } | null
}

const PREVIEW_LENGTH = 120

function previewOf(value: SettingValue) {
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH - 1)}…` : text
}

const LEVEL_ORDER: Record<PackageLevel, number> = {
  global: 0,
  province: 1,
  regency: 2,
  district: 3,
  school: 4,
}

/**
 * The stored values that may travel, optionally only `ids`. A non-Pemilik
 * sees school and region values within the export power's area, as on
 * Riwayat versi; a school without an NPSN or a region without its code
 * has no stable code and stays out.
 */
async function storedValues(client: QueryClientContract, staff: StaffUser, ids?: string[]) {
  const query = client
    .from('setting_values as v')
    .leftJoin('regions as rg', 'rg.id', 'v.region_id')
    .leftJoin('schools as sc', 'sc.id', 'v.school_id')
    .whereIn('v.level', [...PACKAGE_LEVELS])
    .whereNotNull('v.value')
    .whereNull('v.user_id')
    .whereNull('v.staff_user_id')
  if (ids) query.whereIn('v.id', ids)
  exportArea(query, staff, 'v.region_id', {
    global: (q) => q.where('v.level', 'global'),
    school: (q) => q.where('v.level', 'school'),
    region: (q) => q.whereIn('v.level', ['province', 'regency', 'district']),
  })
  const rows = (await query.select(
    'v.id',
    'v.key',
    'v.level',
    'v.value',
    'v.locked',
    'v.version',
    'rg.kemendagri_code as region_code',
    'rg.name as region_name',
    'sc.npsn',
    'sc.name as school_name'
  )) as StoredRow[]
  return rows
    .filter((row) => registry.has(row.key) && travels(registry.get(row.key), row.level))
    .filter((row) => mayViewAny(staff, settingViewPowers(registry.get(row.key))))
    .filter((row) => row.level === 'global' || codeOf(row) !== null)
    .sort(
      (a, b) =>
        a.key.localeCompare(b.key) ||
        LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] ||
        (codeOf(a) ?? '').localeCompare(codeOf(b) ?? '')
    )
}

/** Groups whose entries have their own view power (D-578); the rest need `settings.view`. */
const OWN_VIEW_GROUPS = ['integrations', 'ai_models'] as const

/**
 * The view powers of a setting, any one of which lets it be exported
 * (D-578): a public-site setting (`site.*`) with `settings.view` or
 * `features.view`, as its history opens with either (D-577, D-578);
 * `integrations.view` or `ai_models.view` for an entry those pages
 * change; else `settings.view`.
 */
export function settingViewPowers(entry: SettingEntry): StaffAbility[] {
  if (entry.key.startsWith('site.')) return ['settings.view', 'features.view']
  const prefix = entry.changeBy.staff?.split('.')[0]
  const own = OWN_VIEW_GROUPS.find((group) => group === prefix)
  const power = own ? `${own}.view` : 'settings.view'
  return [isStaffAbility(power) ? power : 'settings.view']
}

function mayView(staff: StaffUser, power: StaffAbility) {
  return hasRole(staff, 'owner') || staffCan(staff, power)
}

function mayViewAny(staff: StaffUser, powers: StaffAbility[]) {
  return powers.some((power) => mayView(staff, power))
}

function codeOf(row: StoredRow) {
  if (row.level === 'global') return null
  return (row.level === 'school' ? row.npsn : row.region_code) || null
}

/**
 * A non-Pemilik's export area, as on Riwayat versi: Global rows for
 * everyone, school rows (schools joined as `sc`) within the power's
 * school area, region rows for a region in or below its regions.
 * `kinds` marks a row as Global, school or region on the query.
 */
function exportArea(
  query: any,
  staff: StaffUser,
  regionColumn: string,
  kinds: { global: (q: any) => void; school: (q: any) => void; region: (q: any) => void },
  power: StaffAbility = 'config_packages.export'
) {
  if (hasRole(staff, 'owner')) return
  const scope = schoolScopeOf(staff, power)
  const regions = regionScopeOf(staff, power)
  query.where((outer: any) => {
    outer
      .where((inner: any) => kinds.global(inner))
      .orWhere((inner: any) => {
        kinds.school(inner)
        applySchoolScope(inner, scope, 'sc')
      })
      .orWhere((inner: any) => {
        kinds.region(inner)
        if (regions === null) return
        inner.whereRaw(
          `${regionColumn} IN (SELECT r.id FROM regions r LEFT JOIN regions up ON up.id = r.parent_id
             WHERE r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
               OR up.parent_id = ANY(?::bigint[]))`,
          [regions, regions, regions]
        )
      })
  })
}

interface StoredTargetRow {
  id: number | string
  feature_key: string
  target_kind: TargetKind
  target_ref: string | null
  state: 'on' | 'off' | null
  percent: number | null
  locked: boolean
  version: number
  region_level: PackageLevel | null
  region_code: string | null
  region_name: string | null
  npsn: string | null
  school_name: string | null
}

/** The stable code of a switch target: plan or level code, Kemendagri code, NPSN; null for global and rollout. */
function featureCodeOf(row: StoredTargetRow) {
  switch (row.target_kind) {
    case 'plan':
    case 'level':
      return row.target_ref
    case 'region':
      return row.region_code || null
    case 'school':
      return row.npsn || null
    default:
      return null
  }
}

/** The level a switch target is kept at (`features/targets.ts`). */
function featureLevelOf(row: StoredTargetRow): PackageLevel {
  if (row.target_kind === 'school') return 'school'
  if (row.target_kind === 'region') return row.region_level ?? 'regency'
  return 'global'
}

/** The view power of a switch target (D-575: export checks each entry's own view power). */
const FEATURE_VIEW: StaffAbility = 'features.view'

const KIND_ORDER: Record<TargetKind, number> = {
  global: 0,
  plan: 1,
  level: 2,
  region: 3,
  school: 4,
  rollout: 5,
}

/**
 * The switch targets that may travel (D-577), optionally only `ids`
 * (feature_targets ids). Only Pemilik and staff who also hold
 * `features.view` export switches, and a non-Pemilik sees school and
 * region targets within both the export power's and `features.view`'s
 * area (D-575: each entry's own view power); a region without its code
 * or a school without an NPSN stays out.
 */
async function storedTargets(
  client: QueryClientContract,
  staff: StaffUser,
  ids?: string[]
): Promise<StoredTargetRow[]> {
  if (!hasRole(staff, 'owner') && !staffCan(staff, FEATURE_VIEW)) return []
  const query = client
    .from('feature_targets as t')
    .leftJoin('regions as rg', 'rg.id', 't.region_id')
    .leftJoin('schools as sc', 'sc.id', 't.school_id')
  if (ids) query.whereIn('t.id', ids)
  const kinds = {
    global: (q: any) => q.whereIn('t.target_kind', ['global', 'plan', 'level', 'rollout']),
    school: (q: any) => q.where('t.target_kind', 'school'),
    region: (q: any) => q.where('t.target_kind', 'region'),
  }
  exportArea(query, staff, 't.region_id', kinds)
  exportArea(query, staff, 't.region_id', kinds, FEATURE_VIEW)
  const rows = (await query.select(
    't.id',
    't.feature_key',
    't.target_kind',
    't.target_ref',
    't.state',
    't.percent',
    't.locked',
    't.version',
    'rg.level as region_level',
    'rg.kemendagri_code as region_code',
    'rg.name as region_name',
    'sc.npsn',
    'sc.name as school_name'
  )) as StoredTargetRow[]
  return rows
    .filter((row) => travellingFeature(row.feature_key, row.target_kind) !== null)
    .filter(
      (row) =>
        row.target_kind === 'global' || row.target_kind === 'rollout' || featureCodeOf(row) !== null
    )
    .filter(
      (row) =>
        row.target_kind !== 'region' ||
        (REGION_TARGET_LEVELS as readonly string[]).includes(row.region_level ?? '')
    )
    .sort(
      (a, b) =>
        a.feature_key.localeCompare(b.feature_key) ||
        KIND_ORDER[a.target_kind] - KIND_ORDER[b.target_kind] ||
        (featureCodeOf(a) ?? '').localeCompare(featureCodeOf(b) ?? '')
    )
}

/** The Peran cell a role-power key names (an owner cell too, for its skipped line), or null. */
function rolePowerOfKey(key: string): { role: StaffRole; ability: StaffAbility } | null {
  const cell = parseRolePowerKey(key)
  return cell ? { role: cell.role, ability: cell.ability } : null
}

/** The view power of a role power (D-578). */
const ROLE_POWER_VIEW: StaffAbility = 'access.view'

/**
 * The Peran cells that may travel, optionally only `keys`
 * (`<role>:<ability>`): stored cells unlike the code matrix, for staff
 * who see Peran. The Pemilik column is never stored.
 */
async function storedPowers(client: QueryClientContract, staff: StaffUser, keys?: string[]) {
  if (!mayView(staff, ROLE_POWER_VIEW)) return []
  const wanted = keys ? new Set(keys) : null
  const cells = await storedRolePowers(client)
  return cells
    .filter((cell) => cell.granted !== defaultHas(cell.role, cell.ability))
    .filter((cell) => !wanted || wanted.has(rolePowerKey(cell.role, cell.ability)))
    .sort((a, b) => a.role.localeCompare(b.role) || a.ability.localeCompare(b.ability))
}

/** Texts are exported by staff who read Teks dan istilah (D-583). */
const TEXT_VIEW: StaffAbility[] = ['settings.view', 'texts.manage']

interface StoredText {
  id: number
  key: string
  value: string
  defaultHash: string
  version: number
}

/**
 * The Global text overrides that may travel, optionally only `ids`:
 * active ones (a flagged override is fixed first) whose key the lang
 * files still have, for staff who read Teks dan istilah.
 */
async function storedTexts(client: QueryClientContract, staff: StaffUser, ids?: string[]) {
  if (!mayViewAny(staff, TEXT_VIEW)) return []
  const query = client
    .from('text_overrides')
    .whereNull('school_id')
    .orderBy('lang_key')
    .select('id', 'lang_key', 'value', 'version')
  if (ids) query.whereIn('id', ids)
  const rows = (await query) as {
    id: number | string
    lang_key: string
    value: string
    version: number
  }[]
  const overrides = await textOverridesOf(client, null)
  const status = new Map(overrides.map((row) => [row.key, row.status] as const))
  const out: StoredText[] = []
  for (const row of rows) {
    const defaultText = defaultTextOf(row.lang_key)
    if (defaultText === null || status.get(row.lang_key) !== 'active') continue
    out.push({
      id: Number(row.id),
      key: row.lang_key,
      value: row.value,
      defaultHash: hashOf(defaultText),
      version: Number(row.version),
    })
  }
  return out
}

/** Templates are exported by staff who read Templat (D-585). */
const TEMPLATE_VIEW: StaffAbility[] = ['settings.view', 'message_templates.manage']

/** The Nasional template versions that may travel, optionally only `ids`, for staff who read Templat. */
async function storedTemplates(client: QueryClientContract, staff: StaffUser, ids?: number[]) {
  if (!mayViewAny(staff, TEMPLATE_VIEW)) return []
  return nationalTemplates(client, ids)
}

/** A template body in the picker: its subject or text, cut like a value. */
function templatePreview(body: Record<string, unknown>) {
  const first = typeof body.subject === 'string' ? body.subject : body.text
  return previewOf(typeof first === 'string' ? first : JSON.stringify(body))
}

function featurePreview(row: StoredTargetRow) {
  if (row.state === null) return `${Number(row.percent)}%`
  return row.state
}

/** The values the export picker lists. */
export async function exportableValues(staff: StaffUser): Promise<ExportableValue[]> {
  await loadStaffAccess(staff)
  const { rows, targets, powers, overrides, templates } = await staffReadTransaction(
    async (client) => ({
      rows: await storedValues(client, staff),
      targets: await storedTargets(client, staff),
      powers: await storedPowers(client, staff),
      overrides: await storedTexts(client, staff),
      templates: await storedTemplates(client, staff),
    })
  )
  return [
    ...rows.map((row) => ({
      id: String(row.id),
      key: row.key,
      scopeLevel: row.level,
      scopeName: row.level === 'school' ? row.school_name : row.region_name,
      scopeCode: codeOf(row),
      valuePreview: previewOf(row.value),
      locked: row.locked,
      subject: 'setting' as const,
      featureTarget: null,
      rolePower: null,
    })),
    ...targets.map((row) => {
      const refName =
        row.target_kind === 'school'
          ? row.school_name
          : row.target_kind === 'region'
            ? row.region_name
            : null
      return {
        id: `f${row.id}`,
        key: row.feature_key,
        scopeLevel: featureLevelOf(row),
        scopeName: refName,
        scopeCode: featureCodeOf(row),
        valuePreview: featurePreview(row),
        locked: row.locked,
        subject: 'feature' as const,
        featureTarget: { kind: row.target_kind, ref: row.target_ref, refName },
        rolePower: null,
      }
    }),
    ...powers.map((cell) => ({
      id: `p${rolePowerKey(cell.role, cell.ability)}`,
      key: rolePowerKey(cell.role, cell.ability),
      scopeLevel: 'global' as const,
      scopeName: null,
      scopeCode: null,
      valuePreview: String(cell.granted),
      locked: false,
      subject: 'role_power' as const,
      featureTarget: null,
      rolePower: { role: cell.role, ability: cell.ability },
    })),
    ...overrides.map((text) => ({
      id: `t${text.id}`,
      key: text.key,
      scopeLevel: 'global' as const,
      scopeName: null,
      scopeCode: null,
      valuePreview: previewOf(text.value),
      locked: false,
      subject: 'text' as const,
      featureTarget: null,
      rolePower: null,
    })),
    ...templates.map((template) => ({
      id: `m${template.id}`,
      key: template.key,
      scopeLevel: 'global' as const,
      scopeName: null,
      scopeCode: null,
      valuePreview: templatePreview(template.body as unknown as Record<string, unknown>),
      locked: false,
      subject: 'template' as const,
      featureTarget: null,
      rolePower: null,
    })),
  ]
}

/* ----------------------------------------------------------------------
 * Export
 * -------------------------------------------------------------------- */

/**
 * The signed package of the chosen values (ids of `exportableValues`;
 * an id that is not exportable is left out), recorded in
 * `setting_packages` and the staff log. The caller checks the power.
 */
export async function exportPackage(
  staff: StaffUser,
  ids: string[]
): Promise<{ packageId: number; file: PackageFile }> {
  if (exportForbiddenHere()) throw new PackageRefusedException('production')
  const key = packageKey()
  if (!key) throw new PackageRefusedException('no_key')
  const wanted = [...new Set(ids.filter((id) => /^\d{1,18}$/.test(id)))]
  // Switch targets are picked as `f<id>` (D-577).
  const wantedTargets = [
    ...new Set(ids.filter((id) => /^f\d{1,18}$/.test(id)).map((id) => id.slice(1))),
  ]
  // Peran cells are picked as `p<role>:<ability>` (D-578).
  const wantedPowers = [
    ...new Set(
      ids
        .filter((id) => id.startsWith('p') && ROLE_POWER_KEY.test(id.slice(1)))
        .map((id) => id.slice(1))
    ),
  ]
  // Global texts are picked as `t<id>` (D-583).
  const wantedTexts = [
    ...new Set(ids.filter((id) => /^t\d{1,18}$/.test(id)).map((id) => id.slice(1))),
  ]
  // Nasional message templates are picked as `m<id>` (D-585).
  const wantedTemplates = [
    ...new Set(ids.filter((id) => /^m\d{1,18}$/.test(id)).map((id) => Number(id.slice(1)))),
  ]
  const picked =
    wanted.length +
    wantedTargets.length +
    wantedPowers.length +
    wantedTexts.length +
    wantedTemplates.length
  if (picked === 0) {
    throw new PackageRefusedException('nothing_selected')
  }
  if (picked > MAX_PACKAGE_ITEMS) {
    throw new PackageRefusedException('too_many_items')
  }
  await loadStaffAccess(staff)

  return staffTransaction(async (client) => {
    const rows = wanted.length > 0 ? await storedValues(client, staff, wanted) : []
    const targets =
      wantedTargets.length > 0 ? await storedTargets(client, staff, wantedTargets) : []
    const powers = wantedPowers.length > 0 ? await storedPowers(client, staff, wantedPowers) : []
    const overrides = wantedTexts.length > 0 ? await storedTexts(client, staff, wantedTexts) : []
    const templates =
      wantedTemplates.length > 0 ? await storedTemplates(client, staff, wantedTemplates) : []
    const found = rows.length + targets.length + powers.length + overrides.length + templates.length
    if (found === 0) {
      throw new PackageRefusedException('nothing_selected')
    }
    const items: AnyPackageItem[] = [
      ...rows.map((row) => ({
        key: row.key,
        level: row.level,
        scope: codeOf(row),
        value: row.value,
        locked: row.locked,
        base_version: Number(row.version),
      })),
      ...targets.map((row): FeaturePackageItem => ({
        subject: 'feature',
        key: row.feature_key,
        target: { kind: row.target_kind, ref: featureCodeOf(row) },
        state: row.state,
        percent: row.state === null ? Number(row.percent) : null,
        locked: row.locked,
        base_version: Number(row.version),
      })),
      ...powers.map((cell): RolePowerPackageItem => ({
        subject: 'role_power',
        key: rolePowerKey(cell.role, cell.ability),
        value: cell.granted,
        base_version: cell.version,
      })),
      ...overrides.map((text): TextPackageItem => ({
        subject: 'text',
        key: text.key,
        value: text.value,
        default_hash: text.defaultHash,
        base_version: text.version,
      })),
      ...templates.map((template): TemplatePackageItem => ({
        subject: 'template',
        key: template.key,
        body: template.body as unknown as Record<string, unknown>,
        default_hash: template.defaultHash,
        base_version: template.version,
      })),
    ]
    const file = signPackage(items, key)
    const [stored] = (await client
      .table('setting_packages')
      .insert({
        direction: 'export',
        format_version: file.format_version,
        source_env: file.source_env,
        checksum: file.checksum,
        items: JSON.stringify(items),
        summary: JSON.stringify({ counts: { items: items.length } }),
        created_by_staff_id: staff.id,
        created_at: new Date(file.created_at),
      })
      .returning('id')) as { id: number | string }[]
    const packageId = Number(stored.id)
    await logStaffActivity(
      staff,
      'setting_package.exported',
      'package',
      packageId,
      { keys: [...new Set(items.map((item) => item.key))], count: items.length },
      client
    )
    return { packageId, file }
  })
}

/* ----------------------------------------------------------------------
 * Import
 * -------------------------------------------------------------------- */

/** Change-flow refusals as the reason a package item is skipped. */
const REFUSAL_REASONS: Partial<Record<Refusal, SkipReason>> = {
  level_not_allowed: 'not_portable',
  owner_only: 'no_right',
  no_power: 'no_right',
  out_of_scope: 'no_right',
  invalid_value: 'invalid_value',
  low_contrast: 'invalid_value',
  not_lockable: 'invalid_value',
  locked_above: 'locked_above',
  no_change: 'no_change',
  already_open: 'already_open',
  unknown_setting: 'unknown_key',
  owner_column: 'no_right',
  own_role: 'no_right',
  power_floor: 'invalid_value',
  scope_value: 'invalid_value',
  unknown_text: 'unknown_key',
  unknown_template: 'unknown_key',
  copy_check: 'invalid_value',
  not_term: 'not_portable',
}

/**
 * Region ids by `level:code` and school ids by NPSN for the items'
 * scopes; a switch's region target by `any:code` (its code names the
 * region at any layer).
 */
async function scopesOf(client: QueryClientContract, all: AnyPackageItem[]) {
  const items = all.filter(isSettingPackageItem)
  const targets = all.filter(isFeaturePackageItem)
  const regionCodes = [
    ...new Set([
      ...items
        .filter((item) => ['province', 'regency', 'district'].includes(item.level) && item.scope)
        .map((item) => item.scope as string),
      ...targets
        .filter((item) => item.target.kind === 'region' && item.target.ref)
        .map((item) => item.target.ref as string),
    ]),
  ]
  const npsns = [
    ...new Set([
      ...items.filter((item) => item.level === 'school' && item.scope).map((item) => item.scope!),
      ...targets
        .filter((item) => item.target.kind === 'school' && item.target.ref)
        .map((item) => item.target.ref as string),
    ]),
  ]
  const regions = new Map<string, number>()
  const schools = new Map<string, number>()
  if (regionCodes.length > 0) {
    const rows = (await client
      .from('regions')
      .whereIn('kemendagri_code', regionCodes)
      .where('status', 'active')
      .select('id', 'level', 'kemendagri_code')) as {
      id: number
      level: string
      kemendagri_code: string
    }[]
    for (const row of rows) {
      regions.set(`${row.level}:${row.kemendagri_code}`, Number(row.id))
      if ((REGION_TARGET_LEVELS as readonly string[]).includes(row.level)) {
        regions.set(`any:${row.kemendagri_code}`, Number(row.id))
      }
    }
  }
  if (npsns.length > 0) {
    const rows = (await client.from('schools').whereIn('npsn', npsns).select('id', 'npsn')) as {
      id: number
      npsn: string
    }[]
    for (const row of rows) schools.set(row.npsn, Number(row.id))
  }
  return { regions, schools }
}

function targetFor(
  item: PackageItem,
  scopes: { regions: Map<string, number>; schools: Map<string, number> }
): Target | null {
  if (item.level === 'global') return item.scope === null ? { level: 'global' } : null
  if (item.scope === null) return null
  if (item.level === 'school') {
    const schoolId = scopes.schools.get(item.scope)
    return schoolId ? { level: 'school', schoolId } : null
  }
  const regionId = scopes.regions.get(`${item.level}:${item.scope}`)
  return regionId ? { level: item.level, regionId } : null
}

/**
 * The change input of a switch item, or why it is skipped: the target's
 * stable code resolved on this server, the state or percent the kind
 * takes (`invalid_value` otherwise).
 */
function featureInputFor(
  item: FeaturePackageItem,
  scopes: { regions: Map<string, number>; schools: Map<string, number> }
): FeatureChangeInput | SkipReason {
  const { kind, ref } = item.target
  let target: FeatureTarget
  switch (kind) {
    case 'global':
    case 'rollout':
      if (ref !== null) return 'scope_not_found'
      target = { kind }
      break
    case 'plan':
    case 'level':
      if (ref === null) return 'scope_not_found'
      target = { kind, ref }
      break
    case 'region': {
      const regionId = ref === null ? undefined : scopes.regions.get(`any:${ref}`)
      if (!regionId) return 'scope_not_found'
      target = { kind, regionId }
      break
    }
    case 'school': {
      const schoolId = ref === null ? undefined : scopes.schools.get(ref)
      if (!schoolId) return 'scope_not_found'
      target = { kind, schoolId }
      break
    }
    default:
      return 'not_portable'
  }
  if (kind === 'rollout') {
    if (item.state !== null || item.percent === null) return 'invalid_value'
    return { subject: 'feature', key: item.key, target, percent: item.percent, locked: item.locked }
  }
  if (item.state === null || item.percent !== null) return 'invalid_value'
  return {
    subject: 'feature',
    key: item.key,
    target,
    state: item.state === 'on',
    locked: item.locked,
  }
}

/** Whether an item of the file may travel to this server (kept in the import row). */
function travelsHere(item: AnyPackageItem) {
  if (neverTravels(item)) return false
  if (isTextPackageItem(item)) return defaultTextOf(item.key) !== null
  if (isTemplatePackageItem(item)) return templateRegistry.has(item.key)
  if (isRolePowerPackageItem(item)) {
    const cell = parseRolePowerKey(item.key)
    return cell !== null && cell.role !== 'owner'
  }
  if (isFeaturePackageItem(item)) return travellingFeature(item.key, item.target.kind) !== null
  return registry.has(item.key) && travels(registry.get(item.key), item.level)
}

/** The Ringkasan's notice for an import (prop `packageImport`). */
export interface PackageImportNotice {
  packageId: number
  skipped: SkippedItem[]
  /** When the file says it was made, ISO 8601 (the exporting server's clock). */
  createdAt: string
  /** The exporting server's environment, from the file header (`staging`). */
  sourceEnv: string
}

export interface ImportedPackage {
  packageId: number
  /** The change inputs for the Ringkasan (base version set by the draft). */
  inputs: AnyChangeInput[]
  skipped: SkippedItem[]
}

/**
 * Checks a package file and keeps it as an import (`setting_packages`
 * and the staff log) with its skipped items; returns the inputs that go
 * to the Ringkasan. Refuses the whole file (`PackageRefusedException`),
 * or `nothing_to_import` when every item is skipped. The caller checks
 * the power.
 */
export async function importPackage(staff: StaffUser, raw: Buffer): Promise<ImportedPackage> {
  const key = packageKey()
  if (!key) throw new PackageRefusedException('no_key')
  const file = readPackage(raw, key)
  await loadStaffAccess(staff)

  const skipped: SkippedItem[] = []
  const skip = (item: AnyPackageItem, reason: SkipReason) =>
    skipped.push(
      isRolePowerPackageItem(item)
        ? {
            key: item.key,
            scopeCode: null,
            scopeLevel: 'global',
            reason,
            subject: 'role_power',
            rolePower: rolePowerOfKey(item.key),
          }
        : isFeaturePackageItem(item)
          ? {
              key: item.key,
              scopeCode: item.target.ref,
              scopeLevel: item.target.kind,
              reason,
              subject: 'feature',
            }
          : isTextPackageItem(item) || isTemplatePackageItem(item)
            ? {
                key: item.key,
                scopeCode: null,
                scopeLevel: 'global',
                reason,
                subject: item.subject,
              }
            : neverTravels(item)
              ? { key: item.key, scopeCode: null, scopeLevel: 'global', reason }
              : { key: item.key, scopeCode: item.scope, scopeLevel: item.level, reason }
    )

  const candidates: { item: AnyPackageItem; input: AnyChangeInput }[] = []
  const scopes = await staffReadTransaction((client) => scopesOf(client, file.items))
  for (const item of file.items) {
    if (neverTravels(item)) {
      // Staff scopes and schools' role powers never travel (D-580, D-690).
      skip(item, 'unknown_key')
      continue
    }
    if (isTextPackageItem(item)) {
      const defaultText = defaultTextOf(item.key)
      if (defaultText === null) {
        skip(item, 'unknown_key')
        continue
      }
      // Written against another default: it may not fit this one (D-583).
      if (hashOf(defaultText) !== item.default_hash) {
        skip(item, 'default_changed')
        continue
      }
      candidates.push({
        item,
        input: { subject: 'text', key: item.key, target: { level: 'global' }, value: item.value },
      })
      continue
    }
    if (isTemplatePackageItem(item)) {
      if (!templateRegistry.has(item.key)) {
        skip(item, 'unknown_key')
        continue
      }
      // Written for another code default: it may not fit this one (D-585).
      if (defaultHashOf(item.key) !== item.default_hash) {
        skip(item, 'default_changed')
        continue
      }
      candidates.push({
        item,
        input: { subject: 'template', key: item.key, target: { level: 'global' }, body: item.body },
      })
      continue
    }
    if (isRolePowerPackageItem(item)) {
      const cell = parseRolePowerKey(item.key)
      if (!cell) {
        skip(item, 'unknown_key')
        continue
      }
      // The Pemilik column is refused by the change flow (`owner_column`).
      candidates.push({ item, input: rolePowerInput(cell.role, cell.ability, item.value) })
      continue
    }
    if (isFeaturePackageItem(item)) {
      if (!featureRegistry.has(item.key)) {
        skip(item, 'unknown_key')
        continue
      }
      if (!travellingFeature(item.key, item.target.kind)) {
        skip(item, 'not_portable')
        continue
      }
      const input = featureInputFor(item, scopes)
      if (typeof input === 'string') skip(item, input)
      else candidates.push({ item, input })
      continue
    }
    if (!registry.has(item.key)) {
      skip(item, 'unknown_key')
      continue
    }
    if (!travels(registry.get(item.key), item.level)) {
      skip(item, 'not_portable')
      continue
    }
    const target = targetFor(item, scopes)
    if (!target) {
      skip(item, 'scope_not_found')
      continue
    }
    candidates.push({
      item,
      input: { key: item.key, target, value: item.value, locked: item.locked },
    })
  }

  const refusals = await packageItemRefusals(
    staff,
    candidates.map((candidate) => candidate.input)
  )
  const inputs: AnyChangeInput[] = []
  for (const [index, { item, input }] of candidates.entries()) {
    const refusal = refusals[index]
    if (refusal === null) inputs.push(input)
    else skip(item, REFUSAL_REASONS[refusal] ?? 'not_portable')
  }
  if (inputs.length === 0) throw new PackageRefusedException('nothing_to_import')

  // Only items that may travel here are kept; the others are in `skipped` by key, no value.
  const kept = file.items.filter(travelsHere)
  const fileCreatedAt = new Date(file.created_at).toISOString()
  const packageId = await staffTransaction(async (client) => {
    const [stored] = (await client
      .table('setting_packages')
      .insert({
        direction: 'import',
        format_version: file.format_version,
        source_env: file.source_env,
        checksum: file.checksum,
        items: JSON.stringify(kept),
        summary: JSON.stringify({
          counts: { items: file.items.length, proposed: inputs.length, skipped: skipped.length },
          skipped,
          file_created_at: fileCreatedAt,
        }),
        created_by_staff_id: staff.id,
      })
      .returning('id')) as { id: number | string }[]
    const id = Number(stored.id)
    await logStaffActivity(
      staff,
      'setting_package.imported',
      'package',
      id,
      {
        keys: [...new Set(inputs.map((input) => input.key))],
        count: inputs.length,
        skipped: skipped.length,
        source_env: file.source_env,
      },
      client
    )
    return id
  })
  return { packageId, inputs, skipped }
}

/**
 * The Ringkasan's notice for an import: its skipped items, when the
 * file says it was made and the environment it came from; null when the
 * import is not this staff member's.
 */
export async function importNotice(
  staff: StaffUser,
  packageId: number
): Promise<PackageImportNotice | null> {
  const row = (await staffReadTransaction((client) =>
    client
      .from('setting_packages')
      .where({ id: packageId, direction: 'import', created_by_staff_id: staff.id })
      .select('summary', 'source_env', 'created_at')
      .first()
  )) as
    | {
        summary: { skipped?: SkippedItem[]; file_created_at?: string } | null
        source_env: string
        created_at: Date | string
      }
    | undefined
  if (!row) return null
  const fileCreatedAt = row.summary?.file_created_at
  return {
    packageId,
    skipped: Array.isArray(row.summary?.skipped)
      ? row.summary.skipped.map((item) =>
          item.subject === 'role_power' && item.rolePower === undefined
            ? { ...item, rolePower: rolePowerOfKey(item.key) }
            : item
        )
      : [],
    createdAt:
      typeof fileCreatedAt === 'string' && !Number.isNaN(Date.parse(fileCreatedAt))
        ? new Date(fileCreatedAt).toISOString()
        : new Date(row.created_at).toISOString(),
    sourceEnv: row.source_env,
  }
}

/* ----------------------------------------------------------------------
 * Recent packages
 * -------------------------------------------------------------------- */

export interface RecentPackage {
  id: number
  direction: 'export' | 'import'
  createdAt: string
  createdBy: string
  itemCount: number
  skippedCount: number
  requestId: number | null
  requestStatus: string | null
}

/** The last 20 packages, both directions. */
export async function recentPackages(): Promise<RecentPackage[]> {
  const rows = (await staffReadTransaction((client) =>
    client
      .from('setting_packages as p')
      .leftJoin('staff_users as s', 's.id', 'p.created_by_staff_id')
      .leftJoin('setting_change_requests as r', 'r.id', 'p.change_request_id')
      .orderBy('p.created_at', 'desc')
      .orderBy('p.id', 'desc')
      .limit(20)
      .select(
        'p.id',
        'p.direction',
        'p.created_at',
        'p.summary',
        'p.change_request_id',
        's.name as staff_name',
        'r.status as request_status'
      )
      .select(client.raw('jsonb_array_length(p.items) as item_count'))
  )) as {
    id: number | string
    direction: 'export' | 'import'
    created_at: Date | string
    summary: { counts?: { items?: number }; skipped?: unknown[] } | null
    change_request_id: number | string | null
    staff_name: string | null
    request_status: string | null
    item_count: number | string
  }[]
  return rows.map((row) => ({
    id: Number(row.id),
    direction: row.direction,
    createdAt: new Date(row.created_at).toISOString(),
    createdBy: row.staff_name ?? '',
    itemCount: Number(row.summary?.counts?.items ?? row.item_count),
    skippedCount: Array.isArray(row.summary?.skipped) ? row.summary.skipped.length : 0,
    requestId: row.change_request_id === null ? null : Number(row.change_request_id),
    requestStatus: row.request_status,
  }))
}
