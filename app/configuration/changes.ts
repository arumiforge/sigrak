import { createHash } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import logger from '@adonisjs/core/services/logger'
import i18nManager from '@adonisjs/i18n/services/main'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import StaffUser from '#models/staff_user'
import type { MembershipRole } from '#models/school_membership'
import { logStaffActivity } from '#accounts/activity_log'
import {
  coversLevel,
  hasRole,
  loadStaffAccess,
  regionWithinScope,
  schoolScopeOf,
  staffCan,
  withinScope,
} from '#staff/access'
import type { SchoolLevel } from '#levels/school_levels'
import type { StaffAbility } from '#staff/abilities'
import { checkCode, twoFactorEnabled } from '#staff/two_factor'
import { staffTransaction, tenantTransaction } from '#tenancy/tenant_transaction'
import { STAFF_ROLES, type StaffRole } from '#staff/roles'
import {
  isRolePowerInput,
  parseRolePowerKey,
  ROLE_POWER_COLUMNS,
  rolePowerStructuralRefusal,
  rolePowerValueOf,
  rolePowerVersionOf,
  rolePowerVersionsOf,
  writeRolePower,
  type RolePowerChangeInput,
} from './role_powers.js'
import {
  cleanedScopeFor,
  isStaffScopeInput,
  normalScope,
  parseStaffScopeKey,
  rolesHeldBy,
  sameScope,
  STAFF_SCOPE_COLUMNS,
  staffScopeGuard,
  staffScopeNamer,
  staffScopeStructuralRefusal,
  staffScopeVersionOf,
  staffScopeVersionsOf,
  storedScopeRefusal,
  writeStaffScope,
  type AssignmentState,
  type StaffScopeChangeInput,
  type StaffScopeGuard,
  type StaffScopeValue,
  type StaffScopeView,
} from './staff_scopes.js'
import {
  defaultTextOf,
  deleteTextOverride,
  hashOf,
  isTextInput,
  normaliseText,
  textColumnsOf,
  textCopyProblems,
  textInForce,
  texts,
  textStatusOf,
  textStructuralRefusal,
  textVersionOf,
  writeTextOverride,
  type TextChangeInput,
  type TextStatus,
  type TextTarget,
} from './texts.js'
import {
  isDocumentKey,
  isTemplateInput,
  normalisedBodyOf,
  retireTemplateAt,
  sameTemplateBody,
  templateColumnsOf,
  templateDefaultHash,
  templateNow,
  templateStructuralRefusal,
  templateTargetOf,
  templateVersionAt,
  writeTemplateAt,
  type AnyTemplateBody,
  type TemplateChangeInput,
  type TemplateTarget,
} from './templates/flow.js'
import type { TemplateProblem } from './templates/body.js'
import { templateNameKey } from './templates/registry.js'
import type { TemplateStatus } from './templates/store.js'
import {
  isFrameKey,
  isSchoolTemplateKey,
  DOCUMENT_KEYS,
  templateSideView,
  type DocumentBody,
} from './templates/documents.js'
import { messageTemplates } from './templates/resolver.js'
import { documentTemplates } from './templates/document_resolver.js'
import {
  documentPageAt,
  documentPageCheck,
  type DocumentPage,
} from '#services/documents/frame_state'
import { registry } from './registry.js'
import { featureRegistry } from './features/registry.js'
import { featureEnvOf, features } from './features/service.js'
import {
  featureColumnsOf,
  featureRefKey,
  featureRefNamesOf,
  featureSchoolsReached,
  featureValueOf,
  featureVersionOf,
  writeFeatureTarget,
  type FeatureColumns,
} from './features/flow.js'
import {
  featureLabelOf,
  featureStructuralRefusal,
  isFeatureInput,
  subjectKeyOf,
  targetOfRow,
  valueOfInput,
  featureTargetView,
  type FeatureChangeInput,
  type FeatureTarget,
  type FeatureTargetView,
  type FeatureValue,
} from './features/targets.js'
import {
  addedRolesHeldBy,
  defaultScopeOfKey,
  deleteSchoolRolePower,
  isSchoolRolePowerInput,
  parseSchoolRolePowerKey,
  schoolCellRef,
  schoolRolePowerColumnsOf,
  schoolRolePowerStructuralRefusal,
  schoolRolePowerVersionOf,
  schoolRolePowerVersionsOf,
  writeSchoolRolePower,
  type SchoolCellState,
  type SchoolRolePowerChangeInput,
} from './school_role_powers.js'
import { resolveSetting, type Source, type ValueRow } from './resolve.js'
import { secretValues } from './secrets.js'
import { isLockTimeout, lockUrgentMail, mailUrgentApproval } from './urgent_approval.js'
import type { CopyProblem } from '#services/i18n/copy_checks'
import { settings } from './settings.js'
import { findPower, type EditableRole, type Scope } from '../school_roles/powers.js'
import { schoolCells } from '../school_roles/school_cells.js'
import {
  contrastProblems,
  hasSecret,
  isEmptySecret,
  isSecretMarker,
  isValidValue,
  secretChangeMarker,
  secretMarker,
  type RowLevel,
  type SettingEntry,
  type SettingValue,
} from './types.js'

/**
 * The change flow (RS-73 part b, D-560, D-561;
 * docs/drafts/configuration-model.md §7, §8, §11.1).
 *
 * Every console and school-settings change is an usulan perubahan with
 * one or more items, applied in one transaction:
 *
 * | Proposer | Route |
 * |---|---|
 * | Pemilik | summary → fresh 2FA code → applied at once |
 * | Other staff with the power | `pending_owner` → Pemilik approves with a fresh code |
 * | Anyone but Pemilik, `ownerOnly` entry | refused |
 * | School operator, `schoolApproval = principal` | `pending_principal` → principal |
 * | School operator, other school values | applied at once |
 * | Principal | applied at once |
 *
 * With the Pemilik-only setting `approvals.staff_changes_need_owner`
 * off, staff changes apply at once (D-561 leaves that to Pemilik).
 *
 * Safety: the power, scope and type are checked on propose and again
 * on approve (a release may change a type in between); every item keeps
 * the version it was proposed against and a moved version turns the
 * request `stale`; one open request per setting and target (a partial
 * unique index), and Pemilik's own change closes a waiting one as
 * `superseded`. A TOTP time step is accepted once (`checkCode`).
 *
 * Audit: staff requests write `staff_activity_logs` rows (subject
 * `setting_change`) with `{ "<key> @ <scope>": [old, new] }`; every
 * applied item writes a `config_versions` row.
 *
 * Secrets (part c; `hasSecret` entries, staff only): the new value is
 * kept only encrypted in `setting_change_items.new_value_encrypted`
 * and wiped when the request is applied or closed. The item's old and
 * new value, its `config_versions` row, the audit entry
 * (`{ "<key> @ <scope>": { "secret": "replaced" | "cleared" } }`) and
 * the summary carry a marker (`SecretMarker`), never the value. "No
 * change" compares the decrypted values inside the staff transaction.
 * An empty secret is a clear: nothing stored means the default.
 *
 * Feature switches (RS-74 part a, D-576): a `FeatureChangeInput` item
 * (`subject: 'feature'`) goes through the same requests, with
 * `subject_kind = feature` on its item and `config_versions` row
 * (columns and keys in `features/targets.ts`). Staff only, with
 * `features.manage`; Pemilik's change applies with a fresh code and
 * anyone else's always waits for Pemilik (D-576), whatever
 * `approvals.staff_changes_need_owner` says. Applying writes
 * `feature_targets`, which bumps the `features` stamp (§16).
 *
 * Role powers (RS-74 part c, D-578): a `RolePowerChangeInput` item
 * (`subject: 'role_power'`, key `<role>:<ability>`, Global, value
 * true or false) changes one cell of the Peran matrix (`role_powers.ts`).
 * Pemilik, or `access.manage` reaching every school for a role the
 * proposer does not hold; never the Pemilik column, never `access.view`
 * taken away. Anyone but Pemilik always waits for Pemilik. Applying
 * writes `role_powers`, which bumps the `powers` stamp (§16).
 *
 * Staff scopes (RS-74 part d, D-580): a `StaffScopeChangeInput` item
 * (`subject: 'staff_scope'`, key `<staffId>:<role>`, Global, value the
 * whole cleaned scope) changes the scope of one role a staff member
 * holds (`staff_scopes.ts`). Pemilik, or `access.manage` reaching every
 * school; never one's own assignments, a Pemilik's unless Pemilik, an
 * account with a high role without `staff.manage_high`, or a role no
 * longer held, checked on propose, apply and schedule. Anyone but
 * Pemilik always waits for Pemilik. Never applied by `applyDirect`.
 *
 * Texts (RS-75 part a, D-581): a `TextChangeInput` item (`subject:
 * 'text'`, key the lang key, Global or school, value the new text, clear
 * the reset) overrides a lang-file text (`texts.ts`). The copy rules
 * (`copy_checks.ts`) run on propose, approve and apply. Global needs
 * `texts.manage` reaching every school; a school target takes only term
 * keys: Tim SIGRAK within their scope, the school's operator (waits for
 * the principal) and principal (applies at once). Staff other than
 * Pemilik always wait for Pemilik. Never applied by `applyDirect`.
 *
 * Message templates (RS-76 part a, D-585): a `TemplateChangeInput` item
 * (`subject: 'template'`, key the registry's template key, Nasional or
 * a Wilayah, a body or a clear) saves a new version or retires the one
 * at the target (`templates/`). The template rules run on propose and
 * apply; a code default that moved while the request waited fails it.
 * Tim SIGRAK only, with `message_templates.manage` reaching every school
 * for Nasional and the Wilayah for a Wilayah; anyone but Pemilik waits
 * for Pemilik. Never applied by `applyDirect`.
 *
 * School role powers (RS-92 part b2, D-690): a
 * `SchoolRolePowerChangeInput` item (`subject: 'school_role_power'`, key
 * `<role>:<power>`, one school, a scope or a clear) changes one cell of
 * that school's Peran sekolah (`school_role_powers.ts`). The operator's
 * change waits for the principal, the principal's applies at once; Tim
 * SIGRAK needs `access.manage` reaching the school and, unless Pemilik,
 * waits for Pemilik. Locked cells and an operator's own added role are
 * refused on propose and again on every apply. Never in a package and
 * never applied by `applyDirect`.
 */

export type { FeatureChangeInput, FeatureTarget } from './features/targets.js'
export type { RolePowerChangeInput } from './role_powers.js'
export type { StaffScopeChangeInput } from './staff_scopes.js'
export type { TextChangeInput } from './texts.js'
export type { TemplateChangeInput } from './templates/flow.js'
export type { SchoolRolePowerChangeInput } from './school_role_powers.js'

export type Target =
  | { level: 'global' }
  | { level: 'province' | 'regency' | 'district'; regionId: number }
  | { level: 'school'; schoolId: number }

export interface ChangeInput {
  key: string
  target: Target
  /** The new value; ignored when `clear` is set. */
  value?: SettingValue
  /** Remove the value so the level above applies again. */
  clear?: boolean
  /** Lock the value for lower levels (lockable entries, global and region only). */
  locked?: boolean
  /**
   * The target's version when the change was drafted (the Ringkasan
   * shown); a version moved since refuses with `changed_meanwhile`, so
   * a change built on an older value (a key list) never overwrites a
   * newer one.
   */
  baseVersion?: number
  /**
   * The console settings editor (RS-83, D-589): a value set where the
   * target has no own row fixes it at this level, even when it equals
   * the inherited one. Without it (the school app, a package import) such
   * a set changes nothing (`no_change`).
   */
  fixHere?: boolean
}

/** A setting, a feature switch, a role power, a staff scope, a text, a template or a school role power. */
export type AnyChangeInput =
  | ChangeInput
  | FeatureChangeInput
  | RolePowerChangeInput
  | StaffScopeChangeInput
  | TextChangeInput
  | TemplateChangeInput
  | SchoolRolePowerChangeInput

/** The subjects of change items (`setting_change_items.subject_kind`). */
export type Subject =
  'setting' | 'feature' | 'role_power' | 'staff_scope' | 'text' | 'template' | 'school_role_power'

/** A setting input: none of the other subjects. */
function isSettingInput(input: AnyChangeInput): input is ChangeInput {
  return (
    !isFeatureInput(input) &&
    !isRolePowerInput(input) &&
    !isStaffScopeInput(input) &&
    !isTextInput(input) &&
    !isTemplateInput(input) &&
    !isSchoolRolePowerInput(input)
  )
}

export type Proposer =
  | { kind: 'staff'; staff: StaffUser }
  | { kind: 'school'; schoolId: number; userId: number; role: MembershipRole }

export type Route = 'owner_confirm' | 'pending_owner' | 'pending_principal' | 'apply'

export const REFUSALS = [
  'unknown_setting',
  'level_not_allowed',
  'invalid_value',
  'low_contrast',
  'no_power',
  'out_of_scope',
  'owner_only',
  'not_lockable',
  'no_change',
  'already_open',
  'empty',
  'not_owner',
  'two_factor_missing',
  'code_missing',
  'code_wrong',
  'code_blocked',
  'not_pending',
  'not_allowed',
  'changed_meanwhile',
  'not_scheduled_time',
  'schedule_too_far',
  'restore_unavailable',
  'locked_above',
  /** The Pemilik column of the Peran matrix is fixed in code (D-578). */
  'owner_column',
  /** Nobody but Pemilik changes the powers of a role they hold (D-578). */
  'own_role',
  /** "Lihat Peran" stays with every role (D-578). */
  'power_floor',
  /** Nobody changes the scope of their own roles (D-580). */
  'own_account',
  /** Only Pemilik changes the scope of a Pemilik's roles (D-579, D-580). */
  'owner_account',
  /** An account with a high role needs `staff.manage_high` (D-580). */
  'high_account',
  /** The staff member no longer holds the role (D-580). */
  'role_gone',
  /** A scope names a level, field, region or school it cannot name (D-580). */
  'scope_value',
  /** A text key the lang files do not have (D-581). */
  'unknown_text',
  /** A school-level text whose key is not a term (D-581). */
  'not_term',
  /** A text that fails a copy rule; `problems` says which (D-581). */
  'copy_check',
  /** A template key the registry does not have (D-585). */
  'unknown_template',
  /** The sample page of a document template does not compile (D-586). */
  'compile_failed',
  /** The server had no room to compile the sample page now; nothing changed, try again (D-586). */
  'compile_busy',
  /** The letterhead's stored file is gone: upload it again (D-586). */
  'letterhead_missing',
  /** A rejection without its reason (D-568, D-592). */
  'note_missing',
  /** Approving over a changed value is done for one usulan at a time, never in bulk (D-592). */
  'changed_in_bulk',
  /** The Darurat mail lock stayed busy past its timeout; nothing was stored, try again (D-594). */
  'urgent_busy',
  /** A cell of Peran sekolah that is fixed in code: a locked column or row (D-690). */
  'school_power_locked',
  /** The operator never changes the powers of an added role they hold (D-690). */
  'school_power_own_role',
  /** A scope the power does not allow (D-690). */
  'school_power_scope',
] as const
export type Refusal = (typeof REFUSALS)[number]

/** A refused change; the page shows `configuration.refused.<reason>`. */
export class ChangeRefusedException extends Exception {
  static status = 422
  static code = 'E_CHANGE_REFUSED'

  constructor(
    readonly reason: Refusal,
    readonly key?: string,
    readonly minutes?: number,
    /** `copy_check`: the rules the text fails, each with its message key. */
    readonly problems?: CopyProblem[],
    /** `copy_check` of a template (D-585): the rules its body fails, by path. */
    readonly templateProblems?: TemplateProblem[]
  ) {
    super(`Setting change refused: ${reason}${key ? ` (${key})` : ''}`)
  }
}

export const OPEN_STATUSES = ['pending_principal', 'pending_owner', 'approved', 'scheduled']

/** The Pemilik-only switch of D-561 (registry `settings`). */
export const OWNER_APPROVAL_KEY = 'approvals.staff_changes_need_owner'

/* ----------------------------------------------------------------------
 * Targets
 * -------------------------------------------------------------------- */

interface ScopeColumns {
  level: RowLevel
  region_id: number | null
  school_id: number | null
  user_id: number | null
  staff_user_id: number | null
}

function columnsOf(target: Target): ScopeColumns {
  return {
    level: target.level,
    region_id: 'regionId' in target ? target.regionId : null,
    school_id: target.level === 'school' ? target.schoolId : null,
    user_id: null,
    staff_user_id: null,
  }
}

export function targetOf(row: ScopeColumns): Target {
  if (row.level === 'global') return { level: 'global' }
  if (row.level === 'school') return { level: 'school', schoolId: Number(row.school_id) }
  if (row.level === 'user') throw new Error('Personal values do not go through the change flow')
  return { level: row.level, regionId: Number(row.region_id) }
}

function scopeIdOf(target: Target) {
  if (target.level === 'global') return null
  return target.level === 'school' ? target.schoolId : target.regionId
}

/** `trial.default_days @ school:12`, the key of an audit change. */
export function labelOf(key: string, target: Target) {
  if (target.level === 'global') return `${key} @ global`
  if (target.level === 'school') return `${key} @ school:${target.schoolId}`
  return `${key} @ ${target.level}:${target.regionId}`
}

function whereTarget(query: any, columns: ScopeColumns) {
  query.where('level', columns.level)
  for (const column of ['region_id', 'school_id', 'user_id', 'staff_user_id'] as const) {
    const value = columns[column]
    if (value === null) query.whereNull(column)
    else query.where(column, value)
  }
  return query
}

/**
 * The version of a target: the value row's version, else the last
 * history version, else 0. Kept rising across a clear, so a request
 * proposed before a clear and a new value never matches by accident.
 */
async function versionOf(client: QueryClientContract, key: string, columns: ScopeColumns) {
  const row = (await whereTarget(client.from('setting_values').where('key', key), columns)
    .select('version')
    .forUpdate()
    .first()) as { version: number } | undefined
  if (row) return { version: row.version, exists: true }
  const history = (await whereTarget(
    client.from('config_versions').where({ subject_kind: 'setting', subject_key: key }),
    columns
  )
    .max('version as version')
    .first()) as { version: number | null } | undefined
  return { version: history?.version ?? 0, exists: false }
}

/** The region ids above a region, nearest first, with their levels. */
async function ancestorsOf(client: QueryClientContract, regionId: number) {
  const result = await client.rawQuery(
    `WITH RECURSIVE up AS (
       SELECT id, parent_id, level, 0 AS depth FROM regions WHERE id = ?
       UNION ALL
       SELECT r.id, r.parent_id, r.level, up.depth + 1 FROM regions r JOIN up ON r.id = up.parent_id
         WHERE up.depth < 5
     )
     SELECT id, level FROM up WHERE depth > 0`,
    [regionId]
  )
  return result.rows as { id: number; level: string }[]
}

/** The province, regency and district a school sits in, top down. */
async function regionScopesOfSchool(
  client: QueryClientContract,
  schoolId: number
): Promise<ScopeColumns[]> {
  const school = (await client
    .from('schools as s')
    .leftJoin('regions as r', 'r.id', 's.region_id')
    .where('s.id', schoolId)
    .select('s.region_id', 's.district_id', 'r.parent_id as province_id')
    .first()) as
    { region_id: number | null; district_id: number | null; province_id: number | null } | undefined
  const scopes: ScopeColumns[] = []
  if (school?.province_id)
    scopes.push(columnsOf({ level: 'province', regionId: school.province_id }))
  if (school?.region_id) scopes.push(columnsOf({ level: 'regency', regionId: school.region_id }))
  if (school?.district_id)
    scopes.push(columnsOf({ level: 'district', regionId: school.district_id }))
  return scopes
}

/** The rows that decide the value in force at a target (the target and every level above). */
async function chainRows(
  client: QueryClientContract,
  entry: SettingEntry,
  target: Target
): Promise<ValueRow[]> {
  const scopes: ScopeColumns[] = [columnsOf({ level: 'global' })]
  if (target.level === 'school') {
    scopes.push(...(await regionScopesOfSchool(client, target.schoolId)))
  } else if (target.level !== 'global') {
    for (const region of await ancestorsOf(client, target.regionId)) {
      if (['province', 'regency', 'district'].includes(region.level)) {
        scopes.push(columnsOf({ level: region.level as 'province', regionId: region.id }))
      }
    }
  }
  if (target.level !== 'global') scopes.push(columnsOf(target))

  // A secret is read and decrypted only here, in the staff transaction (checkItem keeps
  // school proposers away from secret entries).
  const secret = hasSecret(entry.type)
  const rows = (await client
    .from('setting_values')
    .where('key', entry.key)
    .whereNotNull(secret ? 'value_encrypted' : 'value')
    .where((query) => {
      for (const scope of scopes) query.orWhere((q: any) => whereTarget(q, scope))
    })
    .select('level', secret ? 'value_encrypted' : 'value', 'locked', 'region_id', 'school_id')) as {
    level: RowLevel
    value?: SettingValue
    value_encrypted?: string
    locked: boolean
    region_id: number | null
    school_id: number | null
  }[]
  const out: ValueRow[] = []
  for (const row of rows) {
    let value = row.value as SettingValue
    if (secret) {
      try {
        value = secretValues.open(entry.key, row, row.value_encrypted!)
      } catch {
        // Not readable with this app key: counts as not set, a new value replaces it.
        continue
      }
    }
    out.push({
      level: row.level,
      value,
      locked: row.locked,
      scopeId: row.region_id ?? row.school_id ?? null,
    })
  }
  return out
}

/** How many schools a target reaches, for the summary (§8). */
async function schoolsReached(client: QueryClientContract, target: Target) {
  if (target.level === 'school') return 1
  const query = client.from('schools as s')
  if (target.level === 'regency') query.where('s.region_id', target.regionId)
  if (target.level === 'district') query.where('s.district_id', target.regionId)
  if (target.level === 'province') {
    query.join('regions as r', 'r.id', 's.region_id').where('r.parent_id', target.regionId)
  }
  const row = (await query.count('* as total').first()) as { total: string | number } | undefined
  return Number(row?.total ?? 0)
}

/* ----------------------------------------------------------------------
 * Checks
 * -------------------------------------------------------------------- */

function readEnvOf(entry: SettingEntry) {
  return entry.env ? process.env[entry.env] : undefined
}

function isOwner(staff: StaffUser) {
  return hasRole(staff, 'owner')
}

/**
 * With a client the switch is read from the global row under FOR SHARE, so
 * the route a write takes cannot race a change of the switch itself.
 */
async function ownerApprovalNeeded(client?: QueryClientContract) {
  if (!client) return settings.get<boolean>(OWNER_APPROVAL_KEY)
  const entry = registry.get(OWNER_APPROVAL_KEY)
  const row = (await client
    .from('setting_values')
    .where({ key: OWNER_APPROVAL_KEY, level: 'global' })
    .whereNotNull('value')
    .select('value', 'locked')
    .forShare()
    .first()) as { value: SettingValue; locked: boolean } | undefined
  const rows: ValueRow[] = row
    ? [{ level: 'global', value: row.value, locked: row.locked, scopeId: null }]
    : []
  return resolveSetting(entry, rows, () => readEnvOf(entry)).value as boolean
}

function entryOf(key: string) {
  if (!registry.has(key)) throw new ChangeRefusedException('unknown_setting', key)
  return registry.get(key)
}

/**
 * What the registry allows for an item, apart from rights: level, secret,
 * value type and lock. Checked on propose and again on apply, since the
 * registry can change while a request waits.
 */
export function structuralRefusal(
  entry: SettingEntry,
  level: RowLevel,
  item: { value?: unknown; clear?: boolean; locked?: boolean }
): Refusal | null {
  const kind = level === 'global' || level === 'school' ? level : 'region'
  if (!entry.levels.includes(kind as (typeof entry.levels)[number])) return 'level_not_allowed'
  if (!item.clear && !isValidValue(entry.type, item.value)) return 'invalid_value'
  if (!item.clear && entry.allowed && !entry.allowed(item.value as SettingValue)) {
    return 'invalid_value'
  }
  // Colour pairs must stay readable (inventory "Contrast check", WCAG AA).
  if (!item.clear && contrastProblems(entry, item.value).length > 0) return 'low_contrast'
  if (item.locked && (!entry.lockable || level === 'school')) return 'not_lockable'
  return null
}

/**
 * A school's change under a lock set at Global or Wilayah (§4.3): the
 * school value would stay inert, so it is refused (`locked_above`).
 * Clearing the school's own inert value stays allowed. Checked on
 * propose, again in the write, and when the change applies.
 */
async function isLockedAbove(
  client: QueryClientContract,
  entry: SettingEntry,
  target: Target,
  item: { clear?: boolean }
) {
  if (target.level !== 'school' || item.clear || !entry.lockable) return false
  return resolveSetting(entry, await chainRows(client, entry, target)).lockedAt !== null
}

/**
 * A staff set under a lock held by a level above the target, at any
 * level (RS-83): the value would stay inert, so it is refused. The
 * target's own lock does not count (changing or lifting it is the
 * point), and a clear stays allowed.
 */
async function isLockedAboveTarget(
  client: QueryClientContract,
  entry: SettingEntry,
  input: ChangeInput
) {
  if (input.clear || input.target.level === 'global' || !entry.lockable) return false
  const scopeId = scopeIdOf(input.target)
  const rows = await chainRows(client, entry, input.target)
  const above = rows.filter((row) => !(row.level === input.target.level && row.scopeId === scopeId))
  return resolveSetting(entry, above).lockedAt !== null
}

async function refuseLockedAbove(
  client: QueryClientContract,
  proposer: Proposer,
  entry: SettingEntry,
  input: ChangeInput
) {
  const locked =
    proposer.kind === 'school'
      ? await isLockedAbove(client, entry, input.target, input)
      : await isLockedAboveTarget(client, entry, input)
  if (locked) throw new ChangeRefusedException('locked_above', entry.key)
}

/** Type, level, lock and right of one item for this proposer (on propose and on approve). */
async function checkItem(proposer: Proposer, input: ChangeInput) {
  const entry = entryOf(input.key)
  const refusal = structuralRefusal(entry, input.target.level, input)
  if (refusal) throw new ChangeRefusedException(refusal, entry.key)
  await checkRight(proposer, entry, input.target)
  return entry
}

/**
 * The proposer's right on one item: Pemilik-only, power and scope. Also
 * run when a scheduled change applies (§10), on the stored item.
 */
async function checkRight(proposer: Proposer, entry: SettingEntry, target: Target) {
  const refusal = await rightRefusal(proposer, entry, target)
  if (refusal) throw new ChangeRefusedException(refusal, entry.key)
}

/**
 * The refusal `checkItem` would throw for one setting item, or null: the
 * registry's rules (`structuralRefusal`) and the proposer's right, without
 * the database rules (lock above, open request, no change). For pages
 * that offer only what the change flow accepts (the settings editor's
 * dry run, D-589). Staff access must be loaded (`loadStaffAccess`).
 */
export async function changeRefusal(
  proposer: Proposer,
  entry: SettingEntry,
  target: Target,
  item: { value?: unknown; clear?: boolean; locked?: boolean },
  scopes?: ScopeMemo
): Promise<Refusal | null> {
  return (
    structuralRefusal(entry, target.level, item) ??
    (await rightRefusal(proposer, entry, target, scopes))
  )
}

/**
 * Scope answers already looked up, by power, for one proposer and one
 * target: a page that asks for many entries at the same target (the
 * settings editor) reads each power's scope once instead of per entry.
 */
export type ScopeMemo = Map<string, Promise<boolean>>

function memoised(scopes: ScopeMemo | undefined, key: string, look: () => Promise<boolean>) {
  if (!scopes) return look()
  let answer = scopes.get(key)
  if (!answer) {
    answer = look()
    scopes.set(key, answer)
  }
  return answer
}

/** The body of `checkRight`: the refusal, or null when the proposer may change it. */
async function rightRefusal(
  proposer: Proposer,
  entry: SettingEntry,
  target: Target,
  scopes?: ScopeMemo
): Promise<Refusal | null> {
  if (proposer.kind === 'staff') {
    const staff = proposer.staff
    if (entry.ownerOnly && !isOwner(staff)) return 'owner_only'
    if (!isOwner(staff)) {
      const power = entry.changeBy.staff as StaffAbility | undefined
      if (!power || !staffCan(staff, power)) return 'no_power'
      // A setting routed like a switch reaches every school (D-576).
      if (SWITCH_LIKE_SETTINGS.has(entry.key) && !schoolScopeOf(staff, power).all) {
        return 'out_of_scope'
      }
      if (
        target.level === 'school' &&
        !(await memoised(scopes, `school:${power}:${target.schoolId}`, () =>
          withinScope(staff, power, target.schoolId)
        ))
      ) {
        return 'out_of_scope'
      }
      // One region rule for settings and switches (D-578).
      if (
        'regionId' in target &&
        !(await memoised(scopes, `region:${power}:${target.regionId}`, () =>
          regionWithinScope(staff, power, target.regionId)
        ))
      ) {
        return 'out_of_scope'
      }
    }
    return null
  }
  if (entry.ownerOnly) return 'owner_only'
  // Secrets are Tim SIGRAK's (integrations); the school app never reads or writes one.
  if (hasSecret(entry.type)) return 'no_power'
  if (target.level !== 'school' || target.schoolId !== proposer.schoolId) return 'out_of_scope'
  const allowed =
    proposer.role === 'principal' ||
    (proposer.role === 'operator' && entry.changeBy.school === 'operator')
  if (!entry.changeBy.school || !allowed) return 'no_power'
  return null
}

/**
 * A feature item's registry rules (target kind, value, lock), apart
 * from rights and the database. Checked on propose and on apply.
 */
function checkFeatureStructure(input: FeatureChangeInput) {
  const entry = featureRegistry.has(input.key) ? featureRegistry.get(input.key) : null
  const refusal = featureStructuralRefusal(entry, input.target, {
    value: input.clear ? undefined : valueOfInput(input),
    clear: input.clear,
    locked: input.locked,
  })
  if (refusal) throw new ChangeRefusedException(refusal, input.key)
  return entry!
}

/**
 * The proposer's right on a feature target (D-576 *Plan mapping like a
 * switch*): staff only, with `features.manage` (Pemilik always).
 *
 * - Global, plan and rollout reach every school: the power must reach
 *   every school (`schoolScopeOf(...).all`).
 * - A level target reaches that level everywhere: a grant without an
 *   area whose levels include it (`coversLevel` on an unlimited area).
 * - A region target: the one region rule of D-578 (`regionWithinScope`:
 *   a grant without a level limit whose area is unlimited or names the
 *   region or one above it; a level-limited grant would reach the
 *   region's other levels too).
 * - A school target: the school within the power's scope.
 */
async function checkFeatureRight(proposer: Proposer, key: string, target: FeatureTarget) {
  if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', key)
  const staff = proposer.staff
  if (isOwner(staff)) return
  const power: StaffAbility = 'features.manage'
  if (!staffCan(staff, power)) throw new ChangeRefusedException('no_power', key)
  if (target.kind === 'school') {
    if (!(await withinScope(staff, power, target.schoolId))) {
      throw new ChangeRefusedException('out_of_scope', key)
    }
    return
  }
  const scope = schoolScopeOf(staff, power)
  if (scope.all) return
  const allowed =
    target.kind === 'level'
      ? coversLevel(staff, power, target.ref as SchoolLevel) &&
        scope.areas.some(
          (area) =>
            area.regionIds.length === 0 &&
            area.schoolIds.length === 0 &&
            area.levels.includes(target.ref as SchoolLevel)
        )
      : target.kind === 'region'
        ? await regionWithinScope(staff, power, target.regionId)
        : false
  if (!allowed) throw new ChangeRefusedException('out_of_scope', key)
}

/** A role power item's code rules (D-578), checked on propose and on apply. */
function checkRolePowerStructure(input: RolePowerChangeInput) {
  const refusal = rolePowerStructuralRefusal(input)
  if (refusal) throw new ChangeRefusedException(refusal, input.key)
}

/**
 * The proposer's right on a role power (D-578): staff only; Pemilik
 * always; anyone else needs `access.manage` reaching every school (the
 * matrix applies everywhere) and must not hold the role (`own_role`).
 */
function checkRolePowerRight(proposer: Proposer, role: StaffRole, key: string) {
  if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', key)
  const staff = proposer.staff
  if (isOwner(staff)) return
  const power: StaffAbility = 'access.manage'
  if (!staffCan(staff, power)) throw new ChangeRefusedException('no_power', key)
  if (hasRole(staff, role)) throw new ChangeRefusedException('own_role', key)
  if (!schoolScopeOf(staff, power).all) throw new ChangeRefusedException('out_of_scope', key)
}

/** A school role power item's code rules (D-690), checked on propose. */
function checkSchoolRolePowerStructure(input: SchoolRolePowerChangeInput) {
  const refusal = schoolRolePowerStructuralRefusal(input)
  if (refusal) throw new ChangeRefusedException(refusal, input.key)
}

/**
 * The proposer's right on a school's role power (D-690). Staff: Pemilik
 * always; anyone else needs `access.manage` reaching the school. School:
 * only its own cells, by its operator or principal (the route sends the
 * operator's change to the principal). The operator's own added roles
 * need the database: `checkOwnSchoolRoles`.
 */
async function checkSchoolRolePowerRight(proposer: Proposer, key: string, schoolId: number) {
  if (proposer.kind === 'staff') {
    const staff = proposer.staff
    if (isOwner(staff)) return
    const power: StaffAbility = 'access.manage'
    if (!staffCan(staff, power)) throw new ChangeRefusedException('no_power', key)
    if (!(await withinScope(staff, power, schoolId))) {
      throw new ChangeRefusedException('out_of_scope', key)
    }
    return
  }
  if (schoolId !== proposer.schoolId) throw new ChangeRefusedException('out_of_scope', key)
  if (proposer.role !== 'principal' && proposer.role !== 'operator') {
    throw new ChangeRefusedException('no_power', key)
  }
}

/** Refuses an operator's change to the column of an added role they hold in this school (D-690). */
async function checkOwnSchoolRoles(
  client: QueryClientContract,
  proposer: Proposer,
  inputs: SchoolRolePowerChangeInput[]
) {
  if (inputs.length === 0 || proposer.kind !== 'school' || proposer.role !== 'operator') return
  const held = await addedRolesHeldBy(client, proposer.schoolId, proposer.userId)
  const own = inputs.find((input) => held.has(input.role))
  if (own) throw new ChangeRefusedException('school_power_own_role', own.key)
}

/**
 * Why a stored school role power item may not be applied (D-690), or
 * null: a cell or scope the catalogue no longer allows (also a row
 * changed outside the flow), a school's request whose proposer is no
 * longer known (their account is gone, so the own-role rule cannot be
 * checked), or an operator who meanwhile holds the added role of the
 * column. The principal's own change has no such limit.
 */
async function schoolRolePowerFault(
  client: QueryClientContract,
  request: RequestRow,
  item: ItemRow
): Promise<'school_power_locked' | 'school_power_no_proposer' | 'school_power_own_role' | null> {
  const cell = parseSchoolRolePowerKey(item.subject_key)
  const structural =
    item.level === 'school'
      ? schoolRolePowerStructuralRefusal({
          key: item.subject_key,
          target: targetOf(item),
          scope: item.new_value,
          clear: item.clears,
        })
      : 'level_not_allowed'
  // A school's request only ever holds its own cells.
  const foreign =
    request.origin === 'school' && idOrNull(item.school_id) !== idOrNull(request.school_id)
  if (structural || foreign || !cell) return 'school_power_locked'
  if (request.origin !== 'school') return null
  const proposerId = idOrNull(request.proposed_by_user_id)
  if (proposerId === null) return 'school_power_no_proposer'
  if (proposerId === idOrNull(request.principal_decided_by)) return null
  const held = await addedRolesHeldBy(client, Number(item.school_id), proposerId)
  return held.has(cell.role) ? 'school_power_own_role' : null
}

/** A staff scope item's code rules (D-580), checked on propose. */
function checkStaffScopeStructure(input: StaffScopeChangeInput) {
  const refusal = staffScopeStructuralRefusal(input)
  if (refusal) throw new ChangeRefusedException(refusal, input.key)
}

/**
 * The proposer's right on staff scopes (D-580): staff only; Pemilik
 * always; anyone else needs `access.manage` reaching every school. The
 * guards on the account (`staffScopeGuard`) need the database and are
 * checked with `checkStaffScopeGuards`.
 */
function checkStaffScopeRight(proposer: Proposer, key: string) {
  if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', key)
  const staff = proposer.staff
  if (isOwner(staff)) return
  const power: StaffAbility = 'access.manage'
  if (!staffCan(staff, power)) throw new ChangeRefusedException('no_power', key)
  if (!schoolScopeOf(staff, power).all) throw new ChangeRefusedException('out_of_scope', key)
}

/** The guards of D-580 for every staff scope input, the target roles read in one query. */
async function checkStaffScopeGuards(
  client: QueryClientContract,
  proposer: Proposer,
  inputs: StaffScopeChangeInput[]
) {
  if (inputs.length === 0) return
  if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', inputs[0].key)
  const held = await rolesHeldBy(
    client,
    inputs.map((input) => input.staffId)
  )
  for (const input of inputs) {
    const refusal = staffScopeGuard(
      proposer.staff,
      input.staffId,
      held.get(input.staffId) ?? [],
      input.role
    )
    if (refusal) throw new ChangeRefusedException(refusal, input.key)
  }
}

/**
 * A text item's key, target, value and copy rules (D-581): a known lang
 * key, Global or a school with a term key, and a text that passes every
 * copy rule with the default's `{placeholders}`. Checked on propose, on
 * the principal's approval and (as a fault) on apply.
 */
function checkTextStructure(input: {
  key: string
  target: unknown
  value?: unknown
  clear?: boolean
}) {
  const refusal = textStructuralRefusal(input)
  if (refusal) throw new ChangeRefusedException(refusal, input.key)
  if (input.clear) return
  const problems = textCopyProblems(input.key, input.value as string)
  if (problems.length > 0) {
    throw new ChangeRefusedException('copy_check', input.key, undefined, problems)
  }
}

/**
 * The proposer's right on a text (D-581). Staff: Pemilik always; anyone
 * else needs `texts.manage`, reaching every school for Global and the
 * school for a school's term. School: only its own school's terms, by
 * its operator or principal (the route sends the operator's change to
 * the principal). Whether a school key is a term is the structure's.
 */
async function checkTextRight(proposer: Proposer, key: string, target: TextTarget) {
  const refusal = await textRightRefusal(proposer, target)
  if (refusal) throw new ChangeRefusedException(refusal, key)
}

/**
 * The body of `checkTextRight`: the refusal, or null when the proposer
 * may change a text at `target`. It does not depend on the key, so a
 * page that offers only what the change flow accepts (Teks dan istilah
 * at a Sekolah, D-590) runs it once and checks each key's structure
 * (`textStructuralRefusal`) on its own. Staff access must be loaded
 * (`loadStaffAccess`).
 */
export async function textRightRefusal(
  proposer: Proposer,
  target: TextTarget
): Promise<'no_power' | 'out_of_scope' | null> {
  if (proposer.kind === 'staff') {
    const staff = proposer.staff
    if (isOwner(staff)) return null
    const power: StaffAbility = 'texts.manage'
    if (!staffCan(staff, power)) return 'no_power'
    if (target.level === 'global') return schoolScopeOf(staff, power).all ? null : 'out_of_scope'
    return (await withinScope(staff, power, target.schoolId)) ? null : 'out_of_scope'
  }
  if (target.level !== 'school' || target.schoolId !== proposer.schoolId) return 'out_of_scope'
  if (proposer.role !== 'principal' && proposer.role !== 'operator') return 'no_power'
  return null
}

/** The target of a stored text item. */
function textTargetOf(item: ScopeColumns): TextTarget {
  return item.school_id === null
    ? { level: 'global' }
    : { level: 'school', schoolId: Number(item.school_id) }
}

/** A template item's key, target and body rules (D-585); checked on propose and on apply. */
function checkTemplateStructure(input: {
  key: string
  target: unknown
  body?: unknown
  clear?: boolean
}) {
  const refusal = templateStructuralRefusal(input)
  if (refusal) {
    throw new ChangeRefusedException(
      refusal.reason,
      input.key,
      undefined,
      undefined,
      refusal.problems
    )
  }
}

/**
 * The proposer's right on a template (D-585, D-586). A message template
 * or a print frame part: Tim SIGRAK only, Pemilik always; anyone else
 * needs `message_templates.manage` (a message template) or
 * `document_templates.manage` (a frame part), reaching every school for
 * Nasional and the Wilayah for a Wilayah. A school's letterhead or
 * signers: its own operator or principal only, never staff.
 */
async function checkTemplateRight(proposer: Proposer, key: string, target: TemplateTarget) {
  if (isSchoolTemplateKey(key)) {
    if (proposer.kind !== 'school' || !['operator', 'principal'].includes(proposer.role)) {
      throw new ChangeRefusedException('no_power', key)
    }
    if (target.level !== 'school' || target.schoolId !== proposer.schoolId) {
      throw new ChangeRefusedException('out_of_scope', key)
    }
    return
  }
  if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', key)
  if (target.level === 'school') throw new ChangeRefusedException('level_not_allowed', key)
  const staff = proposer.staff
  if (isOwner(staff)) return
  const power: StaffAbility = isFrameKey(key)
    ? 'document_templates.manage'
    : 'message_templates.manage'
  if (!staffCan(staff, power)) throw new ChangeRefusedException('no_power', key)
  if (target.level === 'global') {
    if (!schoolScopeOf(staff, power).all) throw new ChangeRefusedException('out_of_scope', key)
    return
  }
  if (!(await regionWithinScope(staff, power, target.regionId))) {
    throw new ChangeRefusedException('out_of_scope', key)
  }
}

/** The target of a stored template item; null for columns a template never takes. */
function storedTemplateTargetOf(item: ScopeColumns) {
  return templateTargetOf(item)
}

/**
 * The settings routed like a switch (D-576): changes wait for Pemilik
 * whatever `approvals.staff_changes_need_owner` says, and only staff
 * whose power reaches every school may propose them.
 */
const SWITCH_LIKE_SETTINGS: ReadonlySet<string> = new Set([
  'features.plan_mapping',
  // The public-site flags on Sakelar fitur wait for Pemilik like switches (D-577).
  'site.shipped',
  'site.links',
  // The fields a staff scope may name wait for Pemilik like the scopes themselves (D-580).
  'staff.scope_fields',
])

/**
 * A switch, role power, staff scope, text, template or school role
 * power item, or a setting routed like a switch (`features.plan_mapping`): staff other than Pemilik
 * always wait for Pemilik (D-576, D-578, D-580, D-581).
 */
function routedLikeSwitch(input: AnyChangeInput) {
  return (
    isFeatureInput(input) ||
    isRolePowerInput(input) ||
    isStaffScopeInput(input) ||
    isTextInput(input) ||
    isTemplateInput(input) ||
    isSchoolRolePowerInput(input) ||
    SWITCH_LIKE_SETTINGS.has(input.key)
  )
}

/** The item columns of a feature target; a region or school that cannot hold one is `invalid_value`. */
async function featureColumns(client: QueryClientContract, input: FeatureChangeInput) {
  const columns = await featureColumnsOf(client, input.target)
  if (!columns) throw new ChangeRefusedException('invalid_value', input.key)
  return columns
}

/**
 * A package import (§12, D-575) always needs Pemilik: Pemilik's own
 * import is confirmed with a fresh code, anyone else's waits as
 * `pending_owner` whatever `approvals.staff_changes_need_owner` says.
 */
async function routeOf(
  proposer: Proposer,
  entries: SettingEntry[],
  client?: QueryClientContract,
  needsOwner = false,
  /** A school's term, template or role power: the operator's change waits for the principal (D-581). */
  needsPrincipal = false
): Promise<Route> {
  if (proposer.kind === 'staff') {
    if (isOwner(proposer.staff)) return 'owner_confirm'
    // A package import, a feature switch or `features.plan_mapping` (D-576).
    if (needsOwner) return 'pending_owner'
    return (await ownerApprovalNeeded(client)) ? 'pending_owner' : 'apply'
  }
  if (proposer.role === 'principal') return 'apply'
  return needsPrincipal || entries.some((entry) => entry.schoolApproval === 'principal')
    ? 'pending_principal'
    : 'apply'
}

/* ----------------------------------------------------------------------
 * Summary (§8)
 * -------------------------------------------------------------------- */

export interface SummaryItem {
  key: string
  /** The row's columns as a setting target (Global for plan, level and rollout switch targets). */
  target: Target
  /** A setting, a feature switch or a role power item. */
  subject: Subject
  /** A feature switch item's target. */
  feature?: FeatureTarget
  /** The switch target as pages show it (kind, ref, region or school name); null for a setting. */
  featureTarget: FeatureTargetView | null
  /** A role power item's cell (`key` is `<role>:<ability>`); absent for other items. */
  rolePower?: { role: StaffRole; ability: StaffAbility }
  /** A staff scope item's person, role and scopes with names (`key` is `<staffId>:<role>`). */
  staffScope?: StaffScopeView
  /** A text item's lang-file text and its own override's status now (`key` is the lang key). */
  text?: TextView
  /** A template item's name and its own version's status now (`key` is the template key). */
  template?: TemplateView
  /**
   * A school role power item (`key` is `<role>:<power>`): the cell's code
   * default, what it reads as while `current` or `next` is null.
   */
  defaultScope?: Scope | null
  /** The entry holds a secret: `current` and `next` are markers (`SecretMarker`). */
  secret: boolean
  /** The value in force at the target now. */
  current: SettingValue
  /** Where the current value comes from. */
  source: Source
  /** The value in force at the target after the change (the inherited one for a clear). */
  next: SettingValue
  clears: boolean
  locked: boolean
  /** The server's env sets this value: the change is stored but has no effect while it does. */
  envWins: boolean
  /** Schools the target reaches. */
  schools: number
  /** The target's own row stays as it is (value, lock, presence): nothing to write. */
  unchanged: boolean
  /** The target's version now (kept in the draft as `baseVersion`). */
  version: number
}

/** A text item's lang-file text and its own override's status (null without one). */
export interface TextView {
  defaultText: string | null
  status: TextStatus | null
}

/** A template item's name (lang key) and the status of the target's own version (null without one). */
export interface TemplateView {
  nameKey: string
  status: TemplateStatus | null
}

export interface Summary {
  items: SummaryItem[]
  route: Route
}

function sameValue(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b)
}

async function summaryItem(
  client: QueryClientContract,
  entry: SettingEntry,
  input: ChangeInput
): Promise<SummaryItem> {
  const rows = await chainRows(client, entry, input.target)
  const before = resolveSetting(entry, rows)
  const own = (row: ValueRow) =>
    row.level === input.target.level && row.scopeId === scopeIdOf(input.target)
  const others = rows.filter((row) => !own(row))
  const after = resolveSetting(
    entry,
    input.clear
      ? others
      : [
          ...others,
          {
            level: input.target.level,
            value: input.value as SettingValue,
            locked: Boolean(input.locked),
            scopeId: scopeIdOf(input.target),
          },
        ]
  )
  const envRaw = readEnvOf(entry)
  const mine = rows.find(own)
  // From the settings editor (`fixHere`), a value set where none is stored
  // fixes it at this level, even when it equals the inherited one (RS-83,
  // D-589); at global, with no parent to inherit from, setting the default
  // unlocked still changes nothing. Elsewhere only the result counts.
  const unchanged = input.clear
    ? !mine
    : mine
      ? sameValue(mine.value, input.value) && mine.locked === Boolean(input.locked)
      : input.fixHere && input.target.level !== 'global'
        ? false
        : !input.locked && sameValue(before.value, input.value)
  const secret = hasSecret(entry.type)
  return {
    key: entry.key,
    target: input.target,
    subject: 'setting',
    featureTarget: null,
    secret,
    current: secret ? storedMarker(before.value) : before.value,
    source: before.source,
    next: secret
      ? secretChangeMarker(entry.type, before.value, input.value, Boolean(input.clear))
      : after.value,
    clears: Boolean(input.clear),
    locked: Boolean(input.locked),
    envWins: resolveSetting(entry, [], () => envRaw).source.kind === 'env',
    schools: await schoolsReached(client, input.target),
    unchanged,
    version: await currentVersion(client, entry.key, columnsOf(input.target)),
  }
}

/** What a secret's old value shows: that one is stored, or nothing. */
function storedMarker(value: SettingValue) {
  return isEmptySecret(value) ? null : secretMarker('set')
}

/**
 * A feature item's summary: the target's own value now and after (the
 * code default for an empty Global target, else null: the steps below
 * decide), the schools it reaches and whether the env holds the switch.
 */
async function featureSummaryItem(
  client: QueryClientContract,
  input: FeatureChangeInput,
  names?: Map<string, string | null>
): Promise<SummaryItem> {
  const entry = featureRegistry.get(input.key)
  const columns = await featureColumns(client, input)
  const { version, row } = await featureVersionOf(client, input.key, input.target, columns)
  const current = featureValueOf(entry, input.target, row)
  const value = valueOfInput(input)
  const next = value ?? featureValueOf(entry, input.target, null)
  const unchanged = input.clear
    ? !row
    : row
      ? current === value && row.locked === Boolean(input.locked)
      : input.target.kind === 'global' && !input.locked && current === value
  // The evaluator's own env reader: the summary and the answer agree (§6.1 step 1).
  const env = featureEnvOf(entry)
  const target = targetOf(columns)
  return {
    key: entry.key,
    target,
    subject: 'feature',
    feature: input.target,
    featureTarget: featureTargetView(
      input.target,
      (names ?? (await featureRefNamesOf(client, [input.target]))).get(
        featureRefKey(input.target)
      ) ?? null
    ),
    secret: false,
    current,
    source: row
      ? { kind: 'value', level: columns.level, scopeId: columns.region_id ?? columns.school_id }
      : { kind: 'default' },
    next,
    clears: Boolean(input.clear),
    locked: Boolean(input.locked),
    envWins: Boolean(env.env || env.envOff),
    schools: await featureSchoolsReached(client, input.key, input.target, columns, {
      percent: input.target.kind === 'rollout' ? ((value ?? current) as number | null) : null,
    }),
    unchanged,
    version,
  }
}

/**
 * A role power item's summary: the cell now (its row, else the code
 * default) and after. Schools 0: the matrix is Tim SIGRAK's.
 */
async function rolePowerSummaryItem(
  client: QueryClientContract,
  input: RolePowerChangeInput,
  states?: Map<string, { version: number; row: { granted: boolean; version: number } | null }>
): Promise<SummaryItem> {
  const { version, row } =
    states?.get(input.key) ?? (await rolePowerVersionOf(client, input.role, input.ability))
  const current = rolePowerValueOf(input.role, input.ability, row)
  return {
    key: input.key,
    target: { level: 'global' },
    subject: 'role_power',
    featureTarget: null,
    rolePower: { role: input.role, ability: input.ability },
    secret: false,
    current,
    source: row ? { kind: 'value', level: 'global', scopeId: null } : { kind: 'default' },
    next: input.granted,
    clears: false,
    locked: false,
    envWins: false,
    schools: 0,
    unchanged: current === input.granted,
    version,
  }
}

/**
 * A school role power item's summary: the school's own scope now and
 * after, null where the code default applies (`defaultScope`).
 */
function schoolRolePowerSummaryItem(
  input: SchoolRolePowerChangeInput,
  states: Map<string, SchoolCellState>
): SummaryItem {
  const schoolId = input.target.schoolId
  const state = states.get(schoolCellRef({ schoolId, key: input.key }))
  const current = state?.scope ?? null
  const next = input.clear ? null : (input.scope ?? null)
  return {
    key: input.key,
    target: input.target,
    subject: 'school_role_power',
    featureTarget: null,
    defaultScope: defaultScopeOfKey(input.key),
    secret: false,
    current,
    source:
      current === null
        ? { kind: 'default' }
        : { kind: 'value', level: 'school', scopeId: schoolId },
    next,
    clears: Boolean(input.clear),
    locked: false,
    envWins: false,
    schools: 1,
    // A stored scope the catalogue dropped reads as the default, but its row can still be cleared.
    unchanged: input.clear ? !state?.exists : current === next,
    version: state?.version ?? 0,
  }
}

/**
 * The summaries of staff scope items, in input order: the assignment's
 * scope now and the cleaned scope after (`cleanedScopeFor`), with the
 * person's, regions' and schools' names read in one batch. Schools 0:
 * a scope is Tim SIGRAK's. A role no longer held is `role_gone`.
 */
async function staffScopeSummaryItems(
  client: QueryClientContract,
  inputs: StaffScopeChangeInput[],
  states: Map<string, AssignmentState>
): Promise<SummaryItem[]> {
  const cleaned: { input: StaffScopeChangeInput; state: AssignmentState; next: StaffScopeValue }[] =
    []
  for (const input of inputs) {
    const state = states.get(input.key)
    if (!state?.scope) throw new ChangeRefusedException('role_gone', input.key)
    const next = await cleanedScopeFor(client, input.role, input.scope, state.scope)
    // A level or field neither offered nor held, or a region or school that cannot be
    // named: refused, never dropped (D-580).
    if (!next) throw new ChangeRefusedException('scope_value', input.key)
    cleaned.push({ input, state, next })
  }
  const name = await staffScopeNamer(
    client,
    cleaned.map(({ input, state, next }) => ({
      key: input.key,
      scope: next,
      previous: state.scope,
    }))
  )
  return cleaned.map(({ input, state, next }) => ({
    key: input.key,
    target: { level: 'global' },
    subject: 'staff_scope',
    featureTarget: null,
    staffScope: name({ key: input.key, scope: next, previous: state.scope }) ?? undefined,
    secret: false,
    current: state.scope as unknown as SettingValue,
    source: { kind: 'value', level: 'global', scopeId: null },
    next: next as unknown as SettingValue,
    clears: false,
    locked: false,
    envWins: false,
    schools: 0,
    unchanged: sameScope(state.scope, next),
    version: state.version,
  }))
}

/**
 * A text item's summary: the text in force at the target now (the own
 * active override, else Global's for a school, else the file) and after
 * (the text above for a reset). Saving again an override that is not
 * active (a changed default) is a change even with the same text.
 */
async function textSummaryItem(
  client: QueryClientContract,
  proposer: Proposer,
  input: TextChangeInput
): Promise<SummaryItem> {
  const schoolId = input.target.level === 'school' ? input.target.schoolId : null
  if (schoolId !== null && proposer.kind === 'staff') {
    const school = await client.from('schools').where('id', schoolId).select('id').first()
    if (!school) throw new ChangeRefusedException('invalid_value', input.key)
  }
  const { version } = await textVersionOf(client, input.key, schoolId)
  const now = await textInForce(client, input.key, input.target)
  const unchanged = input.clear
    ? !now.own
    : now.own
      ? now.own.status === 'active' && now.own.value === input.value
      : input.value === now.text
  return {
    key: input.key,
    target: input.target,
    subject: 'text',
    featureTarget: null,
    text: { defaultText: defaultTextOf(input.key), status: now.own?.status ?? null },
    secret: false,
    current: now.text,
    source:
      now.source === 'default'
        ? { kind: 'default' }
        : { kind: 'value', level: now.source, scopeId: now.source === 'school' ? schoolId : null },
    next: input.clear ? now.above : (input.value ?? null),
    clears: Boolean(input.clear),
    locked: false,
    envWins: false,
    schools: await schoolsReached(client, input.target),
    unchanged,
    version,
  }
}

/** The Wilayah of a template target exists at that level; else `invalid_value`. */
async function checkTemplateRegion(client: QueryClientContract, input: TemplateChangeInput) {
  if (input.target.level === 'global' || input.target.level === 'school') return
  const region = await client
    .from('regions')
    .where({ id: input.target.regionId, level: input.target.level })
    .select('id')
    .first()
  if (!region) throw new ChangeRefusedException('invalid_value', input.key)
}

/** Where a template's body in force comes from, as a setting source. */
function templateSourceOf(
  now: Awaited<ReturnType<typeof templateNow>>,
  target: TemplateTarget
): Source {
  if (now.source === 'default' || now.source === 'none') return { kind: 'default' }
  if (now.source === 'national') return { kind: 'value', level: 'global', scopeId: null }
  if (now.sourceRegion) {
    return { kind: 'value', level: now.sourceRegion.level, scopeId: now.sourceRegion.id }
  }
  if (target.level === 'global') return { kind: 'value', level: 'global', scopeId: null }
  return {
    kind: 'value',
    level: target.level,
    scopeId: target.level === 'school' ? target.schoolId : target.regionId,
  }
}

/**
 * A template item's summary: the body in force at the target now (its
 * own version, else for a Wilayah the nearest Wilayah above it or
 * Nasional, else the code default; a school's letterhead or signers has
 * none without its own) and after (the body above for a reset). Saving
 * again a version whose default moved is a change even with the same
 * body.
 */
async function templateSummaryItem(
  client: QueryClientContract,
  input: TemplateChangeInput
): Promise<SummaryItem> {
  await checkTemplateRegion(client, input)
  const { version } = await templateVersionAt(client, input.key, input.target)
  const now = await templateNow(client, input.key, input.target)
  const body = input.clear ? null : (input.body as AnyTemplateBody)
  const unchanged =
    body === null
      ? !now.own
      : now.own
        ? now.own.status === 'active' && sameTemplateBody(input.key, now.own.body, body)
        : now.body !== null && sameTemplateBody(input.key, body, now.body)
  return {
    key: input.key,
    target: input.target,
    subject: 'template',
    featureTarget: null,
    template: { nameKey: templateNameKey(input.key), status: now.own?.status ?? null },
    secret: false,
    current: now.body as unknown as SettingValue,
    source: templateSourceOf(now, input.target),
    next: (body ?? now.above) as unknown as SettingValue,
    clears: Boolean(input.clear),
    locked: false,
    envWins: false,
    schools: await schoolsReached(client, input.target),
    unchanged,
    version,
  }
}

/** An empty secret is a clear: absence means the default (nothing). */
function normalise(inputs: AnyChangeInput[]): AnyChangeInput[] {
  return inputs.map((input) => {
    // A template body keeps no outer spaces and one kind of line end in any text.
    if (isTemplateInput(input)) {
      return input.clear ? input : { ...input, body: normalisedBodyOf(input.key, input.body) }
    }
    // A text keeps no outer spaces and one kind of line end.
    if (isTextInput(input)) {
      return input.clear ? input : { ...input, value: normaliseText(input.value) as string }
    }
    // Only changed cells are stored (D-690): the code default is a clear, whoever sends it.
    if (isSchoolRolePowerInput(input)) {
      if (input.clear || input.scope !== defaultScopeOfKey(input.key)) return input
      const rest = { ...input }
      delete rest.scope
      return { ...rest, clear: true }
    }
    if (!isSettingInput(input)) return input
    if (input.clear || !registry.has(input.key)) return input
    if (!hasSecret(registry.get(input.key).type) || !isEmptySecret(input.value)) return input
    const rest = { ...input }
    delete rest.value
    return { ...rest, clear: true }
  })
}

export function clientFor<T>(
  proposer: Proposer,
  work: (client: QueryClientContract) => Promise<T>
) {
  return proposer.kind === 'staff'
    ? staffTransaction(work)
    : tenantTransaction(work, { schoolId: proposer.schoolId, userId: proposer.userId })
}

/**
 * Checks the items and returns what the Ringkasan perubahan shows,
 * without writing anything. Refuses a change that changes nothing.
 * `viaPackage`: the items come from a setting package (route of §12).
 */
export async function summarize(
  proposer: Proposer,
  given: AnyChangeInput[],
  options: { viaPackage?: boolean } = {}
): Promise<Summary> {
  const inputs = normalise(given)
  if (inputs.length === 0) throw new ChangeRefusedException('empty')
  if (options.viaPackage && proposer.kind !== 'staff')
    throw new ChangeRefusedException('not_allowed')
  if (proposer.kind === 'staff') await loadStaffAccess(proposer.staff)
  const entries: (SettingEntry | null)[] = []
  for (const input of inputs) {
    if (isSchoolRolePowerInput(input)) {
      // A setting package never carries a school's role powers.
      if (options.viaPackage) throw new ChangeRefusedException('not_allowed', input.key)
      checkSchoolRolePowerStructure(input)
      await checkSchoolRolePowerRight(proposer, input.key, input.target.schoolId)
      entries.push(null)
    } else if (isTemplateInput(input)) {
      checkTemplateStructure(input)
      await checkTemplateRight(proposer, input.key, input.target)
      entries.push(null)
    } else if (isTextInput(input)) {
      checkTextStructure(input)
      await checkTextRight(proposer, input.key, input.target)
      entries.push(null)
    } else if (isStaffScopeInput(input)) {
      checkStaffScopeStructure(input)
      checkStaffScopeRight(proposer, input.key)
      entries.push(null)
    } else if (isRolePowerInput(input)) {
      checkRolePowerStructure(input)
      checkRolePowerRight(proposer, input.role, input.key)
      entries.push(null)
    } else if (isFeatureInput(input)) {
      checkFeatureStructure(input)
      await checkFeatureRight(proposer, input.key, input.target)
      entries.push(null)
    } else {
      entries.push(await checkItem(proposer, input))
    }
  }
  const items = await clientFor(proposer, async (client) => {
    const list: SummaryItem[] = []
    const names = await featureRefNamesOf(
      client,
      inputs.filter(isFeatureInput).map((input) => input.target)
    )
    const cells = await rolePowerVersionsOf(client, inputs.filter(isRolePowerInput))
    const schoolCellInputs = inputs.filter(isSchoolRolePowerInput)
    await checkOwnSchoolRoles(client, proposer, schoolCellInputs)
    const schoolCellStates = await schoolRolePowerVersionsOf(
      client,
      schoolCellInputs.map((input) => ({ schoolId: input.target.schoolId, key: input.key }))
    )
    const scopeInputs = inputs.filter(isStaffScopeInput)
    await checkStaffScopeGuards(client, proposer, scopeInputs)
    const scopeItems = await staffScopeSummaryItems(
      client,
      scopeInputs,
      await staffScopeVersionsOf(client, scopeInputs)
    )
    for (const [index, input] of inputs.entries()) {
      const entry = entries[index]
      if (isSchoolRolePowerInput(input)) {
        list.push(schoolRolePowerSummaryItem(input, schoolCellStates))
        continue
      }
      if (isTemplateInput(input)) {
        list.push(await templateSummaryItem(client, input))
        continue
      }
      if (isTextInput(input)) {
        list.push(await textSummaryItem(client, proposer, input))
        continue
      }
      if (isStaffScopeInput(input)) {
        list.push(scopeItems.shift()!)
        continue
      }
      if (isRolePowerInput(input)) {
        list.push(await rolePowerSummaryItem(client, input, cells))
        continue
      }
      if (isFeatureInput(input) || !entry) {
        list.push(await featureSummaryItem(client, input as FeatureChangeInput, names))
        continue
      }
      await refuseLockedAbove(client, proposer, entry, input)
      list.push(await summaryItem(client, entry, input))
    }
    return list
  })
  if (items.every((item) => item.unchanged)) throw new ChangeRefusedException('no_change')
  return {
    items,
    route: await routeOf(
      proposer,
      settingEntries(entries),
      undefined,
      options.viaPackage || inputs.some(routedLikeSwitch),
      // A school's term, letterhead, signers or role power: the operator's change waits for the principal.
      inputs.some(
        (input) => isTextInput(input) || isTemplateInput(input) || isSchoolRolePowerInput(input)
      )
    ),
  }
}

function settingEntries(entries: (SettingEntry | null)[]) {
  return entries.filter((entry): entry is SettingEntry => entry !== null)
}

/**
 * Why each item of a setting package may not join the import's usulan
 * (§12, D-575), or null when it may; nothing is written. The same
 * checks as a hand-made change by this staff member: the registry's
 * level, type, safety rule, contrast and lock (`structuralRefusal`),
 * the importer's right (`owner_only`, `no_power`, `out_of_scope`), a
 * lock set above the target (`locked_above`, also for a Wilayah target
 * under a Global lock) and a value and lock equal to what the target
 * holds (`no_change`). Keys must be in the registry (the caller sorts
 * unknown and non-portable ones out first).
 *
 * Locks and values are judged against what this server holds now; the
 * package's other items are not applied first, so an item under a lock
 * that a higher item of the same package would lift is still
 * `locked_above` (D-575).
 *
 * Switch items (RS-74 part b, D-577) are checked like a hand-made switch
 * change: the registry's target kinds, value and lock
 * (`featureStructuralRefusal`; an unknown key is `unknown_setting`), the
 * importer's right (`checkFeatureRight`), a region or school that cannot
 * hold a target (`invalid_value`), an open usulan on the same target
 * (`already_open`) and a value and lock equal to the target's own
 * (`no_change`).
 *
 * Role power items (D-578) likewise: unknown role or ability
 * (`unknown_setting`), the Pemilik column (`owner_column`), taking
 * `access.view` away (`power_floor`), the importer's right (`no_power`,
 * `own_role`, `out_of_scope`), an open usulan on the cell
 * (`already_open`) and a value equal to the cell's (`no_change`).
 */
export async function packageItemRefusals(
  staff: StaffUser,
  inputs: AnyChangeInput[]
): Promise<(Refusal | null)[]> {
  await loadStaffAccess(staff)
  const proposer: Proposer = { kind: 'staff', staff }
  const out: (Refusal | null)[] = []
  const passed: number[] = []
  for (const [index, input] of inputs.entries()) {
    // Staff scopes (D-580) and a school's role powers (D-690) never travel: refused as unknown.
    if (isStaffScopeInput(input) || isSchoolRolePowerInput(input)) {
      out.push('unknown_setting')
      continue
    }
    // Nasional message templates travel (D-585); Wilayah versions and document templates never do.
    if (isTemplateInput(input)) {
      if (isDocumentKey(input.key)) {
        out.push('unknown_template')
        continue
      }
      if (input.target?.level !== 'global') {
        out.push('level_not_allowed')
        continue
      }
      try {
        checkTemplateStructure(input)
        await checkTemplateRight(proposer, input.key, input.target)
        out.push(null)
        passed.push(index)
      } catch (error) {
        if (!(error instanceof ChangeRefusedException)) throw error
        out.push(error.reason)
      }
      continue
    }
    // Global texts travel (D-583); school terms never do.
    if (isTextInput(input)) {
      if (input.target.level !== 'global') {
        out.push('level_not_allowed')
        continue
      }
      try {
        checkTextStructure(input)
        await checkTextRight(proposer, input.key, input.target)
        out.push(null)
        passed.push(index)
      } catch (error) {
        if (!(error instanceof ChangeRefusedException)) throw error
        out.push(error.reason)
      }
      continue
    }
    if (isRolePowerInput(input)) {
      const structural = rolePowerStructuralRefusal(input)
      if (structural) {
        out.push(structural)
        continue
      }
      try {
        checkRolePowerRight(proposer, input.role, input.key)
        out.push(null)
        passed.push(index)
      } catch (error) {
        if (!(error instanceof ChangeRefusedException)) throw error
        out.push(error.reason)
      }
      continue
    }
    if (isFeatureInput(input)) {
      const entry = featureRegistry.has(input.key) ? featureRegistry.get(input.key) : null
      const structural = featureStructuralRefusal(entry, input.target, {
        value: input.clear ? undefined : valueOfInput(input),
        clear: input.clear,
        locked: input.locked,
      })
      if (structural) {
        out.push(structural)
        continue
      }
      try {
        await checkFeatureRight(proposer, input.key, input.target)
        out.push(null)
        passed.push(index)
      } catch (error) {
        if (!(error instanceof ChangeRefusedException)) throw error
        out.push(error.reason)
      }
      continue
    }
    const entry = entryOf(input.key)
    const refusal = structuralRefusal(entry, input.target.level, input)
    if (refusal) {
      out.push(refusal)
      continue
    }
    try {
      await checkRight(proposer, entry, input.target)
      out.push(null)
      passed.push(index)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      out.push(error.reason)
    }
  }
  await staffTransaction(async (client) => {
    const passedCells = passed
      .map((index) => inputs[index])
      .filter((input): input is RolePowerChangeInput => isRolePowerInput(input))
    const cells = await rolePowerVersionsOf(client, passedCells)
    const openCells = new Set(
      passedCells.length === 0
        ? []
        : (
            (await client
              .from('setting_change_items')
              .where({ subject_kind: 'role_power', is_open: true })
              .whereIn(
                'subject_key',
                passedCells.map((input) => input.key)
              )
              .select('subject_key')) as { subject_key: string }[]
          ).map((row) => row.subject_key)
    )
    for (const index of passed) {
      const input = inputs[index]
      if (isRolePowerInput(input)) {
        if (openCells.has(input.key)) {
          out[index] = 'already_open'
          continue
        }
        const summary = await rolePowerSummaryItem(client, input, cells)
        if (summary.unchanged) out[index] = 'no_change'
        continue
      }
      if (isFeatureInput(input)) {
        const columns = await featureColumnsOf(client, input.target)
        if (!columns) {
          out[index] = 'invalid_value'
          continue
        }
        const open = await whereTarget(
          client.from('setting_change_items').where({
            subject_kind: 'feature',
            subject_key: subjectKeyOf(input.key, input.target),
            is_open: true,
          }),
          columns
        )
          .select('id')
          .first()
        if (open) {
          out[index] = 'already_open'
          continue
        }
        const summary = await featureSummaryItem(client, input)
        if (summary.unchanged) out[index] = 'no_change'
        continue
      }
      if (isTemplateInput(input)) {
        const open = await client
          .from('setting_change_items')
          .where({ subject_kind: 'template', subject_key: input.key, is_open: true })
          .where('level', 'global')
          .select('id')
          .first()
        if (open) {
          out[index] = 'already_open'
          continue
        }
        const summary = await templateSummaryItem(client, input)
        if (summary.unchanged) out[index] = 'no_change'
        continue
      }
      if (isTextInput(input)) {
        const open = await client
          .from('setting_change_items')
          .where({ subject_kind: 'text', subject_key: input.key, is_open: true })
          .whereNull('school_id')
          .select('id')
          .first()
        if (open) {
          out[index] = 'already_open'
          continue
        }
        const summary = await textSummaryItem(client, proposer, input)
        if (summary.unchanged) out[index] = 'no_change'
        continue
      }
      if (!isSettingInput(input)) continue
      const entry = registry.get(input.key)
      if (input.target.level !== 'global' && entry.lockable) {
        const own = (row: ValueRow) =>
          row.level === input.target.level && row.scopeId === scopeIdOf(input.target)
        const rows = await chainRows(client, entry, input.target)
        const above = rows.filter((row) => !own(row))
        if (resolveSetting(entry, above).lockedAt !== null) {
          out[index] = 'locked_above'
          continue
        }
      }
      const summary = await summaryItem(client, entry, input)
      if (summary.unchanged) out[index] = 'no_change'
    }
  })
  return out
}

/* ----------------------------------------------------------------------
 * Propose
 * -------------------------------------------------------------------- */

export interface ProposeOptions {
  reason?: string | null
  urgent?: boolean
  /** Pemilik's fresh 2FA code (required when Pemilik proposes). */
  code?: string | null
  /**
   * Jadwalkan (§10): the change applies at this time. Approved before it,
   * the request waits as `scheduled` for `ApplyScheduledChanges`;
   * approved after it, it applies on approval. Must lie in the future
   * and at most 12 months ahead when proposed.
   */
  startsAt?: Date | null
  /**
   * A restore (§9): the `config_versions` row it brings back. Set only by
   * server code from `restoreInputs` (a session draft), never from a form.
   */
  restoreOf?: number | null
  /**
   * A package import (§12, D-575): the `setting_packages` row (direction
   * `import`) the items came from. Set only by server code from the
   * import's session draft, never from a form. The request gets origin
   * `package` and always needs Pemilik (`routeOf`); the package row
   * points back at it.
   */
  packageId?: number | null
}

export interface Proposed {
  requestId: number
  status: 'pending_owner' | 'pending_principal' | 'scheduled' | 'applied' | 'stale' | 'failed'
  /** The stored Darurat flag (D-594): the mail goes only when it is true. */
  urgent: boolean
}

async function requireCode(staff: StaffUser, code: string | null | undefined) {
  if (!isOwner(staff)) throw new ChangeRefusedException('not_owner')
  if (!twoFactorEnabled(staff)) throw new ChangeRefusedException('two_factor_missing')
  if (!code) throw new ChangeRefusedException('code_missing')
  const result = await checkCode(staff, code)
  if (!result.ok) {
    throw result.reason === 'blocked'
      ? new ChangeRefusedException('code_blocked', undefined, result.minutes)
      : new ChangeRefusedException('code_wrong')
  }
}

/** How far ahead a change may be scheduled (§10): 12 months. */
export const MAX_SCHEDULE_MONTHS = 12

/** The latest start time a change may have when proposed now. */
export function latestStart(now = new Date()) {
  const latest = new Date(now)
  latest.setMonth(latest.getMonth() + MAX_SCHEDULE_MONTHS)
  return latest
}

export async function propose(
  proposer: Proposer,
  given: AnyChangeInput[],
  options: ProposeOptions = {}
): Promise<Proposed> {
  const inputs = normalise(given)
  const startsAt = options.startsAt ?? null
  if (startsAt && startsAt.getTime() <= Date.now()) {
    throw new ChangeRefusedException('not_scheduled_time')
  }
  if (startsAt && startsAt.getTime() > latestStart().getTime()) {
    throw new ChangeRefusedException('schedule_too_far')
  }
  const packageId = options.packageId ?? null
  const viaPackage = packageId !== null
  const summary = await summarize(proposer, inputs, { viaPackage })
  if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
    await requireCode(proposer.staff, options.code)
  }
  // A document template is proposed only when the sample page compiles with it (D-586):
  // read in a short transaction, compiled after it ends, before the write locks anything.
  const documents = documentChangesOf(inputs.filter(isTemplateInput))
  if (documents) {
    const supersedes = summary.route === 'owner_confirm' && proposer.kind === 'staff'
    const page = await clientFor(proposer, async (client) => {
      if (!supersedes) await refuseOpenTemplateItems(client, inputs.filter(isTemplateInput))
      return documentPageAt(client, documents.schoolId, documents.changes)
    })
    const verdict = await documentPageCheck(page, { account: compileAccountOf(proposer) })
    if (verdict !== 'ok') throw new ChangeRefusedException(verdict, documents.changes[0].key)
  }
  const result = await clientFor(proposer, async (client) => {
    // The approval switch is read again inside the write (§7.2).
    if (proposer.kind === 'staff' && summary.route !== 'owner_confirm') {
      summary.route = await routeOf(
        proposer,
        inputs.flatMap((input) => (isSettingInput(input) ? [entryOf(input.key)] : [])),
        client,
        viaPackage || inputs.some(routedLikeSwitch)
      )
    }
    const status =
      summary.route === 'pending_owner'
        ? 'pending_owner'
        : summary.route === 'pending_principal'
          ? 'pending_principal'
          : 'applied'
    // Darurat only on a staff usulan that waits for Pemilik: a change that applies at once
    // keeps `urgent` false, so it never counts toward the mail brake (D-592).
    const urgent =
      Boolean(options.urgent) && proposer.kind === 'staff' && status === 'pending_owner'
    // One proposer's urgent usulan get ids in commit order, for the mail brake. The lock waits
    // at most `URGENT_MAIL_LOCK_TIMEOUT`; then nothing is stored and the page says try again (D-594).
    if (urgent && proposer.kind === 'staff') {
      try {
        await lockUrgentMail(client, proposer.staff.id)
      } catch (error) {
        if (isLockTimeout(error)) throw new ChangeRefusedException('urgent_busy')
        throw error
      }
    }
    const now = new Date()
    const [request] = (await client
      .table('setting_change_requests')
      .insert({
        status: status === 'applied' ? 'approved' : status,
        // A school's request stays `school` (a table check); its restore shows by the version it brings back.
        origin:
          proposer.kind === 'school'
            ? 'school'
            : viaPackage
              ? 'package'
              : options.restoreOf
                ? 'restore'
                : 'console',
        restore_of_version_id: options.restoreOf ?? null,
        package_id: packageId,
        starts_at: startsAt,
        proposed_by_staff_id: proposer.kind === 'staff' ? proposer.staff.id : null,
        proposed_by_user_id: proposer.kind === 'school' ? proposer.userId : null,
        school_id: proposer.kind === 'school' ? proposer.schoolId : null,
        reason: options.reason?.trim() || null,
        urgent,
        // `direct`: applied without waiting for anyone (Pemilik's own, or the approval switch
        // off); Usulan saya leaves it out (D-594).
        summary: JSON.stringify({
          schools: Math.max(...summary.items.map((item) => item.schools)),
          ...(status === 'applied' ? { direct: true } : {}),
        }),
        owner_decided_by:
          summary.route === 'owner_confirm' && proposer.kind === 'staff' ? proposer.staff.id : null,
        owner_decided_at: summary.route === 'owner_confirm' ? now : null,
        owner_totp_at: summary.route === 'owner_confirm' ? now : null,
        principal_decided_by:
          proposer.kind === 'school' && proposer.role === 'principal' ? proposer.userId : null,
        principal_decided_at:
          proposer.kind === 'school' && proposer.role === 'principal' ? now : null,
        created_at: now,
        updated_at: now,
      })
      .returning(['id', 'urgent'])) as { id: number; urgent: boolean }[]
    const stored = { requestId: request.id, urgent: Boolean(request.urgent) }

    if (viaPackage && proposer.kind === 'staff') {
      // One usulan per imported package, from the staff member who imported it.
      const linked = await client
        .from('setting_packages')
        .where({ id: packageId, direction: 'import', created_by_staff_id: proposer.staff.id })
        .whereNull('change_request_id')
        .update({ change_request_id: request.id })
      if (Number(Array.isArray(linked) ? linked[0] : linked) !== 1) {
        throw new ChangeRefusedException('not_allowed')
      }
    }

    // Held now, not only when the Ringkasan was read (D-690).
    await checkOwnSchoolRoles(client, proposer, inputs.filter(isSchoolRolePowerInput))
    for (const input of inputs) {
      if (isSchoolRolePowerInput(input)) {
        if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
          await supersede(
            client,
            proposer.staff,
            input.key,
            schoolRolePowerColumnsOf(input.target.schoolId),
            request.id,
            'school_role_power'
          )
        }
        await insertOpenItem(input.key, () => insertSchoolRolePowerItem(client, request.id, input))
        continue
      }
      if (isTemplateInput(input)) {
        if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
          await supersede(
            client,
            proposer.staff,
            input.key,
            templateColumnsOf(input.target),
            request.id,
            'template'
          )
        }
        await insertOpenItem(input.key, () => insertTemplateItem(client, request.id, input))
        continue
      }
      if (isTextInput(input)) {
        if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
          await supersede(
            client,
            proposer.staff,
            input.key,
            textColumnsOf(input.target),
            request.id,
            'text'
          )
        }
        await insertOpenItem(input.key, () => insertTextItem(client, request.id, input))
        continue
      }
      if (isStaffScopeInput(input)) {
        if (proposer.kind !== 'staff') throw new ChangeRefusedException('no_power', input.key)
        if (summary.route === 'owner_confirm') {
          await supersede(
            client,
            proposer.staff,
            input.key,
            STAFF_SCOPE_COLUMNS,
            request.id,
            'staff_scope'
          )
        }
        await insertOpenItem(input.key, () =>
          insertStaffScopeItem(client, request.id, input, proposer.staff)
        )
        continue
      }
      if (isRolePowerInput(input)) {
        if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
          await supersede(
            client,
            proposer.staff,
            input.key,
            ROLE_POWER_COLUMNS,
            request.id,
            'role_power'
          )
        }
        await insertOpenItem(input.key, () => insertRolePowerItem(client, request.id, input))
        continue
      }
      const feature = isFeatureInput(input)
      const columns = feature ? await featureColumns(client, input) : columnsOf(input.target)
      // Pemilik's own change closes a waiting request on the same setting and target (§7.4).
      if (summary.route === 'owner_confirm' && proposer.kind === 'staff') {
        await supersede(
          client,
          proposer.staff,
          feature ? subjectKeyOf(input.key, input.target) : input.key,
          columns,
          request.id,
          feature ? 'feature' : 'setting'
        )
      }
      // A lock set above since the summary (§4.3).
      if (!feature) await refuseLockedAbove(client, proposer, entryOf(input.key), input)
      await insertOpenItem(input.key, () =>
        feature
          ? insertFeatureItem(client, request.id, input, columns)
          : insertItem(client, request.id, input)
      )
    }

    if (proposer.kind === 'staff') {
      await logStaffActivity(
        proposer.staff,
        'setting_change.proposed',
        'setting_change',
        request.id,
        {
          status,
          changes: changesOf(summary.items),
          ...(startsAt ? { starts_at: startsAt.toISOString() } : {}),
          ...(options.restoreOf ? { restore_of: options.restoreOf } : {}),
          ...(viaPackage ? { package: packageId } : {}),
        },
        client
      )
    }
    if (status === 'applied') {
      // A concurrent first write can move the version: report what was stored.
      const final = await applyOrSchedule(
        client,
        request.id,
        {
          approverStaff: proposer.kind === 'staff' ? proposer.staff : null,
          approverUserId: proposer.kind === 'school' ? proposer.userId : null,
        },
        CHECKED_BEFORE
      )
      return { ...stored, status: final } as Proposed
    }
    return { ...stored, status } as Proposed
  })
  if (result.status === 'applied') clearCaches()
  // Darurat (D-569, D-592): every active Pemilik hears of it once the usulan is committed,
  // decided by the flag the row stored, not by the request (D-594).
  if (result.urgent && proposer.kind === 'staff') {
    await mailUrgentApproval(
      result.requestId,
      requestKindOf(viaPackage ? 'package' : 'console', inputs.map(subjectOfInput)),
      proposer.staff.id
    )
  }
  return result
}

/** The subject an input becomes as an item (`setting_change_items.subject_kind`). */
function subjectOfInput(input: AnyChangeInput): Subject {
  if (isSchoolRolePowerInput(input)) return 'school_role_power'
  if (isTemplateInput(input)) return 'template'
  if (isTextInput(input)) return 'text'
  if (isStaffScopeInput(input)) return 'staff_scope'
  if (isRolePowerInput(input)) return 'role_power'
  if (isFeatureInput(input)) return 'feature'
  return 'setting'
}

/** Settings and switches read again after an apply. */
function clearCaches() {
  settings.clearCache()
  features.clearCache()
  texts.clearCache()
  messageTemplates.clearCache()
  documentTemplates.clearCache()
  schoolCells.forget()
}

/** Runs an item insert; a second open item on the same target is `already_open`. */
async function insertOpenItem(key: string, insert: () => Promise<void>) {
  try {
    await insert()
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      throw new ChangeRefusedException('already_open', key)
    }
    throw error
  }
}

/** One open text item with its base version and the text in force, read under the row lock. */
async function insertTextItem(
  client: QueryClientContract,
  requestId: number,
  input: TextChangeInput
) {
  const schoolId = input.target.level === 'school' ? input.target.schoolId : null
  const { version } = await textVersionOf(client, input.key, schoolId, true)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  const now = await textInForce(client, input.key, input.target)
  const defaultText = defaultTextOf(input.key)
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'text',
    subject_key: input.key,
    ...textColumnsOf(input.target),
    base_version: version,
    old_value: now.text === null ? null : JSON.stringify(now.text),
    new_value: input.clear ? null : JSON.stringify(input.value),
    new_value_encrypted: null,
    clears: Boolean(input.clear),
    locked: false,
    is_open: true,
    // The default this text was written against (D-583): apply refuses it once the file moved.
    default_hash: defaultText === null ? null : hashOf(defaultText),
  })
}

/**
 * One open template item with its base version and the body in force,
 * read under the active row's lock, and the hash of the code default it
 * was written against (D-585).
 */
async function insertTemplateItem(
  client: QueryClientContract,
  requestId: number,
  input: TemplateChangeInput
) {
  const { version } = await templateVersionAt(client, input.key, input.target, true)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  const now = await templateNow(client, input.key, input.target)
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'template',
    subject_key: input.key,
    ...templateColumnsOf(input.target),
    base_version: version,
    // A school's letterhead or signers holds nothing before its first version.
    old_value: now.body === null ? null : JSON.stringify(now.body),
    new_value: input.clear ? null : JSON.stringify(input.body),
    new_value_encrypted: null,
    clears: Boolean(input.clear),
    locked: false,
    is_open: true,
    default_hash: templateDefaultHash(input.key),
  })
}

/** One open role power item with its base version, read under the cell's row lock. */
async function insertRolePowerItem(
  client: QueryClientContract,
  requestId: number,
  input: RolePowerChangeInput
) {
  const { version, row } = await rolePowerVersionOf(client, input.role, input.ability, true)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'role_power',
    subject_key: input.key,
    ...ROLE_POWER_COLUMNS,
    base_version: version,
    old_value: JSON.stringify(rolePowerValueOf(input.role, input.ability, row)),
    new_value: JSON.stringify(input.granted),
    new_value_encrypted: null,
    clears: false,
    locked: false,
    is_open: true,
  })
}

/**
 * One open school role power item with its base version, read under the
 * cell's row lock. Both values are the school's own scope: null is the
 * code default.
 */
async function insertSchoolRolePowerItem(
  client: QueryClientContract,
  requestId: number,
  input: SchoolRolePowerChangeInput
) {
  const schoolId = input.target.schoolId
  const { version, scope } = await schoolRolePowerVersionOf(client, schoolId, input.key, true)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'school_role_power',
    subject_key: input.key,
    ...schoolRolePowerColumnsOf(schoolId),
    base_version: version,
    old_value: scope === null ? null : JSON.stringify(scope),
    new_value: input.clear ? null : JSON.stringify(input.scope),
    new_value_encrypted: null,
    clears: Boolean(input.clear),
    locked: false,
    is_open: true,
  })
}

/**
 * One open staff scope item with its base version, read under the
 * assignment's row lock; the guards of D-580 checked again there. The
 * item keeps the assignment's scope now (`old_value`) and the cleaned
 * scope asked for (`new_value`).
 */
async function insertStaffScopeItem(
  client: QueryClientContract,
  requestId: number,
  input: StaffScopeChangeInput,
  proposer: StaffUser
) {
  const { version, scope } = await staffScopeVersionOf(client, input.staffId, input.role, true)
  const held = await rolesHeldBy(client, [input.staffId])
  const guard = staffScopeGuard(proposer, input.staffId, held.get(input.staffId) ?? [], input.role)
  if (guard) throw new ChangeRefusedException(guard, input.key)
  if (!scope) throw new ChangeRefusedException('role_gone', input.key)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  const next = await cleanedScopeFor(client, input.role, input.scope, scope)
  if (!next) throw new ChangeRefusedException('scope_value', input.key)
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'staff_scope',
    subject_key: input.key,
    ...STAFF_SCOPE_COLUMNS,
    base_version: version,
    old_value: JSON.stringify(scope),
    new_value: JSON.stringify(next),
    new_value_encrypted: null,
    clears: false,
    locked: false,
    is_open: true,
  })
}

/** One open feature item with its base version, read under the target's row lock. */
async function insertFeatureItem(
  client: QueryClientContract,
  requestId: number,
  input: FeatureChangeInput,
  columns: FeatureColumns
) {
  const { version, row } = await featureVersionOf(client, input.key, input.target, columns, true)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  const current = featureValueOf(featureRegistry.get(input.key), input.target, row)
  const next = valueOfInput(input)
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'feature',
    subject_key: subjectKeyOf(input.key, input.target),
    ...columns,
    base_version: version,
    old_value: current === null ? null : JSON.stringify(current),
    new_value: next === null ? null : JSON.stringify(next),
    new_value_encrypted: null,
    clears: Boolean(input.clear),
    locked: Boolean(input.locked),
    is_open: true,
  })
}

/**
 * One open item with its base version and the value in force, both
 * read under the same row lock. A secret keeps its new value only
 * encrypted; old and new value are markers.
 */
async function insertItem(client: QueryClientContract, requestId: number, input: ChangeInput) {
  const columns = columnsOf(input.target)
  const { version } = await versionOf(client, input.key, columns)
  if (input.baseVersion !== undefined && input.baseVersion !== version) {
    throw new ChangeRefusedException('changed_meanwhile', input.key)
  }
  const entry = registry.get(input.key)
  const current = resolveSetting(entry, await chainRows(client, entry, input.target)).value
  const secret = hasSecret(entry.type)
  const next = input.clear ? null : (input.value as SettingValue)
  await client.table('setting_change_items').insert({
    change_request_id: requestId,
    subject_kind: 'setting',
    subject_key: input.key,
    ...columns,
    base_version: version,
    old_value: JSON.stringify(secret ? storedMarker(current) : current),
    new_value: secret
      ? JSON.stringify(secretChangeMarker(entry.type, current, next, Boolean(input.clear)))
      : next === null
        ? null
        : JSON.stringify(next),
    new_value_encrypted:
      secret && next !== null
        ? secretValues.sealProposed(requestId, input.key, columns, next)
        : null,
    clears: Boolean(input.clear),
    locked: Boolean(input.locked),
    is_open: true,
  })
}

/**
 * The audit's `changes`: `[old, new]` per item; a secret only as its
 * marker (a key list's names the keys added and removed).
 */
function changesOf(
  items: {
    key: string
    target: Target
    feature?: FeatureTarget
    rolePower?: unknown
    staffScope?: unknown
    text?: unknown
    template?: unknown
    subject?: Subject
    current: unknown
    next: unknown
    clears: boolean
  }[]
) {
  return Object.fromEntries(
    items.map((item) => {
      if (item.template) {
        return [`template:${labelOf(item.key, item.target)}`, [item.current, item.next]]
      }
      if (item.text) return [`text:${labelOf(item.key, item.target)}`, [item.current, item.next]]
      if (item.subject === 'school_role_power') {
        return [`school_role_power:${labelOf(item.key, item.target)}`, [item.current, item.next]]
      }
      if (item.rolePower) return [`${item.key} @ role_power`, [item.current, item.next]]
      if (item.staffScope) return [`${item.key} @ staff_scope`, [item.current, item.next]]
      if (item.feature) return [featureLabelOf(item.key, item.feature), [item.current, item.next]]
      const secret = registry.has(item.key) && hasSecret(registry.get(item.key).type)
      return [
        labelOf(item.key, item.target),
        secret
          ? isSecretMarker(item.next)
            ? item.next
            : secretMarker(item.clears ? 'cleared' : 'replaced')
          : [item.current, item.next],
      ]
    })
  )
}

async function supersede(
  client: QueryClientContract,
  owner: StaffUser,
  key: string,
  columns: ScopeColumns,
  byRequestId: number,
  subjectKind: Subject = 'setting'
) {
  const open = (await whereTarget(
    client
      .from('setting_change_items')
      .where({ subject_kind: subjectKind, subject_key: key, is_open: true }),
    columns
  ).select('change_request_id')) as { change_request_id: number }[]
  for (const { change_request_id: id } of open) {
    await closeRequest(client, id, 'superseded', `#${byRequestId}`)
    await logStaffActivity(
      owner,
      'setting_change.superseded',
      'setting_change',
      id,
      { superseded_by: byRequestId },
      client
    )
  }
}

async function closeRequest(
  client: QueryClientContract,
  requestId: number,
  status: 'rejected' | 'withdrawn' | 'stale' | 'superseded' | 'failed',
  note: string | null
) {
  await client
    .from('setting_change_requests')
    .where('id', requestId)
    .update({ status, decision_note: note, updated_at: new Date() })
  await client
    .from('setting_change_items')
    .where('change_request_id', requestId)
    .update({ is_open: false, new_value_encrypted: null })
}

/* ----------------------------------------------------------------------
 * Apply
 * -------------------------------------------------------------------- */

interface ItemRow extends ScopeColumns {
  id: number
  subject_kind: string
  subject_key: string
  base_version: number
  old_value: SettingValue
  new_value: SettingValue | null
  /** Read only by the staff role, for staff requests (part c grants). */
  new_value_encrypted?: string | null
  clears: boolean
  locked: boolean
  /** Open while its request waits; closed with the request (`ITEM_COLUMNS` reads it). */
  is_open?: boolean
  /** A text item's default when proposed (sha256 hex, D-583); null otherwise. */
  default_hash?: string | null
}

/** Every item column the app role may read (all but `new_value_encrypted`). */
const ITEM_COLUMNS = [
  'id',
  'change_request_id',
  'subject_kind',
  'subject_key',
  'level',
  'region_id',
  'school_id',
  'user_id',
  'staff_user_id',
  'base_version',
  'old_value',
  'new_value',
  'clears',
  'locked',
  'is_open',
  'default_hash',
]

export interface RequestRow {
  id: number
  status: string
  origin: string
  layer_proposal_id?: number | null
  school_id: number | null
  proposed_by_staff_id: number | null
  proposed_by_user_id: number | null
  /** The principal who approved, or whose own change it is; null while it waits. */
  principal_decided_by: number | null
}

/**
 * The document template changes of a request or proposal as the compile
 * check takes them, with the school whose print they change (null for
 * the Nasional frame); null without one.
 */
function documentChangesOf(
  entries: { target: TemplateTarget; key: string; clear?: boolean; body?: unknown }[]
): { schoolId: number | null; changes: { key: string; body: DocumentBody | null }[] } | null {
  const changes = entries.filter((entry) => isDocumentKey(entry.key))
  if (changes.length === 0) return null
  const school = changes.find((entry) => entry.target.level === 'school')?.target
  return {
    schoolId: school?.level === 'school' ? school.schoolId : null,
    changes: changes.map((entry) => ({
      key: entry.key,
      body: entry.clear ? null : (normalisedBodyOf(entry.key, entry.body) as DocumentBody),
    })),
  }
}

/**
 * A document template with an open item on the same target is refused
 * before its page is compiled (the insert would refuse it anyway).
 */
async function refuseOpenTemplateItems(client: QueryClientContract, inputs: TemplateChangeInput[]) {
  for (const input of inputs) {
    if (!isDocumentKey(input.key)) continue
    const columns = templateColumnsOf(input.target)
    const open = await client
      .from('setting_change_items')
      .where({ subject_kind: 'template', subject_key: input.key, is_open: true })
      .where('level', columns.level)
      .where((query) => {
        if (columns.school_id === null) query.whereNull('school_id')
        else query.where('school_id', columns.school_id)
      })
      .select('id')
      .first()
    if (open) throw new ChangeRefusedException('already_open', input.key)
  }
}

/**
 * The compile check of the requests an apply writes (D-586): which were
 * compiled before the transaction that applies them, which did not
 * compile, and which the server had no room to compile (`busy`: the
 * decision is refused with `compile_busy` and the request stays open).
 * `all`: the proposal compiled its own items before writing. Typst never
 * runs inside the apply's transaction, which holds row locks.
 */
type CompileVerdicts = {
  checked: ReadonlySet<number> | 'all'
  failed: ReadonlyMap<number, 'compile_failed' | 'letterhead_missing'>
  busy: ReadonlySet<number>
}
const NONE_CHECKED: CompileVerdicts = { checked: new Set(), failed: new Map(), busy: new Set() }
const CHECKED_BEFORE: CompileVerdicts = { checked: 'all', failed: new Map(), busy: new Set() }

/**
 * The account a compile check runs for (D-586): one check per account
 * runs or waits, so one account cannot fill the queue.
 */
function compileAccountOf(who: { staff: { id: number } } | { userId: number }) {
  return 'staff' in who ? `staff_${who.staff.id}` : `school_user_${who.userId}`
}

/**
 * Reads the document items of the requests in a short transaction
 * (`read`), then compiles each request's page after it ends. Only a
 * request in `status` (the one the decision or the job acts on) costs a
 * compile; any other is skipped by the apply's own status check.
 */
async function compileVerdicts(
  read: <T>(work: (client: QueryClientContract) => Promise<T>) => Promise<T>,
  requestIds: number[],
  status: 'pending_principal' | 'pending_owner' | 'scheduled',
  account?: string
): Promise<CompileVerdicts> {
  const { open, pages } = await read(async (client) => {
    const requests = (await client
      .from('setting_change_requests')
      .whereIn('id', requestIds)
      .where('status', status)
      .select('id')) as { id: number | string }[]
    const ids = requests.map((request) => Number(request.id))
    const items = (await client
      .from('setting_change_items')
      .whereIn('change_request_id', ids)
      .where('subject_kind', 'template')
      .whereIn('subject_key', [...DOCUMENT_KEYS])
      .orderBy('id')
      .select(ITEM_COLUMNS)) as ItemRow[]
    const byRequest = new Map<number, ItemRow[]>()
    for (const item of items as (ItemRow & { change_request_id: number | string })[]) {
      const id = Number(item.change_request_id)
      byRequest.set(id, [...(byRequest.get(id) ?? []), item])
    }
    const found: [number, DocumentPage][] = []
    for (const [id, rows] of byRequest) {
      const documents = documentChangesOf(
        rows.flatMap((item) => {
          const target = storedTemplateTargetOf(item)
          return target
            ? [{ target, key: item.subject_key, clear: item.clears, body: item.new_value }]
            : []
        })
      )
      if (documents)
        found.push([id, await documentPageAt(client, documents.schoolId, documents.changes)])
    }
    return { open: ids, pages: found }
  })
  const failed = new Map<number, 'compile_failed' | 'letterhead_missing'>()
  const busy = new Set<number>()
  for (const [id, page] of pages) {
    const verdict = await documentPageCheck(page, account ? { account } : {})
    if (verdict === 'compile_failed' || verdict === 'letterhead_missing') failed.set(id, verdict)
    if (verdict === 'compile_busy') {
      // The decision is refused anyway; the rest need not wait for a slot.
      busy.add(id)
      break
    }
  }
  return { checked: new Set(open), failed, busy }
}

/**
 * Writes every item of an approved request, or none: a moved version
 * makes the request `stale`, and an item the registry no longer allows
 * (unknown key, level, type, lock) makes it `failed`. Returns the final status.
 */
async function applyRequest(
  client: QueryClientContract,
  requestId: number,
  approver: { approverStaff: StaffUser | null; approverUserId: number | null },
  verdicts: CompileVerdicts
): Promise<'applied' | 'stale' | 'failed'> {
  const request = (await client
    .from('setting_change_requests')
    .where('id', requestId)
    .forUpdate()
    .first()) as RequestRow
  // A school request never holds a secret (checkItem), so the app role reads no encrypted column.
  const staffRequest = request.origin !== 'school'
  const items = (await client
    .from('setting_change_items')
    .where('change_request_id', requestId)
    .orderBy('id')
    .select(staffRequest ? [...ITEM_COLUMNS, 'new_value_encrypted'] : ITEM_COLUMNS)) as ItemRow[]

  const now = new Date()
  const actorRole = request.proposed_by_staff_id
    ? await highestRoleOf(client, request.proposed_by_staff_id)
    : null
  const written: {
    key: string
    target: Target
    feature?: FeatureTarget
    rolePower?: { role: StaffRole; ability: StaffAbility }
    staffScope?: { staffId: number; role: StaffRole }
    text?: true
    template?: true
    subject?: 'school_role_power'
    current: unknown
    next: unknown
    clears: boolean
  }[] = []
  const versions: {
    columns: ScopeColumns
    key: string
    version: number
    item: ItemRow
    secret: boolean
    value: SettingValue | null
    feature?: { key: string; target: FeatureTarget }
    rolePower?: { role: StaffRole; ability: StaffAbility }
    staffScope?: { staffId: number; role: StaffRole; from: StaffScopeValue; to: StaffScopeValue }
    text?: { key: string; schoolId: number | null }
    template?: { key: string; target: TemplateTarget }
    schoolRolePower?: { role: EditableRole; power: string; schoolId: number }
  }[] = []
  const proposerRoles = request.proposed_by_staff_id
    ? await rolesOfStaff(client, request.proposed_by_staff_id)
    : []
  // The proposer with its powers, for the staff scope guards (D-580); loaded once.
  let proposerStaff: StaffUser | null | undefined
  const proposerOf = async () => {
    if (proposerStaff === undefined) {
      proposerStaff = request.proposed_by_staff_id
        ? await StaffUser.find(request.proposed_by_staff_id, { client })
        : null
      if (proposerStaff) await loadStaffAccess(proposerStaff)
    }
    return proposerStaff
  }
  for (const item of items) {
    if (item.subject_kind === 'school_role_power') {
      // A locked cell, a scope no longer allowed, an unknown proposer or their own added role: also after it waited.
      const fault = await schoolRolePowerFault(client, request, item)
      const cell = parseSchoolRolePowerKey(item.subject_key)
      if (fault || !cell) {
        const note = failedNote(fault ?? 'school_power_locked')
        await closeRequest(client, requestId, 'failed', note)
        return 'failed'
      }
      const schoolId = Number(item.school_id)
      const { version } = await schoolRolePowerVersionOf(client, schoolId, item.subject_key, true)
      if (version !== item.base_version) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value: item.clears ? null : item.new_value,
        schoolRolePower: { ...cell, schoolId },
      })
      continue
    }
    if (item.subject_kind === 'template') {
      const target = storedTemplateTargetOf(item)
      const value = item.clears ? null : item.new_value
      // A key gone or a body a rule now refuses: also after it waited.
      const structural = target
        ? templateStructuralRefusal({
            key: item.subject_key,
            target,
            body: value ?? undefined,
            clear: item.clears,
          })
        : { reason: 'level_not_allowed' as const }
      // The code default moved while the request waited (D-585): the body was written for another.
      const defaultChanged =
        structural === null &&
        !item.clears &&
        Boolean(item.default_hash) &&
        templateDefaultHash(item.subject_key) !== item.default_hash
      if (structural || defaultChanged || !target) {
        const note =
          structural?.reason === 'unknown_template'
            ? failedNote('template_gone')
            : structural?.reason === 'copy_check'
              ? failedNote('template_check')
              : defaultChanged
                ? failedNote('template_default_changed')
                : null
        await closeRequest(client, requestId, 'failed', note)
        return 'failed'
      }
      const { version } = await templateVersionAt(client, item.subject_key, target, true)
      if (version !== item.base_version) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value,
        template: { key: item.subject_key, target },
      })
      continue
    }
    if (item.subject_kind === 'text') {
      const target = textTargetOf(item)
      const value = item.clears ? null : item.new_value
      // A key gone, no longer a term, or a text a copy rule now refuses: also after it waited.
      const structural =
        item.level === 'global' || item.level === 'school'
          ? textStructuralRefusal({
              key: item.subject_key,
              target,
              value: value ?? undefined,
              clear: item.clears,
            })
          : 'level_not_allowed'
      const copy =
        structural === null && !item.clears
          ? textCopyProblems(item.subject_key, value as string).length > 0
          : false
      // The lang-file text moved while the request waited (D-583): the text was written for another.
      const defaultText = structural === null ? defaultTextOf(item.subject_key) : null
      const defaultChanged =
        structural === null &&
        !copy &&
        !item.clears &&
        Boolean(item.default_hash) &&
        (defaultText === null || hashOf(defaultText) !== item.default_hash)
      if (structural || copy || defaultChanged) {
        const note =
          structural === 'unknown_text' || structural === 'not_term'
            ? failedNote('text_gone')
            : copy
              ? failedNote('copy_check')
              : defaultChanged
                ? failedNote('default_changed')
                : null
        await closeRequest(client, requestId, 'failed', note)
        return 'failed'
      }
      const schoolId = target.level === 'school' ? target.schoolId : null
      const { version } = await textVersionOf(client, item.subject_key, schoolId, true)
      if (version !== item.base_version) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value,
        text: { key: item.subject_key, schoolId },
      })
      continue
    }
    if (item.subject_kind === 'staff_scope') {
      const parsed = parseStaffScopeKey(item.subject_key)
      if (!parsed || item.clears || storedScopeRefusal(item.subject_key, item.new_value) !== null) {
        await closeRequest(client, requestId, 'failed', null)
        return 'failed'
      }
      const proposer = await proposerOf()
      if (!proposer) {
        await closeRequest(client, requestId, 'failed', null)
        return 'failed'
      }
      const { version, scope } = await staffScopeVersionOf(
        client,
        parsed.staffId,
        parsed.role,
        true
      )
      // Own account, a Pemilik's, a high role, a role no longer held: also after it waited (D-580).
      const held = await rolesHeldBy(client, [parsed.staffId])
      const guard = staffScopeGuard(
        proposer,
        parsed.staffId,
        held.get(parsed.staffId) ?? [],
        parsed.role
      )
      if (guard || !scope) {
        await closeRequest(client, requestId, 'failed', failedNote(guard ?? 'role_gone'))
        return 'failed'
      }
      // A moved version, or a scope no longer the one proposed against (removed and granted again).
      if (version !== item.base_version || !sameScope(scope, item.old_value as never)) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      const to = await cleanedScopeFor(
        client,
        parsed.role,
        normalScope(item.new_value as never),
        scope
      )
      // Cleaned again, the scope must still be the one Pemilik approved: a level taken off
      // `staff.scope_levels`, or a region or school gone meanwhile (an emptied list would
      // mean "everything"), closes it as stale instead (D-580).
      if (!to || !sameScope(to, item.new_value as never)) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value: to as unknown as SettingValue,
        staffScope: { ...parsed, from: scope, to },
      })
      continue
    }
    if (item.subject_kind === 'role_power') {
      const parsed = parseRolePowerKey(item.subject_key)
      const fault =
        !parsed ||
        item.clears ||
        rolePowerStructuralRefusal({
          key: item.subject_key,
          ...parsed,
          granted: item.new_value,
        }) !== null
      if (fault) {
        await closeRequest(client, requestId, 'failed', null)
        return 'failed'
      }
      // Nobody but Pemilik changes a role they hold, also one they got while it waited (D-578).
      if (!proposerRoles.includes('owner') && proposerRoles.includes(parsed.role)) {
        await closeRequest(client, requestId, 'failed', failedNote('own_role'))
        return 'failed'
      }
      const { version } = await rolePowerVersionOf(client, parsed.role, parsed.ability, true)
      if (version !== item.base_version) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value: item.new_value,
        rolePower: parsed,
      })
      continue
    }
    if (item.subject_kind === 'feature') {
      const parsed = targetOfRow(item)
      const entry =
        parsed && featureRegistry.has(parsed.key) ? featureRegistry.get(parsed.key) : null
      const value = item.clears ? null : (item.new_value as FeatureValue | null)
      const fault =
        !parsed ||
        featureStructuralRefusal(entry, parsed.target, {
          value: value ?? undefined,
          clear: item.clears,
          locked: item.locked,
        }) !== null
      if (fault) {
        await closeRequest(client, requestId, 'failed', null)
        return 'failed'
      }
      const { version } = await featureVersionOf(client, parsed.key, parsed.target, item, true)
      if (version !== item.base_version) {
        await closeRequest(client, requestId, 'stale', null)
        return 'stale'
      }
      versions.push({
        columns: item,
        key: item.subject_key,
        version: version + 1,
        item,
        secret: false,
        value,
        feature: parsed,
      })
      continue
    }
    const entry = registry.has(item.subject_key) ? registry.get(item.subject_key) : null
    const secret = entry ? hasSecret(entry.type) : false
    let value: SettingValue | null | undefined = item.clears ? null : item.new_value
    if (secret && !item.clears) {
      try {
        value =
          staffRequest && item.new_value_encrypted
            ? secretValues.openProposed(requestId, item.subject_key, item, item.new_value_encrypted)
            : undefined
      } catch {
        value = undefined
      }
    }
    const fault =
      !entry ||
      (secret && value === undefined) ||
      structuralRefusal(entry, item.level, {
        value: value ?? undefined,
        clear: item.clears,
        locked: item.locked,
      }) !== null
    // A change under a lock set above while it waited (§4.3): a school's,
    // or a staff set below Nasional (RS-83), as summarize and propose refuse.
    const locked =
      !fault &&
      (request.origin === 'school'
        ? await isLockedAbove(client, entry, targetOf(item), { clear: item.clears })
        : await isLockedAboveTarget(client, entry, {
            key: item.subject_key,
            target: targetOf(item),
            clear: item.clears,
          }))
    if (fault || locked) {
      await closeRequest(client, requestId, 'failed', locked ? failedNote('locked_above') : null)
      return 'failed'
    }
    const { version } = await versionOf(client, item.subject_key, item)
    if (version !== item.base_version) {
      await closeRequest(client, requestId, 'stale', null)
      return 'stale'
    }
    versions.push({
      columns: item,
      key: item.subject_key,
      version: version + 1,
      item,
      secret,
      value: value ?? null,
    })
  }

  // Every document template applied was compiled into the sample page first (D-586).
  const documents = documentChangesOf(
    versions.flatMap((entry) =>
      entry.template && isDocumentKey(entry.template.key)
        ? [
            {
              target: entry.template.target,
              key: entry.template.key,
              clear: entry.item.clears,
              body: entry.value,
            },
          ]
        : []
    )
  )
  if (documents) {
    if (verdicts.checked !== 'all' && !verdicts.checked.has(requestId)) {
      throw new Error('Document templates applied without a compile check')
    }
    // No room to compile: nothing is written, the request stays open.
    if (verdicts.busy.has(requestId)) throw new ChangeRefusedException('compile_busy')
    const failure = verdicts.failed.get(requestId)
    if (failure) {
      const note = failure === 'letterhead_missing' ? 'letterhead_missing' : 'template_compile'
      await closeRequest(client, requestId, 'failed', failedNote(note))
      return 'failed'
    }
  }

  for (const {
    columns,
    key,
    version,
    item,
    secret,
    value,
    feature,
    rolePower,
    staffScope,
    text,
    template,
    schoolRolePower,
  } of versions) {
    const actor = {
      updated_by_staff_id: request.proposed_by_staff_id,
      updated_by_user_id: request.proposed_by_user_id,
    }
    if (schoolRolePower) {
      if (item.clears) {
        await deleteSchoolRolePower(client, schoolRolePower.schoolId, schoolRolePower)
      } else {
        await writeSchoolRolePower(client, schoolRolePower.schoolId, schoolRolePower, {
          scope: value as string,
          version,
          staffId: request.proposed_by_staff_id,
          userId: request.proposed_by_user_id,
          requestId,
        })
      }
    } else if (template) {
      if (item.clears) {
        await retireTemplateAt(client, template.key, template.target)
      } else {
        await writeTemplateAt(client, template.key, template.target, {
          body: normalisedBodyOf(template.key, value) as AnyTemplateBody,
          version,
          defaultHash: item.default_hash ?? templateDefaultHash(template.key),
          requestId,
          staffId: request.proposed_by_staff_id,
          userId: request.proposed_by_user_id,
        })
      }
    } else if (text) {
      if (item.clears) {
        await deleteTextOverride(client, text.key, text.schoolId)
      } else {
        await writeTextOverride(client, text.key, text.schoolId, {
          value: value as string,
          version,
          staffId: request.proposed_by_staff_id,
          userId: request.proposed_by_user_id,
          requestId,
        })
      }
    } else if (staffScope) {
      await writeStaffScope(client, staffScope.staffId, staffScope.role, {
        scope: staffScope.to,
        from: staffScope.from,
        version,
        actor: (await proposerOf()) ?? null,
        requestId,
      })
    } else if (rolePower) {
      await writeRolePower(client, rolePower.role, rolePower.ability, {
        granted: value === true,
        version,
        staffId: request.proposed_by_staff_id,
        requestId,
      })
    } else if (feature) {
      await writeFeatureTarget(client, feature.key, feature.target, {
        value: item.clears ? null : (value as FeatureValue),
        locked: item.locked,
        version,
        staffId: request.proposed_by_staff_id,
        requestId,
      })
    } else if (item.clears) {
      await whereTarget(client.from('setting_values').where('key', key), columns).delete()
    } else {
      // A secret goes to value_encrypted, re-encrypted for the value row; value stays NULL.
      const sealed = secret ? secretValues.seal(key, columns, value) : null
      await client.rawQuery(
        `INSERT INTO setting_values (key, level, region_id, school_id, user_id, staff_user_id, value,
           value_encrypted, locked, version, updated_by_staff_id, updated_by_user_id,
           change_request_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, NULL, NULL, ?::jsonb, ?, ?, ?, ?, ?, ?, now(), now())
         ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
           SET value = EXCLUDED.value,
             value_encrypted = ${secret ? 'EXCLUDED.value_encrypted' : 'NULL'},
             locked = EXCLUDED.locked, version = EXCLUDED.version,
             updated_by_staff_id = EXCLUDED.updated_by_staff_id,
             updated_by_user_id = EXCLUDED.updated_by_user_id,
             change_request_id = EXCLUDED.change_request_id, updated_at = now()`,
        [
          key,
          columns.level,
          columns.region_id,
          columns.school_id,
          secret ? null : JSON.stringify(value),
          sealed,
          item.locked,
          version,
          actor.updated_by_staff_id,
          actor.updated_by_user_id,
          requestId,
          // Lucid's binding type leaves out null, which Postgres takes as NULL.
        ] as (string | number | boolean)[]
      )
    }
    await client.table('config_versions').insert({
      subject_kind: schoolRolePower
        ? 'school_role_power'
        : template
          ? 'template'
          : text
            ? 'text'
            : staffScope
              ? 'staff_scope'
              : rolePower
                ? 'role_power'
                : feature
                  ? 'feature'
                  : 'setting',
      subject_key: key,
      level: columns.level,
      region_id: columns.region_id,
      school_id: columns.school_id,
      version,
      // A secret is never versioned: its marker only (§9).
      value: item.clears && !secret ? null : JSON.stringify(secret ? item.new_value : value),
      old_value: item.old_value === null ? null : JSON.stringify(item.old_value),
      cleared: item.clears,
      locked: item.locked,
      actor_staff_id: request.proposed_by_staff_id,
      actor_staff_role: actorRole,
      actor_user_id: request.proposed_by_user_id,
      approved_by_staff_id: approver.approverStaff?.id ?? null,
      approved_by_user_id: approver.approverUserId,
      change_request_id: requestId,
      created_at: now,
    })
    written.push({
      key: feature?.key ?? key,
      target: targetOf(columns),
      ...(feature ? { feature: feature.target } : {}),
      ...(rolePower ? { rolePower } : {}),
      ...(staffScope ? { staffScope: { staffId: staffScope.staffId, role: staffScope.role } } : {}),
      ...(text ? { text: true as const } : {}),
      ...(template ? { template: true as const } : {}),
      ...(schoolRolePower ? { subject: 'school_role_power' as const } : {}),
      current: item.old_value,
      // A secret's marker also when cleared (a key list names the keys removed).
      next: staffScope ? staffScope.to : item.clears && !secret ? null : item.new_value,
      clears: item.clears,
    })
  }

  await client
    .from('setting_change_requests')
    .where('id', requestId)
    .update({ status: 'applied', applied_at: now, updated_at: now })
  await client
    .from('setting_change_items')
    .where('change_request_id', requestId)
    .update({ is_open: false, new_value_encrypted: null })
  if (approver.approverStaff && request.origin !== 'school') {
    await logStaffActivity(
      approver.approverStaff,
      'setting_change.applied',
      'setting_change',
      requestId,
      { changes: changesOf(written) },
      client
    )
  }
  return 'applied'
}

/** The roles a staff member holds now. */
async function rolesOfStaff(client: QueryClientContract, staffId: number) {
  const rows = (await client
    .from('staff_role_assignments')
    .where('staff_user_id', staffId)
    .select('role')) as { role: string }[]
  return rows.map((row) => row.role)
}

/** The staff member's highest role (STAFF_ROLES order), for the school log (D-568). */
async function highestRoleOf(client: QueryClientContract, staffId: number) {
  const held = new Set(await rolesOfStaff(client, staffId))
  return STAFF_ROLES.find((role) => held.has(role)) ?? null
}

/**
 * An approved request applies now, or waits as `scheduled` when its
 * `starts_at` lies ahead (§10). Returns the final status.
 */
async function applyOrSchedule(
  client: QueryClientContract,
  requestId: number,
  approver: { approverStaff: StaffUser | null; approverUserId: number | null },
  verdicts: CompileVerdicts
): Promise<'applied' | 'scheduled' | 'stale' | 'failed'> {
  const row = (await client
    .from('setting_change_requests')
    .where('id', requestId)
    .select('starts_at')
    .first()) as { starts_at: Date | string | null }
  if (row.starts_at && new Date(row.starts_at).getTime() > Date.now()) {
    await client
      .from('setting_change_requests')
      .where('id', requestId)
      .update({ status: 'scheduled', updated_at: new Date() })
    return 'scheduled'
  }
  return applyRequest(client, requestId, approver, verdicts)
}

/** A scheduled request as the job reads it. */
type ScheduledRow = RequestRow & {
  starts_at: Date | string | null
  owner_decided_by: number | null
  principal_decided_by: number | null
}

/** Why a scheduled request may no longer apply; the note key under `configuration.failed_note`. */
type ScheduledRefusal =
  | 'proposer_disabled'
  | 'proposer_refused'
  | 'approver_inactive'
  | 'owner_inactive'
  | 'locked_above'
  | 'own_role'
  | StaffScopeGuard

/** The note a request closed by the job keeps (Indonesian; shown on Persetujuan). */
function failedNote(
  key:
    | ScheduledRefusal
    | 'error'
    | 'copy_check'
    | 'text_gone'
    | 'default_changed'
    | 'template_check'
    | 'template_gone'
    | 'template_default_changed'
    | 'template_compile'
    | 'letterhead_missing'
    | 'school_power_locked'
    | 'school_power_no_proposer'
    | 'school_power_own_role'
) {
  return i18nManager.locale('id').t(`configuration.failed_note.${key}`)
}

/**
 * The rights behind a scheduled request, checked again when it applies
 * (§10): what was allowed when it was approved may not be at its start.
 *
 * - A staff request without a Pemilik decision (the switch was off, so
 *   it never had one) applies on its proposer's right: the account must
 *   still be active and hold the power, Pemilik-only rule and scope for
 *   every item. A request Pemilik approved with a fresh code applies on
 *   that decision.
 * - A school request applies on its approver's right: the principal who
 *   approved it must still be the school's active principal; one that
 *   needed no principal (an operator's ordinary change, or the
 *   principal's own) needs its proposer still active in that role.
 *
 * An item whose entry is gone is left to `applyRequest`, which fails it.
 * Returns the proposer to record as approver when nobody else approved
 * (as `propose` records on its `apply` route), or a refusal.
 */
async function recheckScheduled(
  client: QueryClientContract,
  request: ScheduledRow
): Promise<{ refusal: ScheduledRefusal } | { staff: StaffUser | null }> {
  const items = (await client
    .from('setting_change_items')
    .where('change_request_id', request.id)
    .orderBy('id')
    .select(ITEM_COLUMNS)) as ItemRow[]
  const known = items.filter(
    (item) => item.subject_kind === 'setting' && registry.has(item.subject_key)
  )
  const switches = items.flatMap((item) => {
    const parsed = item.subject_kind === 'feature' ? targetOfRow(item) : null
    return parsed ? [parsed] : []
  })
  const cells = items.flatMap((item) => {
    const parsed = item.subject_kind === 'role_power' ? parseRolePowerKey(item.subject_key) : null
    return parsed ? [{ key: item.subject_key, role: parsed.role }] : []
  })
  const scopes = items.flatMap((item) => {
    const parsed = item.subject_kind === 'staff_scope' ? parseStaffScopeKey(item.subject_key) : null
    return parsed ? [{ key: item.subject_key, ...parsed }] : []
  })
  const textItems = items
    .filter((item) => item.subject_kind === 'text')
    .map((item) => ({ key: item.subject_key, target: textTargetOf(item) }))
  const templateItems = items.flatMap((item) => {
    const target = item.subject_kind === 'template' ? storedTemplateTargetOf(item) : null
    return target ? [{ key: item.subject_key, target }] : []
  })
  const schoolCellItems = items.filter((item) => item.subject_kind === 'school_role_power')
  const rightOf = async (proposer: Proposer) => {
    try {
      // Locked cells and the proposer's own added roles are applyRequest's (on every apply).
      for (const item of schoolCellItems) {
        await checkSchoolRolePowerRight(proposer, item.subject_key, Number(item.school_id))
      }
      for (const { key, target } of templateItems) await checkTemplateRight(proposer, key, target)
      // A key gone or no longer a term is applyRequest's (it fails the request).
      for (const { key, target } of textItems) await checkTextRight(proposer, key, target)
      // The guards of D-580 are applyRequest's (on every apply); the right is checked here.
      for (const { key } of scopes) checkStaffScopeRight(proposer, key)
      for (const item of known) {
        await checkRight(proposer, registry.get(item.subject_key), targetOf(item))
      }
      for (const { key, target } of switches) await checkFeatureRight(proposer, key, target)
      for (const { key, role } of cells) checkRolePowerRight(proposer, role, key)
      return true
    } catch (error) {
      if (error instanceof ChangeRefusedException) return false
      throw error
    }
  }

  if (request.origin === 'school') {
    const userId = request.principal_decided_by ?? request.proposed_by_user_id
    const roles = userId
      ? (
          (await client
            .from('school_memberships')
            .where({ school_id: request.school_id, user_id: userId, status: 'active' })
            .select('role')) as { role: MembershipRole }[]
        ).map((row) => row.role)
      : []
    const role: MembershipRole | null = roles.includes('principal')
      ? 'principal'
      : !request.principal_decided_by && roles.includes('operator')
        ? 'operator'
        : null
    if (!role) {
      return { refusal: request.principal_decided_by ? 'approver_inactive' : 'proposer_refused' }
    }
    const allowed = await rightOf({
      kind: 'school',
      schoolId: Number(request.school_id),
      userId: Number(userId),
      role,
    })
    if (!allowed) {
      return { refusal: request.principal_decided_by ? 'approver_inactive' : 'proposer_refused' }
    }
    return { staff: null }
  }

  if (request.owner_decided_by) {
    const owner = await StaffUser.find(request.owner_decided_by, { client })
    if (!owner || owner.disabledAt) return { refusal: 'owner_inactive' }
    await loadStaffAccess(owner)
    if (!hasRole(owner, 'owner')) return { refusal: 'owner_inactive' }
    return { staff: owner }
  }
  const proposer = request.proposed_by_staff_id
    ? await StaffUser.find(request.proposed_by_staff_id, { client })
    : null
  if (!proposer || proposer.disabledAt) return { refusal: 'proposer_disabled' }
  await loadStaffAccess(proposer)
  if (!(await rightOf({ kind: 'staff', staff: proposer }))) return { refusal: 'proposer_refused' }
  return { staff: proposer }
}

/** One due request in its own staff transaction; returns its final status. */
async function applyScheduled(id: number, now: Date) {
  const verdicts = await compileVerdicts((work) => staffTransaction(work), [id], 'scheduled')
  // No room to compile now: the request stays scheduled for the job's next run.
  if (verdicts.busy.has(id)) return 'skipped'
  return staffTransaction(async (client) => {
    const request = (await client
      .from('setting_change_requests')
      .where('id', id)
      .forUpdate()
      .first()) as ScheduledRow | undefined
    if (!request || request.status !== 'scheduled') return 'skipped'
    if (request.starts_at && new Date(request.starts_at).getTime() > now.getTime()) {
      return 'skipped'
    }
    const checked = await recheckScheduled(client, request)
    // The audit row names the staff member the request applies for (or would have).
    const actor =
      'staff' in checked
        ? checked.staff
        : request.origin !== 'school' && request.proposed_by_staff_id
          ? ((await StaffUser.find(request.proposed_by_staff_id, { client })) ?? null)
          : null
    let final: 'applied' | 'stale' | 'failed'
    if ('refusal' in checked) {
      await closeRequest(client, id, 'failed', failedNote(checked.refusal))
      final = 'failed'
    } else {
      const approverUserId =
        request.origin === 'school'
          ? (request.principal_decided_by ?? request.proposed_by_user_id)
          : null
      final = await applyRequest(
        client,
        id,
        { approverStaff: checked.staff, approverUserId },
        verdicts
      )
    }
    if (final !== 'applied' && actor && request.origin !== 'school') {
      await logStaffActivity(
        actor,
        `setting_change.${final}`,
        'setting_change',
        id,
        { scheduled: true, ...('refusal' in checked ? { refused: checked.refusal } : {}) },
        client
      )
    }
    return final
  })
}

/**
 * A request the job could not handle (an unexpected error, its
 * transaction rolled back) closes as `failed` with a note, in a
 * transaction of its own, so it does not come back every minute.
 */
async function failScheduled(id: number) {
  await staffTransaction(async (client) => {
    const request = (await client
      .from('setting_change_requests')
      .where('id', id)
      .forUpdate()
      .first()) as RequestRow | undefined
    if (request?.status === 'scheduled') {
      await closeRequest(client, id, 'failed', failedNote('error'))
    }
  })
}

/** What the log may say about an error: its kind and code, never a message that may hold a value. */
function errorKind(error: unknown) {
  const { name, code } = (error ?? {}) as { name?: unknown; code?: unknown }
  return {
    name: typeof name === 'string' ? name : 'unknown',
    code: typeof code === 'string' ? code : undefined,
  }
}

/**
 * `ApplyScheduledChanges` (§10): every `scheduled` request whose
 * `starts_at` has come applies, each in its own staff transaction, with
 * the approver who approved it. The rights behind it are checked again
 * first (`recheckScheduled`): a refusal closes it `failed` with a note.
 * A request whose target moved meanwhile turns `stale`; one the registry
 * no longer allows turns `failed`; an unexpected error is logged, closes
 * that request `failed` and the job goes on with the next one. Returns
 * the requests handled with their final status.
 */
export async function applyScheduledChanges(now = new Date()) {
  const due = await staffTransaction(
    async (client) =>
      (await client
        .from('setting_change_requests')
        .where('status', 'scheduled')
        .where('starts_at', '<=', now)
        .orderBy('starts_at', 'asc')
        .orderBy('id', 'asc')
        .limit(200)
        .select('id')) as { id: number }[]
  )
  const results: { requestId: number; status: string }[] = []
  for (const { id } of due) {
    let status: string
    try {
      status = await applyScheduled(Number(id), now)
    } catch (error) {
      logger.error(
        { requestId: Number(id), error: errorKind(error) },
        'Scheduled setting change could not be applied'
      )
      status = 'failed'
      try {
        await failScheduled(Number(id))
      } catch (closeError) {
        logger.error(
          { requestId: Number(id), error: errorKind(closeError) },
          'Scheduled setting change could not be closed as failed'
        )
      }
    }
    results.push({ requestId: Number(id), status })
  }
  if (results.some((result) => result.status === 'applied')) clearCaches()
  return results
}

/**
 * Applies values without a route or a code, for callers that have their
 * own check: a server command or seeder (`server`, demo and staging, only
 * someone with the server runs it) and the console trial actions
 * (`trial`, D-459 powers checked by the caller). Still one request with
 * items, history and an audit row of the acting staff member, so every
 * value has its record. Returns the request id.
 */
async function applyDirect(
  actor: StaffUser,
  given: AnyChangeInput[],
  reason: 'server' | 'trial',
  outer?: TransactionClientContract
) {
  const inputs = normalise(given)
  for (const input of inputs) {
    // A scope always goes through a usulan with its guards (D-580); a text with its checks (D-581);
    // a school's role power with its principal or Pemilik (D-690).
    if (
      isStaffScopeInput(input) ||
      isTextInput(input) ||
      isTemplateInput(input) ||
      isSchoolRolePowerInput(input)
    ) {
      throw new ChangeRefusedException('not_allowed', input.key)
    }
    if (isRolePowerInput(input)) {
      checkRolePowerStructure(input)
      continue
    }
    if (isFeatureInput(input)) {
      checkFeatureStructure(input)
      continue
    }
    const entry = entryOf(input.key)
    const refusal = structuralRefusal(entry, input.target.level, input)
    if (refusal) throw new ChangeRefusedException(refusal, entry.key)
  }
  const work = async (client: TransactionClientContract) => {
    const now = new Date()
    const [request] = (await client
      .table('setting_change_requests')
      .insert({
        status: 'approved',
        origin: 'console',
        proposed_by_staff_id: actor.id,
        reason,
        summary: JSON.stringify({ direct: true }),
        owner_decided_by: actor.id,
        owner_decided_at: now,
        created_at: now,
        updated_at: now,
      })
      .returning('id')) as { id: number }[]
    for (const input of inputs) {
      if (isRolePowerInput(input)) {
        await supersede(client, actor, input.key, ROLE_POWER_COLUMNS, request.id, 'role_power')
        await insertRolePowerItem(client, request.id, input)
        continue
      }
      if (isFeatureInput(input)) {
        const columns = await featureColumns(client, input)
        const key = subjectKeyOf(input.key, input.target)
        await supersede(client, actor, key, columns, request.id, 'feature')
        await insertFeatureItem(client, request.id, input, columns)
        continue
      }
      if (!isSettingInput(input)) continue
      const columns = columnsOf(input.target)
      await supersede(client, actor, input.key, columns, request.id)
      await insertItem(client, request.id, input)
    }
    // Templates never apply here (refused above), so nothing needs compiling.
    const status = await applyRequest(
      client,
      request.id,
      { approverStaff: actor, approverUserId: null },
      NONE_CHECKED
    )
    // A version moved by a concurrent write: nothing is kept, the caller tries again.
    if (status === 'stale') throw new ChangeRefusedException('changed_meanwhile', inputs[0]?.key)
    if (status !== 'applied') throw new Error(`Direct apply ended ${status}`)
    return request.id
  }
  if (outer) {
    // The caller's transaction commits it; the cache is cleared after that.
    const requestId = await work(outer)
    outer.after('commit', () => clearCaches())
    return requestId
  }
  const requestId = await staffTransaction(work)
  clearCaches()
  return requestId
}

/** Values (or switches) from a server command or seeder. Never call it from a request. */
export function applyFromServer(actor: StaffUser, inputs: AnyChangeInput[]) {
  return applyDirect(actor, inputs, 'server')
}

/**
 * A school's own trial length from the console's "Atur lama" or "Ikut
 * bawaan" (the school level of `trial.default_days`); `null` clears it.
 * The caller checks the trial power and limit (D-459, D-481) and passes
 * its staff transaction, so the length, the extension and the log are
 * kept or lost together.
 */
export function applySchoolTrialDays(
  actor: StaffUser,
  schoolId: number,
  days: number | null,
  client: TransactionClientContract
) {
  const target = { level: 'school', schoolId } as const
  return applyDirect(
    actor,
    [
      days === null
        ? { key: 'trial.default_days', target, clear: true }
        : { key: 'trial.default_days', target, value: days },
    ],
    'trial',
    client
  )
}

/* ----------------------------------------------------------------------
 * Decide and withdraw
 * -------------------------------------------------------------------- */

export interface Decided {
  requestId: number
  /**
   * `changed` (D-592): an item's value moved since the request was made;
   * nothing was written and the request still waits for Pemilik.
   */
  status: 'applied' | 'scheduled' | 'rejected' | 'changed' | 'stale' | 'failed' | 'skipped'
}

/** "Setujui dengan nilai sekarang berubah" (D-592): a request and the fingerprint Pemilik saw. */
export interface AcceptChanged {
  id: number
  fingerprint: string
}

/**
 * Pemilik's decision in Persetujuan on one or more requests. Approval
 * needs one fresh 2FA code for the whole batch (§7.3); a rejection
 * needs none. Every request is re-checked against the registry before
 * it applies.
 */
export async function decideAsOwner(
  staff: StaffUser,
  requestIds: number[],
  decision: {
    approve: boolean
    code?: string | null
    note?: string | null
    /** "Setujui dengan nilai sekarang berubah" (D-592): approve these over the values now. */
    acceptChanged?: AcceptChanged[]
  }
): Promise<Decided[]> {
  await loadStaffAccess(staff)
  if (!isOwner(staff)) throw new ChangeRefusedException('not_owner')
  if (requestIds.length === 0) throw new ChangeRefusedException('empty')
  // A rejection always says why, in the console too (D-568, D-592).
  if (!decision.approve && !decision.note?.trim()) throw new ChangeRefusedException('note_missing')
  const ids = [...new Set(requestIds)]
  // A changed value is accepted on one usulan's own sheet, after Pemilik saw it (D-592).
  if (decision.approve && (decision.acceptChanged?.length ?? 0) > 0 && ids.length > 1) {
    throw new ChangeRefusedException('changed_in_bulk')
  }
  if (decision.approve) await requireCode(staff, decision.code)
  const accepted = new Map(
    (decision.acceptChanged ?? []).map((entry) => [Number(entry.id), entry.fingerprint])
  )
  const verdicts = decision.approve
    ? await compileVerdicts(
        (work) => staffTransaction(work),
        ids,
        'pending_owner',
        compileAccountOf({ staff })
      )
    : NONE_CHECKED
  // No room to compile one of them: none is decided, every request stays open.
  if (verdicts.busy.size > 0) throw new ChangeRefusedException('compile_busy')

  const results: Decided[] = []
  for (const requestId of ids) {
    results.push(
      await staffTransaction(async (client) => {
        const request = (await client
          .from('setting_change_requests')
          .where('id', requestId)
          .forUpdate()
          .first()) as RequestRow | undefined
        if (!request || request.status !== 'pending_owner') {
          return { requestId, status: 'skipped' } as Decided
        }
        const now = new Date()
        if (request.origin === 'layer') {
          // An area-approved layer proposal (§7.1): its own checks and apply.
          const { finishLayerProposal } = await import('#layers/proposals')
          const status = await finishLayerProposal(client, staff, request, {
            approve: decision.approve,
            note: decision.note?.trim() || null,
          })
          return { requestId, status } as Decided
        }
        if (decision.approve) {
          // A moved value never closes the request (D-592): it waits until Pemilik accepts it.
          const kept = await rebaseMoved(client, staff, request, accepted.get(requestId))
          if (kept) return { requestId, status: 'changed' } as Decided
        }
        await client
          .from('setting_change_requests')
          .where('id', requestId)
          .update({
            owner_decided_by: staff.id,
            owner_decided_at: now,
            owner_totp_at: decision.approve ? now : null,
            decision_note: decision.note?.trim() || null,
            updated_at: now,
          })
        if (!decision.approve) {
          await closeRequest(client, requestId, 'rejected', decision.note?.trim() || null)
          await logStaffActivity(
            staff,
            'setting_change.rejected',
            'setting_change',
            requestId,
            {},
            client
          )
          return { requestId, status: 'rejected' } as Decided
        }
        await client
          .from('setting_change_requests')
          .where('id', requestId)
          .update({ status: 'approved' })
        await logStaffActivity(
          staff,
          'setting_change.approved',
          'setting_change',
          requestId,
          {},
          client
        )
        const status = await applyOrSchedule(
          client,
          requestId,
          { approverStaff: staff, approverUserId: null },
          verdicts
        )
        if (status !== 'applied' && status !== 'scheduled') {
          await logStaffActivity(
            staff,
            `setting_change.${status}`,
            'setting_change',
            requestId,
            {},
            client
          )
        }
        return { requestId, status } as Decided
      })
    )
  }
  clearCaches()
  return results
}

/** Whether a staff scope item's guard fails now, with the proposer it was sent by. */
async function scopeGuardFails(client: QueryClientContract, request: RequestRow, item: ItemRow) {
  const parsed = parseStaffScopeKey(item.subject_key)
  if (!parsed || !request.proposed_by_staff_id) return true
  const proposer = await StaffUser.find(request.proposed_by_staff_id, { client })
  if (!proposer) return true
  await loadStaffAccess(proposer)
  const held = await rolesHeldBy(client, [parsed.staffId])
  return (
    staffScopeGuard(proposer, parsed.staffId, held.get(parsed.staffId) ?? [], parsed.role) !== null
  )
}

/**
 * Approving over a changed value (D-592), under the request's lock:
 * reads every item's target now (locked for the write) and, when any
 * moved, keeps the request waiting (`true`) unless `fingerprint` is the
 * one Pemilik saw. Then each moved item is rebased to the version and
 * value now, so the apply below writes the proposal over them. An item
 * whose target can no longer be read (unknown key, role no longer held),
 * or a scope whose guard now fails, is left to the apply, which fails it
 * as before.
 */
async function rebaseMoved(
  client: QueryClientContract,
  staff: StaffUser,
  request: RequestRow,
  fingerprint: string | undefined
): Promise<boolean> {
  const staffRequest = request.origin !== 'school'
  const items = (await client
    .from('setting_change_items')
    .where('change_request_id', request.id)
    .orderBy('id')
    .select(staffRequest ? [...ITEM_COLUMNS, 'new_value_encrypted'] : ITEM_COLUMNS)) as ItemRow[]
  const seen: Seen[] = []
  const moved: { item: ItemRow; now: ItemNow }[] = []
  for (const item of items) {
    // The same items `viewsOf` puts into the fingerprint: open ones whose key still parses.
    const now = item.is_open === false ? null : await itemNow(client, item, true)
    if (!now) continue
    seen.push(seenOf(item, now))
    if (!now.moved || !(await rebasable(client, request, item, now))) continue
    moved.push({ item, now })
  }
  if (moved.length === 0) return false
  if (fingerprint !== fingerprintOf(Number(request.id), seen)) return true
  const rebased: { item: ItemRow; now: ItemNow }[] = []
  for (const { item, now } of moved) {
    const update: Record<string, unknown> = {
      base_version: now.version,
      old_value:
        item.subject_kind === 'setting' || now.value !== null ? JSON.stringify(now.value) : null,
    }
    const entry =
      item.subject_kind === 'setting' && registry.has(item.subject_key)
        ? registry.get(item.subject_key)
        : null
    if (entry && hasSecret(entry.type)) {
      // The marker names what changes against the value now (a key list's keys added and removed).
      const rows = await chainRows(client, entry, targetOf(item))
      const current = resolveSetting(entry, rows).value
      let next: SettingValue | null = null
      if (!item.clears) {
        next = await proposedSecretOf(client, request, item)
        // Not readable (`rebasable` let it through only when it was): left as it is.
        if (next === null) continue
      }
      update.new_value = JSON.stringify(
        secretChangeMarker(entry.type, current, next, Boolean(item.clears))
      )
    }
    await client.from('setting_change_items').where('id', item.id).update(update)
    rebased.push({ item, now })
  }
  // Only what was rebased: a secret left as it is is not logged, and nothing logs no entry.
  if (rebased.length === 0) return false
  await logStaffActivity(
    staff,
    'setting_change.rebased',
    'setting_change',
    Number(request.id),
    {
      items: rebased.map(({ item, now }) => ({
        key: item.subject_key,
        from: Number(item.base_version),
        to: now.version,
      })),
    },
    client
  )
  return false
}

/**
 * Whether a moved item can be rebased now, so approving with the value
 * now applies it (D-592): its target still reads (a known key, a role
 * still held), a scope's guard still passes (own account, a Pemilik's,
 * a high role fail it, D-580) and a new secret still opens. Otherwise
 * the apply closes the request as failed, as before; the page shows the
 * item as not `readable` and offers no approve-with-the-value-now.
 */
async function rebasable(
  client: QueryClientContract,
  request: RequestRow,
  item: ItemRow,
  now: ItemNow
): Promise<boolean> {
  if (!now.readable) return false
  if (item.subject_kind === 'staff_scope' && (await scopeGuardFails(client, request, item))) {
    return false
  }
  if (
    item.subject_kind === 'school_role_power' &&
    (await schoolRolePowerFault(client, request, item)) !== null
  ) {
    return false
  }
  const entry =
    item.subject_kind === 'setting' && registry.has(item.subject_key)
      ? registry.get(item.subject_key)
      : null
  if (entry && hasSecret(entry.type) && !item.clears) {
    return (await proposedSecretOf(client, request, item)) !== null
  }
  return true
}

/**
 * The new secret a staff request's item proposes, opened; null when it
 * cannot be opened (or for a school request, whose role never reads the
 * sealed column). Read here when the row was selected without it.
 */
async function proposedSecretOf(
  client: QueryClientContract,
  request: RequestRow,
  item: ItemRow
): Promise<SettingValue | null> {
  if (request.origin === 'school') return null
  let sealed = item.new_value_encrypted
  if (sealed === undefined) {
    const row = (await client
      .from('setting_change_items')
      .where('id', item.id)
      .select('new_value_encrypted')
      .first()) as { new_value_encrypted: string | null } | null
    sealed = row?.new_value_encrypted ?? null
  }
  if (!sealed) return null
  try {
    return secretValues.openProposed(Number(request.id), item.subject_key, item, sealed)
  } catch {
    return null
  }
}

/** The principal's decision on an operator's important change (§7.1). */
export async function decideAsPrincipal(
  principal: { schoolId: number; userId: number; role: MembershipRole },
  requestId: number,
  decision: { approve: boolean; note?: string | null }
): Promise<Decided> {
  if (principal.role !== 'principal') throw new ChangeRefusedException('not_allowed')
  const scope = { schoolId: principal.schoolId, userId: principal.userId }
  const verdicts = decision.approve
    ? await compileVerdicts(
        (work) => tenantTransaction(work, scope),
        [requestId],
        'pending_principal',
        compileAccountOf(principal)
      )
    : NONE_CHECKED
  if (verdicts.busy.size > 0) throw new ChangeRefusedException('compile_busy')
  const result = await tenantTransaction(
    async (client) => {
      const request = (await client
        .from('setting_change_requests')
        .where({ id: requestId, school_id: principal.schoolId })
        .forUpdate()
        .first()) as RequestRow | undefined
      if (!request || request.status !== 'pending_principal') {
        return { requestId, status: 'skipped' } as Decided
      }
      const now = new Date()
      await client
        .from('setting_change_requests')
        .where('id', requestId)
        .update({
          principal_decided_by: principal.userId,
          principal_decided_at: now,
          decision_note: decision.note?.trim() || null,
          updated_at: now,
        })
      if (!decision.approve) {
        await closeRequest(client, requestId, 'rejected', decision.note?.trim() || null)
        return { requestId, status: 'rejected' } as Decided
      }
      // Re-checked as the principal: the entry may have changed since the operator proposed.
      const items = (await client
        .from('setting_change_items')
        .where('change_request_id', requestId)
        .select(ITEM_COLUMNS)) as ItemRow[]
      const decided = { ...request, principal_decided_by: principal.userId }
      for (const item of items) {
        if (item.subject_kind === 'school_role_power') {
          // Also for a change that only applies later: closed with its reason, never scheduled.
          const fault = await schoolRolePowerFault(client, decided, item)
          if (fault) {
            await closeRequest(client, requestId, 'failed', failedNote(fault))
            return { requestId, status: 'failed' } as Decided
          }
          await checkSchoolRolePowerRight(
            { kind: 'school', ...principal },
            item.subject_key,
            Number(item.school_id)
          )
          continue
        }
        if (item.subject_kind === 'text') {
          const target = textTargetOf(item)
          checkTextStructure({
            key: item.subject_key,
            target,
            value: item.clears ? undefined : item.new_value,
            clear: item.clears,
          })
          await checkTextRight({ kind: 'school', ...principal }, item.subject_key, target)
          continue
        }
        if (item.subject_kind === 'template') {
          const target = storedTemplateTargetOf(item)
          if (!target) throw new ChangeRefusedException('level_not_allowed', item.subject_key)
          checkTemplateStructure({
            key: item.subject_key,
            target,
            body: item.clears ? undefined : item.new_value,
            clear: item.clears,
          })
          await checkTemplateRight({ kind: 'school', ...principal }, item.subject_key, target)
          continue
        }
        await checkItem(
          { kind: 'school', ...principal },
          {
            key: item.subject_key,
            target: targetOf(item),
            value: item.new_value ?? undefined,
            clear: item.clears,
          }
        )
      }
      const status = await applyOrSchedule(
        client,
        requestId,
        { approverStaff: null, approverUserId: principal.userId },
        verdicts
      )
      return { requestId, status } as Decided
    },
    { schoolId: principal.schoolId, userId: principal.userId }
  )
  settings.clearCache()
  texts.clearCache()
  documentTemplates.clearCache()
  schoolCells.forget(principal.schoolId)
  return result
}

/**
 * The proposer takes back a request that waits (§7.2 `withdrawn`), or
 * a `scheduled` one before it applies (§10, "Batalkan jadwal"); Pemilik
 * may also cancel any scheduled request, and the school's active
 * principal any scheduled request of their own school (D-573). A layer
 * request is withdrawn with its proposal (`AreaProposals.withdraw`), not
 * here.
 *
 * Who withdrew it and from which status is kept on the request
 * (`summary.withdrawn`), so the school log shows a cancelled schedule
 * (§11.2); staff withdrawals also write the staff audit row (§11.1).
 * Returns the status the request had.
 */
export async function withdraw(
  proposer: Proposer,
  requestId: number
): Promise<{ was: 'pending_owner' | 'pending_principal' | 'scheduled' }> {
  if (proposer.kind === 'staff') await loadStaffAccess(proposer.staff)
  return clientFor(proposer, async (client) => {
    const request = (await client
      .from('setting_change_requests')
      .where('id', requestId)
      .forUpdate()
      .first()) as (RequestRow & { starts_at: Date | string | null }) | undefined
    const own =
      request &&
      (proposer.kind === 'staff'
        ? request.proposed_by_staff_id === proposer.staff.id
        : request.proposed_by_user_id === proposer.userId &&
          Number(request.school_id) === proposer.schoolId)
    // Pemilik, or the school's principal on a school request, cancels a scheduled change of
    // others (D-573). One with a start time that is no longer scheduled (the job applied it,
    // or it was cancelled meanwhile) answers `not_pending`, as for the proposer (D-594).
    const timed =
      request?.status === 'scheduled' ||
      (Boolean(request?.starts_at) &&
        !['pending_owner', 'pending_principal'].includes(request!.status))
    const ownerOnScheduled = timed && proposer.kind === 'staff' && isOwner(proposer.staff)
    const principalOnScheduled =
      timed &&
      request!.origin === 'school' &&
      proposer.kind === 'school' &&
      proposer.role === 'principal' &&
      Number(request!.school_id) === proposer.schoolId
    if (
      !request ||
      request.origin === 'layer' ||
      !(own || ownerOnScheduled || principalOnScheduled)
    ) {
      throw new ChangeRefusedException('not_allowed')
    }
    if (!['pending_owner', 'pending_principal', 'scheduled'].includes(request.status)) {
      throw new ChangeRefusedException('not_pending')
    }
    const was = request.status as 'pending_owner' | 'pending_principal' | 'scheduled'
    await closeRequest(client, requestId, 'withdrawn', null)
    const by =
      proposer.kind === 'staff'
        ? { kind: 'staff', role: await highestRoleOf(client, proposer.staff.id) }
        : { kind: 'school', user_id: proposer.userId, role: proposer.role }
    await client.rawQuery(
      `UPDATE setting_change_requests SET summary = summary || ?::jsonb WHERE id = ?`,
      [JSON.stringify({ withdrawn: { was, at: new Date().toISOString(), by } }), requestId]
    )
    if (proposer.kind === 'staff') {
      await logStaffActivity(
        proposer.staff,
        'setting_change.withdrawn',
        'setting_change',
        requestId,
        { was: request.status },
        client
      )
    }
    return { was }
  })
}

/* ----------------------------------------------------------------------
 * Layer proposals through Pemilik (§7.1)
 * -------------------------------------------------------------------- */

/**
 * Whether an area-approved layer proposal waits for Pemilik: the same
 * switch as staff changes (D-561), read inside the write.
 */
export function layerNeedsOwner(client: QueryClientContract) {
  return ownerApprovalNeeded(client)
}

/**
 * The request that puts an area-approved layer proposal in Pemilik's
 * Persetujuan: origin `layer`, no items, the proposer and reason of the
 * proposal. Logged as proposed by the area approver.
 */
export async function openLayerRequest(
  client: QueryClientContract,
  areaApprover: StaffUser,
  proposal: {
    id: number
    proposed_by_staff_id: number | null
    reason: string | null
  },
  schools: number
) {
  const now = new Date()
  const [request] = (await client
    .table('setting_change_requests')
    .insert({
      status: 'pending_owner',
      origin: 'layer',
      layer_proposal_id: proposal.id,
      proposed_by_staff_id: proposal.proposed_by_staff_id,
      reason: proposal.reason,
      summary: JSON.stringify({ schools }),
      created_at: now,
      updated_at: now,
    })
    .returning('id')) as { id: number }[]
  await logStaffActivity(
    areaApprover,
    'setting_change.proposed',
    'setting_change',
    request.id,
    { status: 'pending_owner', layer_proposal: proposal.id },
    client
  )
  return request.id
}

/**
 * Pemilik's decision on a layer request (or the proposer's withdrawal)
 * is recorded on it and logged as the actor's.
 */
export async function closeLayerRequest(
  client: QueryClientContract,
  actor: StaffUser,
  requestId: number,
  status: 'applied' | 'rejected' | 'failed' | 'withdrawn',
  note: string | null
) {
  const now = new Date()
  await client
    .from('setting_change_requests')
    .where('id', requestId)
    .update({
      status,
      decision_note: note,
      ...(status === 'withdrawn'
        ? {}
        : {
            owner_decided_by: actor.id,
            owner_decided_at: now,
            owner_totp_at: status === 'rejected' ? null : now,
          }),
      applied_at: status === 'applied' ? now : null,
      updated_at: now,
    })
  await logStaffActivity(actor, `setting_change.${status}`, 'setting_change', requestId, {}, client)
}

/* ----------------------------------------------------------------------
 * Lists for Persetujuan
 * -------------------------------------------------------------------- */

export interface RequestView {
  id: number
  status: string
  /** As stored: `console`, `restore`, `package`, `layer` or `school` (a school's change, D-594). */
  origin: string
  /** A school's change on Pemilik's Terjadwal (D-594): its school; null on any other row. */
  school: { id: number; name: string } | null
  reason: string | null
  decisionNote: string | null
  proposedByStaffId: number | null
  proposedByName: string | null
  createdAt: string
  appliedAt: string | null
  /** Jadwalkan (§10): when the change applies. */
  startsAt: string | null
  /** A restore (§9): the version it brings back. */
  restoreOfVersionId: number | null
  schools: number
  /** An area-approved layer proposal waiting for Pemilik (§7.1). */
  layer: {
    publicId: string
    domain: string
    action: string
    label: string | null
    regionName: string | null
    areaApproverName: string | null
    proposalStatus: string
  } | null
  items: {
    key: string
    target: Target
    /** A setting, a feature switch or a role power item. */
    subject: Subject
    /** A feature switch item's target (its key is the feature key). */
    feature?: FeatureTarget
    /** The switch target as pages show it; null for a setting. */
    featureTarget: FeatureTargetView | null
    /** A role power item's cell (its key is `<role>:<ability>`); absent for other items. */
    rolePower?: { role: StaffRole; ability: StaffAbility }
    /** A staff scope item's person, role and scopes with names (its key is `<staffId>:<role>`). */
    staffScope?: StaffScopeView
    /** A template item's name as a lang key (D-585); absent for other items. */
    templateName?: string
    /** A school role power item's code default: what its cell reads as while a value is null. */
    defaultScope?: Scope | null
    old: SettingValue
    next: SettingValue | null
    clears: boolean
    locked: boolean
    /**
     * The target changed since the request was made: approving keeps it
     * waiting as `changed` until Pemilik accepts the new value (D-592).
     */
    moved: boolean
    /** The value now, in the form of `old` (a secret only as its marker); only when `moved`. */
    current: SettingValue | null
    /**
     * False when the item's target can no longer be read or rebased (a
     * key gone from the registry, a role no longer held, a scope guard
     * that now fails, a secret that no longer opens): approving closes
     * the request as failed instead of applying it (D-592). Checked in
     * full for a moved open item; otherwise by its key alone.
     */
    readable: boolean
  }[]
  /** The kind of usulan the inbox shows (D-592). */
  kind: RequestKind
  /** Darurat: pinned on top of Menunggu (D-569, D-592). */
  urgent: boolean
  /**
   * Where the items apply: one level with the region or school name
   * (`null` for Nasional; the console fills in its word), or `mixed`.
   */
  context: { level: 'global' | 'region' | 'school' | 'mixed'; name: string | null }
  /**
   * Opaque; changes when any open item's current version or value changes
   * (D-592). Only for Pemilik on a request waiting for him; `''` otherwise.
   */
  fingerprint: string
}

export type RequestKind =
  'setting' | 'feature' | 'text' | 'template' | 'role' | 'package' | 'layer' | 'mixed'

const KIND_OF_SUBJECT: Record<Subject, RequestKind> = {
  setting: 'setting',
  feature: 'feature',
  text: 'text',
  template: 'template',
  role_power: 'role',
  staff_scope: 'role',
  school_role_power: 'role',
}

/** A request's kind: layer and package by origin, else its items' subject; several: `mixed`. */
export function requestKindOf(origin: string, subjects: Subject[]): RequestKind {
  if (origin === 'layer') return 'layer'
  if (origin === 'package') return 'package'
  const kinds = new Set(subjects.map((subject) => KIND_OF_SUBJECT[subject]))
  if (kinds.size > 1) return 'mixed'
  return kinds.values().next().value ?? 'setting'
}

/** An open item's part of the fingerprint: `[itemId, version, sha256(JSON(value now))]`. */
type Seen = [number, number, string]

/**
 * The value is hashed in `itemNow`'s form (a secret as its stored marker,
 * never plaintext), so a target changed without a version bump (a staff
 * scope, say) still changes the fingerprint.
 */
function seenOf(item: ItemRow, now: ItemNow): Seen {
  const hash = createHash('sha256')
    .update(JSON.stringify(now.value ?? null))
    .digest('hex')
  return [Number(item.id), now.version, hash]
}

/** The fingerprint of a request from its open items' current versions and values. */
function fingerprintOf(requestId: number, versions: Seen[]) {
  const text = [...versions]
    .sort((a, b) => a[0] - b[0])
    .map(([id, version, hash]) => `${id}:${version}:${hash}`)
    .join(',')
  return createHash('sha256').update(`${requestId}|${text}`).digest('hex').slice(0, 32)
}

/**
 * What an open item's target holds now (D-592): its current version, the
 * value in the item's `old_value` form (a secret as its marker, a
 * template its body), whether it moved since the request was made, and
 * whether the value could be read (an unknown key or a role no longer
 * held cannot be rebased; apply then fails it as before). Null for an
 * item whose key no longer parses.
 */
interface ItemNow {
  version: number
  value: SettingValue | null
  moved: boolean
  readable: boolean
}

async function itemNow(
  client: QueryClientContract,
  item: ItemRow,
  forUpdate: boolean
): Promise<ItemNow | null> {
  const base = Number(item.base_version)
  if (item.subject_kind === 'school_role_power') {
    if (!parseSchoolRolePowerKey(item.subject_key)) return null
    const { version, scope } = await schoolRolePowerVersionOf(
      client,
      Number(item.school_id),
      item.subject_key,
      forUpdate
    )
    return { version, value: scope, moved: version !== base, readable: knownKey(item) }
  }
  if (item.subject_kind === 'template') {
    const target = storedTemplateTargetOf(item)
    if (!target) return null
    const { version } = await templateVersionAt(client, item.subject_key, target, forUpdate)
    const now = await templateNow(client, item.subject_key, target)
    return {
      version,
      value: (now.body ?? null) as SettingValue | null,
      moved: version !== base,
      readable: true,
    }
  }
  if (item.subject_kind === 'text') {
    const target = textTargetOf(item)
    const schoolId = target.level === 'school' ? target.schoolId : null
    const { version } = await textVersionOf(client, item.subject_key, schoolId, forUpdate)
    const now = await textInForce(client, item.subject_key, target)
    return { version, value: now.text, moved: version !== base, readable: true }
  }
  if (item.subject_kind === 'staff_scope') {
    const parsed = parseStaffScopeKey(item.subject_key)
    if (!parsed) return null
    const { version, scope } = await staffScopeVersionOf(
      client,
      parsed.staffId,
      parsed.role,
      forUpdate
    )
    return {
      version,
      value: (scope ?? null) as unknown as SettingValue | null,
      moved: scope === null || version !== base || !sameScope(scope, item.old_value as never),
      readable: scope !== null,
    }
  }
  if (item.subject_kind === 'role_power') {
    const parsed = parseRolePowerKey(item.subject_key)
    if (!parsed) return null
    const { version, row } = await rolePowerVersionOf(
      client,
      parsed.role,
      parsed.ability,
      forUpdate
    )
    return {
      version,
      value: rolePowerValueOf(parsed.role, parsed.ability, row),
      moved: version !== base,
      readable: true,
    }
  }
  if (item.subject_kind === 'feature') {
    const parsed = targetOfRow(item)
    if (!parsed) return null
    const { version, row } = await featureVersionOf(
      client,
      parsed.key,
      parsed.target,
      item,
      forUpdate
    )
    const entry = featureRegistry.has(parsed.key) ? featureRegistry.get(parsed.key) : null
    return {
      version,
      value: entry ? (featureValueOf(entry, parsed.target, row) as SettingValue | null) : null,
      moved: version !== base,
      readable: entry !== null,
    }
  }
  let version: number
  if (forUpdate) {
    const locked = await versionOf(client, item.subject_key, item)
    version = Number(locked.version)
  } else {
    version = Number(await currentVersion(client, item.subject_key, item))
  }
  const entry = registry.has(item.subject_key) ? registry.get(item.subject_key) : null
  if (!entry) return { version, value: null, moved: version !== base, readable: false }
  const rows = await chainRows(client, entry, targetOf(item))
  const current = resolveSetting(entry, rows).value
  return {
    version,
    value: hasSecret(entry.type) ? storedMarker(current) : current,
    moved: version !== base,
    readable: true,
  }
}

/** An item's key still known to this release (a setting, a switch, a school role power); others pass. */
function knownKey(item: ItemRow) {
  if (item.subject_kind === 'setting') return registry.has(item.subject_key)
  if (item.subject_kind === 'feature') {
    const parsed = targetOfRow(item)
    return parsed !== null && featureRegistry.has(parsed.key)
  }
  if (item.subject_kind === 'school_role_power') {
    const cell = parseSchoolRolePowerKey(item.subject_key)
    return cell !== null && findPower(cell.power) !== null
  }
  return true
}

/** A number column as Postgres hands it back (bigint as a string), or null. */
function idOrNull(value: number | string | null | undefined) {
  return value === null || value === undefined ? null : Number(value)
}

/** `whereTarget` in memory, for rows already read without personal columns. */
function atColumns(
  row: { level: string; region_id: number | string | null; school_id: number | string | null },
  columns: ScopeColumns
) {
  return (
    row.level === columns.level &&
    idOrNull(row.region_id) === idOrNull(columns.region_id) &&
    idOrNull(row.school_id) === idOrNull(columns.school_id)
  )
}

/** A target's key in the batches below: `global`, `school:<id>` or `region:<id>`. */
function chainKeyOf(target: Target) {
  if (target.level === 'global') return 'global'
  return target.level === 'school' ? `school:${target.schoolId}` : `region:${target.regionId}`
}

/**
 * `chainRows`' scopes for many targets at once: one query for the
 * schools' regions, one (recursive) for the regions' ancestors.
 */
async function chainScopesOf(
  client: QueryClientContract,
  targets: Target[]
): Promise<Map<string, ScopeColumns[]>> {
  const out = new Map<string, ScopeColumns[]>()
  const schoolIds = [
    ...new Set(targets.flatMap((target) => (target.level === 'school' ? [target.schoolId] : []))),
  ]
  const regionIds = [
    ...new Set(
      targets.flatMap((target) =>
        target.level === 'global' || target.level === 'school' ? [] : [target.regionId]
      )
    ),
  ]
  const above = new Map<string, ScopeColumns[]>()
  if (schoolIds.length > 0) {
    const schools = (await client
      .from('schools as s')
      .leftJoin('regions as r', 'r.id', 's.region_id')
      .whereIn('s.id', schoolIds)
      .select('s.id', 's.region_id', 's.district_id', 'r.parent_id as province_id')) as {
      id: number | string
      region_id: number | string | null
      district_id: number | string | null
      province_id: number | string | null
    }[]
    for (const school of schools) {
      // `regionScopesOfSchool`: province, regency and district, top down.
      const scopes: ScopeColumns[] = []
      if (school.province_id) {
        scopes.push(columnsOf({ level: 'province', regionId: Number(school.province_id) }))
      }
      if (school.region_id) {
        scopes.push(columnsOf({ level: 'regency', regionId: Number(school.region_id) }))
      }
      if (school.district_id) {
        scopes.push(columnsOf({ level: 'district', regionId: Number(school.district_id) }))
      }
      above.set(`school:${Number(school.id)}`, scopes)
    }
  }
  if (regionIds.length > 0) {
    // `ancestorsOf` for every region at once.
    const result = await client.rawQuery(
      `WITH RECURSIVE up AS (
         SELECT id AS start_id, id, parent_id, level, 0 AS depth FROM regions
           WHERE id IN (${regionIds.map(() => '?').join(', ')})
         UNION ALL
         SELECT up.start_id, r.id, r.parent_id, r.level, up.depth + 1
           FROM regions r JOIN up ON r.id = up.parent_id
           WHERE up.depth < 5
       )
       SELECT start_id, id, level FROM up WHERE depth > 0`,
      regionIds
    )
    for (const row of result.rows as { start_id: number | string; id: number; level: string }[]) {
      if (!['province', 'regency', 'district'].includes(row.level)) continue
      const key = `region:${Number(row.start_id)}`
      above.set(key, [
        ...(above.get(key) ?? []),
        columnsOf({ level: row.level as 'province', regionId: Number(row.id) }),
      ])
    }
  }
  for (const target of targets) {
    const key = chainKeyOf(target)
    if (out.has(key)) continue
    const scopes: ScopeColumns[] = [columnsOf({ level: 'global' })]
    scopes.push(...(above.get(key) ?? []))
    if (target.level !== 'global') scopes.push(columnsOf(target))
    out.set(key, scopes)
  }
  return out
}

/** A `setting_values` row as `itemsNow` reads it. */
interface ListedSettingRow {
  key: string
  level: RowLevel
  region_id: number | string | null
  school_id: number | string | null
  version: number | string
  locked: boolean
  value: SettingValue | null
  value_encrypted?: string | null
  has_value: boolean
}

/** A `text_overrides` row as `itemsNow` reads it. */
interface ListedTextRow {
  lang_key: string
  school_id: number | string | null
  value: string
  default_hash: string
  version: number | string
}

/**
 * The last history version per target among `rows`' subjects, one
 * query: `config_versions` grouped by key and place, read only at the
 * levels, regions and schools asked for. Personal rows are left out.
 */
async function historyMaximaOf(
  client: QueryClientContract,
  subjectKind: 'setting' | 'text',
  keys: string[],
  places: { regionIds: number[]; schoolIds: number[] }
) {
  if (keys.length === 0) return []
  return (await client
    .from('config_versions')
    .where('subject_kind', subjectKind)
    .whereIn('subject_key', [...new Set(keys)])
    .whereNull('user_id')
    .whereNull('staff_user_id')
    .where((query) => {
      query.where('level', 'global')
      if (places.regionIds.length > 0) query.orWhereIn('region_id', places.regionIds)
      if (places.schoolIds.length > 0) query.orWhereIn('school_id', places.schoolIds)
    })
    .groupBy('subject_key', 'level', 'region_id', 'school_id')
    .select('subject_key', 'level', 'region_id', 'school_id')
    .max('version as version')) as {
    subject_key: string
    level: RowLevel
    region_id: number | string | null
    school_id: number | string | null
    version: number | string | null
  }[]
}

/**
 * `itemNow` for the open items of a list (D-594), without locks: one
 * version read per item, and the values in batches, one query per table
 * (settings: the schools' and regions' scopes, `setting_values` and the
 * history maxima; texts: `text_overrides` and the history maxima; role
 * powers and staff scopes: the rows `rolePowerVersionsOf` and
 * `staffScopeVersionsOf` read; a switch: the row its version read
 * gives). A template's body is still read per item (`templateNow`), only
 * for an item whose value is wanted. `wanted(item, moved)` says whose
 * value is needed (the fingerprint, a moved item); other items get
 * `value: null`. An item whose key no longer parses has no entry, as
 * `itemNow` returns null for it. Each entry equals what `itemNow`
 * returns for the item, so a fingerprint from a list matches the one
 * `rebaseMoved` hashes on approve.
 */
async function itemsNow<Item extends ItemRow>(
  client: QueryClientContract,
  items: Item[],
  wanted: (item: Item, moved: boolean) => boolean
): Promise<Map<number, ItemNow>> {
  const out = new Map<number, ItemNow>()
  const open = items.filter((item) => item.is_open)
  const baseOf = (item: ItemRow) => Number(item.base_version)

  // Role powers and staff scopes: rows and history maxima read once; the value comes with them.
  const cells = await rolePowerVersionsOf(
    client,
    open.flatMap((item) => {
      const parsed = item.subject_kind === 'role_power' ? parseRolePowerKey(item.subject_key) : null
      return parsed ? [parsed] : []
    })
  )
  const scopes = await staffScopeVersionsOf(
    client,
    open.flatMap((item) => {
      const parsed =
        item.subject_kind === 'staff_scope' ? parseStaffScopeKey(item.subject_key) : null
      return parsed ? [parsed] : []
    })
  )

  const schoolCellStates = await schoolRolePowerVersionsOf(
    client,
    open.flatMap((item) =>
      item.subject_kind === 'school_role_power'
        ? [{ schoolId: Number(item.school_id), key: item.subject_key }]
        : []
    )
  )

  const settingItems: Item[] = []
  const textItems: Item[] = []
  for (const item of open) {
    const id = Number(item.id)
    if (item.subject_kind === 'school_role_power') {
      const state = schoolCellStates.get(
        schoolCellRef({ schoolId: Number(item.school_id), key: item.subject_key })
      )
      if (!state || !parseSchoolRolePowerKey(item.subject_key)) continue
      out.set(id, {
        version: state.version,
        value: state.scope,
        moved: state.version !== baseOf(item),
        readable: knownKey(item),
      })
    } else if (item.subject_kind === 'role_power') {
      const parsed = parseRolePowerKey(item.subject_key)
      const cell = parsed ? cells.get(item.subject_key) : undefined
      if (!parsed || !cell) continue
      out.set(id, {
        version: cell.version,
        value: rolePowerValueOf(parsed.role, parsed.ability, cell.row),
        moved: cell.version !== baseOf(item),
        readable: true,
      })
    } else if (item.subject_kind === 'staff_scope') {
      const state = parseStaffScopeKey(item.subject_key) ? scopes.get(item.subject_key) : undefined
      if (!state) continue
      const { version, scope } = state
      out.set(id, {
        version,
        value: (scope ?? null) as unknown as SettingValue | null,
        moved:
          scope === null || version !== baseOf(item) || !sameScope(scope, item.old_value as never),
        readable: scope !== null,
      })
    } else if (item.subject_kind === 'feature') {
      const parsed = targetOfRow(item)
      if (!parsed) continue
      const { version, row } = await featureVersionOf(client, parsed.key, parsed.target, item)
      const entry = featureRegistry.has(parsed.key) ? featureRegistry.get(parsed.key) : null
      out.set(id, {
        version,
        value: entry ? (featureValueOf(entry, parsed.target, row) as SettingValue | null) : null,
        moved: version !== baseOf(item),
        readable: entry !== null,
      })
    } else if (item.subject_kind === 'template') {
      const target = storedTemplateTargetOf(item)
      if (!target) continue
      const { version } = await templateVersionAt(client, item.subject_key, target)
      const moved = version !== baseOf(item)
      const now = wanted(item, moved) ? await templateNow(client, item.subject_key, target) : null
      const value = (now?.body ?? null) as SettingValue | null
      out.set(id, { version, value, moved, readable: true })
    } else if (item.subject_kind === 'text') {
      textItems.push(item)
    } else {
      settingItems.push(item)
    }
  }

  if (textItems.length > 0) {
    const schoolIds = [
      ...new Set(
        textItems.flatMap((item) => (item.school_id === null ? [] : [Number(item.school_id)]))
      ),
    ]
    const rows = (await client
      .from('text_overrides')
      .whereIn('lang_key', [...new Set(textItems.map((item) => item.subject_key))])
      .where((query) => {
        query.whereNull('school_id')
        if (schoolIds.length > 0) query.orWhereIn('school_id', schoolIds)
      })
      .select('lang_key', 'school_id', 'value', 'default_hash', 'version')) as ListedTextRow[]
    const rowAt = (key: string, schoolId: number | null) =>
      rows.find((row) => row.lang_key === key && idOrNull(row.school_id) === schoolId) ?? null
    const missing = textItems.filter((item) => !rowAt(item.subject_key, idOrNull(item.school_id)))
    const maxima = await historyMaximaOf(
      client,
      'text',
      missing.map((item) => item.subject_key),
      { regionIds: [], schoolIds }
    )
    for (const item of textItems) {
      const schoolId = idOrNull(item.school_id)
      // `textVersionOf`: the target's row, else its last history version, else 0.
      const own = rowAt(item.subject_key, schoolId)
      const history = maxima.find(
        (row) =>
          row.subject_key === item.subject_key &&
          row.level === (schoolId === null ? 'global' : 'school') &&
          idOrNull(row.school_id) === schoolId
      )
      const version = own ? Number(own.version) : Number(history?.version ?? 0)
      const moved = version !== baseOf(item)
      let value: SettingValue | null = null
      if (wanted(item, moved)) {
        // `textInForce`: the target's own active text, else (a school) the active Global one,
        // else the lang file.
        const global = rowAt(item.subject_key, null)
        const active = (row: ListedTextRow | null) =>
          row !== null && textStatusOf({ ...row, school_id: idOrNull(row.school_id) }) === 'active'
        const globalText = active(global) ? global!.value : null
        if (active(own)) value = own!.value
        else if (schoolId !== null && globalText !== null) value = globalText
        else value = defaultTextOf(item.subject_key)
      }
      out.set(Number(item.id), { version, value, moved, readable: true })
    }
  }

  if (settingItems.length > 0) {
    const targets = settingItems.map((item) => targetOf(item))
    const chains = await chainScopesOf(client, targets)
    const allScopes = [...chains.values()].flat()
    const regionIds = [
      ...new Set(allScopes.flatMap((scope) => (scope.region_id === null ? [] : [scope.region_id]))),
    ]
    const schoolIds = [
      ...new Set(allScopes.flatMap((scope) => (scope.school_id === null ? [] : [scope.school_id]))),
    ]
    // Encrypted values only for secrets, which only staff requests hold (`checkItem`).
    const secrets = settingItems.some(
      (item) => registry.has(item.subject_key) && hasSecret(registry.get(item.subject_key).type)
    )
    const rows = (await client
      .from('setting_values')
      .whereIn('key', [...new Set(settingItems.map((item) => item.subject_key))])
      .whereNull('user_id')
      .whereNull('staff_user_id')
      .where((query) => {
        query.where('level', 'global')
        if (regionIds.length > 0) query.orWhereIn('region_id', regionIds)
        if (schoolIds.length > 0) query.orWhereIn('school_id', schoolIds)
      })
      .select(
        'key',
        'level',
        'region_id',
        'school_id',
        'version',
        'locked',
        'value',
        ...(secrets ? ['value_encrypted'] : []),
        // `chainRows`' NOT NULL filter as SQL sees it (a JSON null is a value there).
        client.raw('(value IS NOT NULL) AS has_value')
      )) as ListedSettingRow[]
    const ownRowOf = (item: ItemRow) =>
      rows.find((row) => row.key === item.subject_key && atColumns(row, item)) ?? null
    const missing = settingItems.filter((item) => !ownRowOf(item))
    const maxima = await historyMaximaOf(
      client,
      'setting',
      missing.map((item) => item.subject_key),
      {
        regionIds: [
          ...new Set(
            missing.flatMap((item) => (item.region_id === null ? [] : [Number(item.region_id)]))
          ),
        ],
        schoolIds: [
          ...new Set(
            missing.flatMap((item) => (item.school_id === null ? [] : [Number(item.school_id)]))
          ),
        ],
      }
    )
    for (const item of settingItems) {
      // `currentVersion`: the value row's version, else the last history version, else 0.
      const own = ownRowOf(item)
      const history = own
        ? undefined
        : maxima.find((row) => row.subject_key === item.subject_key && atColumns(row, item))
      const version = own ? Number(own.version) : Number(history?.version ?? 0)
      const moved = version !== baseOf(item)
      const entry = registry.has(item.subject_key) ? registry.get(item.subject_key) : null
      if (!entry) {
        out.set(Number(item.id), { version, value: null, moved, readable: false })
        continue
      }
      let value: SettingValue | null = null
      if (wanted(item, moved)) {
        // `chainRows`, then `resolveSetting`, as `itemNow` reads them.
        const secret = hasSecret(entry.type)
        const scopesOfItem = chains.get(chainKeyOf(targetOf(item))) ?? []
        const chain: ValueRow[] = []
        for (const row of rows) {
          if (row.key !== entry.key) continue
          if (secret ? !row.value_encrypted : !row.has_value) continue
          if (!scopesOfItem.some((scope) => atColumns(row, scope))) continue
          let stored = row.value as SettingValue
          if (secret) {
            try {
              stored = secretValues.open(
                entry.key,
                {
                  level: row.level,
                  region_id: idOrNull(row.region_id),
                  school_id: idOrNull(row.school_id),
                },
                row.value_encrypted!
              )
            } catch {
              continue
            }
          }
          chain.push({
            level: row.level,
            value: stored,
            locked: row.locked,
            scopeId: idOrNull(row.region_id) ?? idOrNull(row.school_id) ?? null,
          })
        }
        const current = resolveSetting(entry, chain).value
        value = secret ? storedMarker(current) : current
      }
      out.set(Number(item.id), { version, value, moved, readable: true })
    }
  }
  return out
}

/**
 * The views of a list of requests. `fingerprints`: the viewer may decide
 * as Pemilik, so a request waiting for him (`pending_owner`) carries its
 * fingerprint (D-592); every other request, and every other viewer, gets
 * `''` and no current-value reads beyond the moved items'. Every open
 * item's version and value now come from one `itemsNow` for the list
 * (D-594).
 */
async function viewsOf(
  client: QueryClientContract,
  requests: any[],
  names: boolean,
  fingerprints = false
) {
  if (requests.length === 0) return []
  const items = (await client
    .from('setting_change_items')
    .whereIn(
      'change_request_id',
      requests.map((request) => request.id)
    )
    .orderBy('id')
    .select(ITEM_COLUMNS)) as (ItemRow & { change_request_id: number; is_open: boolean })[]
  const layerIds = requests
    .map((request) => request.layer_proposal_id)
    .filter((id): id is number => id !== null && id !== undefined)
  const layers = layerIds.length
    ? ((await client
        .from('layer_proposals as p')
        .leftJoin('regions as g', 'g.id', 'p.region_id')
        .leftJoin('staff_users as d', 'd.id', 'p.decided_by_staff_id')
        .whereIn('p.id', layerIds)
        .select(
          'p.id',
          'p.public_id',
          'p.domain',
          'p.action',
          'p.payload',
          'p.status',
          'g.name as region_name',
          'd.name as approver_name'
        )) as {
        id: number
        public_id: string
        domain: string
        action: string
        payload: { label?: string | null } | null
        status: string
        region_name: string | null
        approver_name: string | null
      }[])
    : []
  const refNames = await featureRefNamesOf(
    client,
    items.flatMap((item) => {
      const parsed = item.subject_kind === 'feature' ? targetOfRow(item) : null
      return parsed ? [parsed.target] : []
    })
  )
  // Staff scope items' names, read once for the list.
  const scopeItems = items.filter((item) => item.subject_kind === 'staff_scope')
  const nameScope = await staffScopeNamer(
    client,
    scopeItems.map((item) => ({
      key: item.subject_key,
      scope: item.new_value,
      previous: item.old_value,
    }))
  )
  const places = await placeNamesOf(
    client,
    items.flatMap((item) => {
      if (item.subject_kind === 'template') {
        const target = storedTemplateTargetOf(item)
        return target ? [target as Target] : []
      }
      if (item.subject_kind === 'text') return [textTargetOf(item) as Target]
      if (item.subject_kind === 'staff_scope' || item.subject_kind === 'role_power') return []
      return item.level === 'user' ? [] : [targetOf(item)]
    })
  )
  // The open items' versions and values now, as `rebaseMoved` reads them: every open item of a
  // request that carries a fingerprint, and the moved items of the others.
  const printedIds = new Set(
    requests
      .filter((request) => fingerprints && request.status === 'pending_owner')
      .map((request) => Number(request.id))
  )
  const nows = await itemsNow(
    client,
    items,
    (item, moved) => moved || printedIds.has(Number(item.change_request_id))
  )
  const views: RequestView[] = []
  for (const request of requests) {
    const layer = layers.find((row) => Number(row.id) === Number(request.layer_proposal_id))
    const own = items.filter((item) => item.change_request_id === request.id)
    const list: RequestView['items'] = []
    const printed = printedIds.has(Number(request.id))
    // The fingerprint hashes the same set as `rebaseMoved`: every open item `itemNow` reads
    // (one whose key no longer parses has no entry), shown or not.
    const seen: Seen[] = []
    if (printed) {
      for (const item of own) {
        const now = item.is_open ? nows.get(Number(item.id)) : undefined
        if (now) seen.push(seenOf(item, now))
      }
    }
    /** Whether the item moved, its value now when it did, and whether approving can apply it. */
    const stateOf = async (
      item: ItemRow
    ): Promise<{ moved: boolean; current: SettingValue | null; readable: boolean }> => {
      const now = item.is_open ? (nows.get(Number(item.id)) ?? null) : null
      if (!now?.moved) return { moved: false, current: null, readable: knownKey(item) }
      if (!now.readable) return { moved: true, current: null, readable: false }
      return {
        moved: true,
        current: now.value,
        readable: await rebasable(client, request, item, now),
      }
    }
    for (const item of own) {
      if (item.subject_kind === 'school_role_power') {
        list.push({
          key: item.subject_key,
          target: targetOf(item),
          subject: 'school_role_power',
          featureTarget: null,
          defaultScope: defaultScopeOfKey(item.subject_key),
          old: item.old_value,
          next: item.clears ? null : item.new_value,
          clears: item.clears,
          locked: false,
          ...(await stateOf(item)),
        })
        continue
      }
      if (item.subject_kind === 'template') {
        const target = storedTemplateTargetOf(item)
        if (!target) continue
        const { moved, current, readable } = await stateOf(item)
        list.push({
          key: item.subject_key,
          target,
          subject: 'template',
          featureTarget: null,
          templateName: templateNameKey(item.subject_key),
          // A letterhead side shows as its image URL and size, never the stored path.
          old: templateSideView(item.subject_key, item.old_value) as SettingValue,
          next: item.clears
            ? null
            : (templateSideView(item.subject_key, item.new_value) as SettingValue),
          clears: item.clears,
          locked: false,
          moved,
          current:
            current === null ? null : (templateSideView(item.subject_key, current) as SettingValue),
          readable,
        })
        continue
      }
      if (item.subject_kind === 'text') {
        list.push({
          key: item.subject_key,
          target: textTargetOf(item),
          subject: 'text',
          featureTarget: null,
          old: item.old_value,
          next: item.clears ? null : item.new_value,
          clears: item.clears,
          locked: false,
          ...(await stateOf(item)),
        })
        continue
      }
      if (item.subject_kind === 'staff_scope') {
        const view = nameScope({
          key: item.subject_key,
          scope: item.new_value,
          previous: item.old_value,
        })
        if (!view) continue
        list.push({
          key: item.subject_key,
          target: { level: 'global' },
          subject: 'staff_scope',
          featureTarget: null,
          staffScope: view,
          old: item.old_value,
          next: item.new_value,
          clears: false,
          locked: false,
          ...(await stateOf(item)),
        })
        continue
      }
      if (item.subject_kind === 'role_power') {
        const parsed = parseRolePowerKey(item.subject_key)
        if (!parsed) continue
        list.push({
          key: item.subject_key,
          target: { level: 'global' },
          subject: 'role_power',
          featureTarget: null,
          rolePower: parsed,
          old: item.old_value,
          next: item.new_value,
          clears: false,
          locked: false,
          ...(await stateOf(item)),
        })
        continue
      }
      if (item.subject_kind === 'feature') {
        const parsed = targetOfRow(item)
        if (!parsed) continue
        list.push({
          key: parsed.key,
          target: targetOf(item),
          subject: 'feature',
          feature: parsed.target,
          featureTarget: featureTargetView(
            parsed.target,
            refNames.get(featureRefKey(parsed.target)) ?? null
          ),
          old: item.old_value,
          next: item.clears ? null : item.new_value,
          clears: item.clears,
          locked: item.locked,
          ...(await stateOf(item)),
        })
        continue
      }
      list.push({
        key: item.subject_key,
        target: targetOf(item),
        subject: 'setting',
        featureTarget: null,
        old: item.old_value,
        next: item.clears ? null : item.new_value,
        clears: item.clears,
        locked: item.locked,
        ...(await stateOf(item)),
      })
    }
    views.push({
      id: Number(request.id),
      status: request.status,
      origin: request.origin,
      school:
        request.school_id && typeof request.school_name === 'string'
          ? { id: Number(request.school_id), name: request.school_name }
          : null,
      reason: request.reason,
      decisionNote: request.decision_note,
      proposedByStaffId: request.proposed_by_staff_id,
      proposedByName: names ? (request.proposer_name ?? null) : null,
      createdAt: new Date(request.created_at).toISOString(),
      appliedAt: request.applied_at ? new Date(request.applied_at).toISOString() : null,
      startsAt: request.starts_at ? new Date(request.starts_at).toISOString() : null,
      restoreOfVersionId: request.restore_of_version_id
        ? Number(request.restore_of_version_id)
        : null,
      schools: Number(request.summary?.schools ?? 0),
      layer: layer
        ? {
            publicId: layer.public_id,
            domain: layer.domain,
            action: layer.action,
            label: layer.payload?.label ?? null,
            regionName: layer.region_name,
            areaApproverName: names ? layer.approver_name : null,
            proposalStatus: layer.status,
          }
        : null,
      items: list,
      kind: requestKindOf(
        request.origin,
        list.map((item) => item.subject)
      ),
      urgent: Boolean(request.urgent),
      context: layer
        ? layer.region_name
          ? { level: 'region', name: layer.region_name }
          : { level: 'global', name: null }
        : contextOf(list, places),
      fingerprint: printed ? fingerprintOf(Number(request.id), seen) : '',
    })
  }
  return views
}

/** The places the items name, read once for a list: `region:<id>` and `school:<id>` → name. */
async function placeNamesOf(client: QueryClientContract, targets: Target[]) {
  const regionIds = new Set<number>()
  const schoolIds = new Set<number>()
  for (const target of targets) {
    if (target.level === 'school') schoolIds.add(target.schoolId)
    else if (target.level !== 'global') regionIds.add(target.regionId)
  }
  const names = new Map<string, string>()
  if (regionIds.size > 0) {
    const rows = (await client
      .from('regions')
      .whereIn('id', [...regionIds])
      .select('id', 'name')) as { id: number; name: string }[]
    for (const row of rows) names.set(`region:${row.id}`, row.name)
  }
  if (schoolIds.size > 0) {
    const rows = (await client
      .from('schools')
      .whereIn('id', [...schoolIds])
      .select('id', 'name')) as { id: number; name: string }[]
    for (const row of rows) names.set(`school:${row.id}`, row.name)
  }
  return names
}

/** One level and place for every item, else `mixed`; no items: Nasional. */
function contextOf(
  items: { target: Target }[],
  places: Map<string, string>
): RequestView['context'] {
  const keys = new Set(
    items.map(({ target }) =>
      target.level === 'global'
        ? 'global'
        : target.level === 'school'
          ? `school:${target.schoolId}`
          : `region:${target.regionId}`
    )
  )
  if (keys.size > 1) return { level: 'mixed', name: null }
  const [key] = [...keys]
  if (!key || key === 'global') return { level: 'global', name: null }
  return {
    level: key.startsWith('school:') ? 'school' : 'region',
    name: places.get(key) ?? null,
  }
}

/** `versionOf` without the row lock, for lists. */
async function currentVersion(client: QueryClientContract, key: string, columns: ScopeColumns) {
  const row = (await whereTarget(client.from('setting_values').where('key', key), columns)
    .select('version')
    .first()) as { version: number } | undefined
  if (row) return row.version
  const history = (await whereTarget(
    client.from('config_versions').where({ subject_kind: 'setting', subject_key: key }),
    columns
  )
    .max('version as version')
    .first()) as { version: number | null } | undefined
  return history?.version ?? 0
}

/** How many rows Selesai and Usulan saya keep (D-592). */
export const INBOX_LIST_LIMIT = 50

/** How many of the schools' scheduled changes Pemilik's Terjadwal shows (D-594). */
export const SCHOOL_SCHEDULED_LIMIT = 100

/**
 * Leaves out of Usulan saya a change that took effect directly (D-594):
 * stored with `summary.direct`, or, written before that flag, a request
 * Pemilik decided as it was made (Pemilik's own, `owner_confirm`).
 */
function whereWaitedForDecision(query: any) {
  return query
    .whereRaw("NOT coalesce((r.summary ->> 'direct')::boolean, false)")
    .where((inner: any) =>
      inner.whereNull('r.owner_decided_at').orWhereRaw('r.owner_decided_at <> r.created_at')
    )
}

/**
 * The request columns a school's row on Persetujuan needs (`viewsOf`):
 * never `proposed_by_user_id` or another school proposer's field, so
 * nothing about the school's user reaches the console (D-594).
 */
const SCHOOL_ROW_COLUMNS = [
  'r.id',
  'r.status',
  'r.origin',
  'r.school_id',
  'r.layer_proposal_id',
  'r.reason',
  'r.decision_note',
  'r.proposed_by_staff_id',
  'r.created_at',
  'r.applied_at',
  'r.starts_at',
  'r.restore_of_version_id',
  'r.summary',
  'r.urgent',
]

/**
 * The schools' scheduled changes for Pemilik's Terjadwal (D-573, D-594),
 * with the school's name; never a school proposer's id or name.
 */
function schoolScheduledQuery(client: QueryClientContract) {
  return client
    .from('setting_change_requests as r')
    .join('schools as sc', 'sc.id', 'r.school_id')
    .where('r.origin', 'school')
    .where('r.status', 'scheduled')
    .select(...SCHOOL_ROW_COLUMNS, 'sc.name as school_name')
}

/**
 * The console's Persetujuan (D-592): Pemilik sees every staff request
 * that waits (Darurat first, then oldest first), the scheduled ones and
 * the last 50 decided; other staff see their own waiting and scheduled
 * ones. Pemilik's Terjadwal also lists the schools' scheduled changes
 * (`origin: 'school'`, with `school`), by start time, at most 100
 * (D-594); no other staff member gets them. Everyone gets `mine`: their
 * own console requests that waited or wait for a decision, newest
 * first, at most 50 (D-594). Fingerprints only for Pemilik on Menunggu
 * (`mine` takes them from there), and not at all with
 * `fingerprints: false` (the palette search).
 */
export async function consoleRequests(
  staff: StaffUser,
  { fingerprints = true }: { fingerprints?: boolean } = {}
) {
  await loadStaffAccess(staff)
  const owner = isOwner(staff)
  const printed = owner && fingerprints
  return staffTransaction(async (client) => {
    const all = () =>
      client
        .from('setting_change_requests as r')
        .leftJoin('staff_users as s', 's.id', 'r.proposed_by_staff_id')
        .whereNull('r.school_id')
        .select('r.*', 's.name as proposer_name')
    const base = () => {
      const query = all()
      if (!owner) query.where('r.proposed_by_staff_id', staff.id)
      return query
    }
    const waiting = await base()
      .where('r.status', 'pending_owner')
      .orderBy('r.urgent', 'desc')
      .orderBy('r.created_at', 'asc')
      .orderBy('r.id', 'asc')
    const consoleScheduled = await base()
      .where('r.status', 'scheduled')
      .orderBy('r.starts_at', 'asc')
      .orderBy('r.id', 'asc')
    const schoolScheduled = owner
      ? await schoolScheduledQuery(client)
          .orderBy('r.starts_at', 'asc')
          .orderBy('r.id', 'asc')
          .limit(SCHOOL_SCHEDULED_LIMIT)
      : []
    const scheduled = [...consoleScheduled, ...schoolScheduled].sort(
      (a, b) =>
        new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime() ||
        Number(a.id) - Number(b.id)
    )
    const decided = owner
      ? await all()
          .whereNotIn('r.status', ['pending_owner', 'scheduled'])
          .orderBy('r.updated_at', 'desc')
          .orderBy('r.id', 'desc')
          .limit(INBOX_LIST_LIMIT)
      : []
    const mine = await whereWaitedForDecision(all().where('r.proposed_by_staff_id', staff.id))
      .orderBy('r.created_at', 'desc')
      .orderBy('r.id', 'desc')
      .limit(INBOX_LIST_LIMIT)
    const waitingViews = await viewsOf(client, waiting, true, printed)
    // Only a request waiting for Pemilik carries a fingerprint, and Pemilik's Menunggu lists them all.
    const printOf = new Map(waitingViews.map((view) => [view.id, view.fingerprint]))
    const mineViews = await viewsOf(client, mine, true)
    return {
      waiting: waitingViews,
      scheduled: await viewsOf(client, scheduled, true),
      decided: await viewsOf(client, decided, true),
      mine: mineViews.map((view) =>
        printOf.has(view.id) ? { ...view, fingerprint: printOf.get(view.id)! } : view
      ),
    }
  })
}

/**
 * One request for its detail page (D-592): Pemilik any console request
 * and a school's scheduled change (D-594), other staff only their own
 * console requests; null otherwise.
 */
export async function consoleRequest(staff: StaffUser, requestId: number) {
  await loadStaffAccess(staff)
  const owner = isOwner(staff)
  return staffTransaction(async (client) => {
    const query = client
      .from('setting_change_requests as r')
      .leftJoin('staff_users as s', 's.id', 'r.proposed_by_staff_id')
      .whereNull('r.school_id')
      .where('r.id', requestId)
      .select('r.*', 's.name as proposer_name')
    if (!owner) query.where('r.proposed_by_staff_id', staff.id)
    const row =
      (await query.first()) ??
      (owner ? await schoolScheduledQuery(client).where('r.id', requestId).first() : null)
    if (!row) return null
    const [view] = await viewsOf(client, [row], true, owner)
    return view ?? null
  })
}

/**
 * The count on the console's Persetujuan item (D-569, admin-panel.md
 * §2): for Pemilik every console request waiting for him, for other
 * staff their own waiting ones; the same rows as Menunggu on that page.
 */
export async function waitingConsoleRequestCount(staff: StaffUser): Promise<number> {
  await loadStaffAccess(staff)
  const owner = isOwner(staff)
  return staffTransaction(async (client) => {
    const query = client
      .from('setting_change_requests')
      .whereNull('school_id')
      .where('status', 'pending_owner')
    if (!owner) query.where('proposed_by_staff_id', staff.id)
    const [row] = await query.count('* as total')
    return Number(row?.total ?? 0)
  })
}

/** The school's Persetujuan: requests of its operators that wait for the principal, and the last decided. */
export async function schoolRequests(schoolId: number, userId: number) {
  return tenantTransaction(
    async (client) => {
      const base = () =>
        client
          .from('setting_change_requests as r')
          .leftJoin('users as u', 'u.id', 'r.proposed_by_user_id')
          .where('r.school_id', schoolId)
          .select('r.*', 'u.name as proposer_name')
      const waiting = await base()
        .where('r.status', 'pending_principal')
        .orderBy('r.created_at', 'asc')
      const scheduled = await base().where('r.status', 'scheduled').orderBy('r.starts_at', 'asc')
      const decided = await base()
        .whereNotIn('r.status', ['pending_principal', 'scheduled'])
        .orderBy('r.updated_at', 'desc')
        .limit(20)
      return {
        waiting: await viewsOf(client, waiting, true),
        scheduled: await viewsOf(client, scheduled, true),
        decided: await viewsOf(client, decided, true),
      }
    },
    { schoolId, userId }
  )
}

/**
 * The count on the school's Persetujuan tab and app menu item (D-593):
 * for the principal the requests of the school waiting for them, the
 * same rows as Menunggu on that page; 0 for every other role. One count
 * in the school's tenant transaction (RLS on `school_id`, D-429).
 */
export async function waitingSchoolRequestCount(member: {
  schoolId: number
  userId: number
  role: MembershipRole
}): Promise<number> {
  if (member.role !== 'principal') return 0
  return tenantTransaction(
    async (client) => {
      const [row] = await client
        .from('setting_change_requests')
        .where('school_id', member.schoolId)
        .where('status', 'pending_principal')
        .count('* as total')
      return Number(row?.total ?? 0)
    },
    { schoolId: member.schoolId, userId: member.userId }
  )
}

/* ----------------------------------------------------------------------
 * Pengaturan sekolah (part e, §7.1)
 * -------------------------------------------------------------------- */

export interface SchoolMember {
  schoolId: number
  userId: number
  role: MembershipRole
}

/**
 * An entry the school can hold and change itself: a school level, a
 * school role in `changeBy`, never Pemilik-only and never a secret.
 */
export function schoolChangeable(entry: SettingEntry) {
  return (
    entry.levels.includes('school') &&
    Boolean(entry.changeBy.school) &&
    !entry.ownerOnly &&
    !hasSecret(entry.type)
  )
}

/** Whether this member may propose a change to the entry (as `checkRight`). */
export function memberMayChange(member: SchoolMember, entry: SettingEntry) {
  if (!schoolChangeable(entry)) return false
  return (
    member.role === 'principal' ||
    (member.role === 'operator' && entry.changeBy.school === 'operator')
  )
}

export interface SchoolSettingView {
  key: string
  type: SettingEntry['type']
  /** The value in force at the school now. */
  current: SettingValue
  /** Where it comes from (the school's own value, Wilayah, Global, default, server). */
  source: Source
  /** The school holds its own value (else it follows the level above). */
  ownValue: boolean
  /** A Global or Wilayah lock holds: a school value has no effect. */
  lockedAbove: boolean
  /** The server's env sets the value: a change is stored but has no effect while it does. */
  envWins: boolean
  /** Who in the school may change it: the operator (and the principal), or the principal only. */
  changeBy: 'operator' | 'principal'
  /** This member's change waits for the principal (`schoolApproval = principal`). */
  needsPrincipal: boolean
  /** This member may propose a change now (right, no lock above). */
  canChange: boolean
  /** The school's open request on this setting, if any (one at a time, §7.4). */
  open: { requestId: number; status: string; startsAt: string | null; mine: boolean } | null
}

export type SchoolRequestView = RequestView & {
  proposedByUserId: number | null
  /** The proposer of a waiting or scheduled request, or the principal on a scheduled one. */
  canWithdraw: boolean
}

/**
 * The school's settings page: every school-changeable entry with its
 * value in force and source, read under RLS in the member's school
 * transaction, plus the school's open requests (waiting for the
 * principal or scheduled) with who may withdraw or cancel each.
 */
export async function schoolSettings(member: SchoolMember) {
  const entries = registry.all().filter(schoolChangeable)
  return tenantTransaction(
    async (client) => {
      const scopes = [
        columnsOf({ level: 'global' }),
        ...(await regionScopesOfSchool(client, member.schoolId)),
        columnsOf({ level: 'school', schoolId: member.schoolId }),
      ]
      const keys = entries.map((entry) => entry.key)
      const rows = keys.length
        ? ((await client
            .from('setting_values')
            .whereIn('key', keys)
            .whereNotNull('value')
            .where((query) => {
              for (const scope of scopes) query.orWhere((q: any) => whereTarget(q, scope))
            })
            .select('key', 'level', 'value', 'locked', 'region_id', 'school_id')) as {
            key: string
            level: RowLevel
            value: SettingValue
            locked: boolean
            region_id: number | null
            school_id: number | null
          }[])
        : []
      const openItems = keys.length
        ? ((await client
            .from('setting_change_items as i')
            .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
            .where({ 'i.is_open': true, 'i.level': 'school', 'i.school_id': member.schoolId })
            .whereIn('i.subject_key', keys)
            .select(
              'i.subject_key',
              'r.id',
              'r.status',
              'r.starts_at',
              'r.proposed_by_user_id'
            )) as {
            subject_key: string
            id: number
            status: string
            starts_at: Date | string | null
            proposed_by_user_id: number | null
          }[])
        : []

      const settingsList: SchoolSettingView[] = entries.map((entry) => {
        const own = rows.filter((row) => row.key === entry.key)
        const valueRows: ValueRow[] = own.map((row) => ({
          level: row.level,
          value: row.value,
          locked: row.locked,
          scopeId: row.region_id ?? row.school_id ?? null,
        }))
        const resolved = resolveSetting(entry, valueRows, () => readEnvOf(entry))
        const lockedAbove = resolveSetting(entry, valueRows).lockedAt !== null
        const open = openItems.find((item) => item.subject_key === entry.key)
        return {
          key: entry.key,
          type: entry.type,
          current: resolved.value,
          source: resolved.source,
          ownValue: own.some((row) => row.level === 'school'),
          lockedAbove,
          envWins: resolved.source.kind === 'env',
          changeBy: entry.changeBy.school as 'operator' | 'principal',
          needsPrincipal: member.role === 'operator' && entry.schoolApproval === 'principal',
          canChange: memberMayChange(member, entry) && !lockedAbove,
          open: open
            ? {
                requestId: Number(open.id),
                status: open.status,
                startsAt: open.starts_at ? new Date(open.starts_at).toISOString() : null,
                mine: Number(open.proposed_by_user_id) === member.userId,
              }
            : null,
        }
      })

      const requests = await client
        .from('setting_change_requests as r')
        .leftJoin('users as u', 'u.id', 'r.proposed_by_user_id')
        .where('r.school_id', member.schoolId)
        .whereIn('r.status', ['pending_principal', 'scheduled'])
        .orderByRaw('r.starts_at ASC NULLS FIRST')
        .orderBy('r.created_at', 'asc')
        .select('r.*', 'u.name as proposer_name')
      const views = await viewsOf(client, requests, true)
      const open: SchoolRequestView[] = views.map((view, index) => {
        const proposedByUserId = requests[index].proposed_by_user_id
          ? Number(requests[index].proposed_by_user_id)
          : null
        const mine = proposedByUserId === member.userId
        return {
          ...view,
          proposedByUserId,
          canWithdraw: mine || (view.status === 'scheduled' && member.role === 'principal'),
        }
      })
      return { settings: settingsList, open }
    },
    { schoolId: member.schoolId, userId: member.userId }
  )
}

/** How many requests wait for this staff member's decision (the nav badge). */
export async function waitingForOwner(staff: StaffUser) {
  await loadStaffAccess(staff)
  if (!isOwner(staff)) return 0
  return staffTransaction(async (client) => {
    const row = (await client
      .from('setting_change_requests')
      .where('status', 'pending_owner')
      .count('* as total')
      .first()) as { total: string | number } | undefined
    return Number(row?.total ?? 0)
  })
}
