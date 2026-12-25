import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import {
  applySchoolScope,
  hasRole,
  loadStaffAccess,
  regionScopeOf,
  schoolScopeOf,
  staffCan,
  type SchoolScope,
} from '#staff/access'
import { staffTransaction, tenantTransaction } from '#tenancy/tenant_transaction'
import {
  ChangeRefusedException,
  clientFor,
  structuralRefusal,
  targetOf,
  type AnyChangeInput,
  type Proposer,
  type Target,
} from './changes.js'
import { featureRegistry } from './features/registry.js'
import {
  featureStructuralRefusal,
  targetOfRow,
  type FeatureTarget,
  type FeatureValue,
} from './features/targets.js'
import { registry } from './registry.js'
import { templateStructuralRefusal, templateTargetOf } from './templates/flow.js'
import { templateNameKey } from './templates/registry.js'
import { SCHOOL_TEMPLATE_KEYS, documentRegistry, templateSideView } from './templates/documents.js'
import { parseRolePowerKey, rolePowerInput, rolePowerStructuralRefusal } from './role_powers.js'
import {
  defaultScopeOfKey,
  parseSchoolRolePowerKey,
  schoolRolePowerInput,
  schoolRolePowerStructuralRefusal,
} from './school_role_powers.js'
import type { Scope } from '../school_roles/powers.js'
import {
  normalScope,
  parseStaffScopeKey,
  rolesHeldBy,
  staffScopeInput,
  staffScopeNamer,
  storedScopeRefusal,
  type StaffScopeView,
} from './staff_scopes.js'
import type { StaffAbility } from '#staff/abilities'
import type { StaffRole } from '#staff/roles'
import { textStructuralRefusal, type TextTarget } from './texts.js'
import { hasSecret, type RowLevel, type SettingValue } from './types.js'

/**
 * Riwayat versi, restore and the school's settings log (RS-73 part d,
 * D-560, D-562, D-573; docs/drafts/configuration-model.md §9, §11.2).
 *
 * - The console's history lists `config_versions` (staff transaction).
 * - A restore is an usulan perubahan: `restoreInputs` turns one version,
 *   or every version one change request wrote, back into change inputs
 *   that go through the same summary, route and approval (`propose` with
 *   `restoreOf`). It writes a new version and never touches history. A
 *   secret is never restored (only its marker is versioned): the current
 *   secret stays. An entry that no longer exists, a level the entry no
 *   longer allows or a value its type no longer takes is refused
 *   (`restore_unavailable`).
 * - The school's log reads under RLS: its own school's versions and the
 *   Global and Wilayah versions on its chain for entries a school can
 *   hold (never secret or Pemilik-only ones), plus the operator changes
 *   the principal rejected and the scheduled changes cancelled before
 *   their start (part e). Staff show as "Tim SIGRAK" with their role,
 *   never by name (D-568).
 */

interface VersionRow {
  id: number
  subject_kind: string
  subject_key: string
  level: RowLevel
  region_id: number | null
  school_id: number | null
  user_id: number | null
  staff_user_id: number | null
  version: number
  value: SettingValue | null
  old_value: SettingValue | null
  cleared: boolean
  locked: boolean
  actor_staff_id: number | null
  actor_staff_role: string | null
  actor_user_id: number | null
  change_request_id: number | null
  created_at: Date | string
}

export interface VersionView {
  id: number
  /** The setting key, or the feature key of a switch version. */
  key: string
  target: Target
  /** A switch version's target (RS-74). */
  feature?: FeatureTarget
  /** A role power version's cell (RS-74 part c); `key` is `<role>:<ability>`. */
  rolePower?: { role: StaffRole; ability: StaffAbility }
  /** A staff scope version's person, role and named scopes (RS-74 part d); `key` is `<staffId>:<role>`. */
  staffScope?: StaffScopeView
  /** A template version's name as a lang key (D-585). */
  templateName?: string
  /** A school role power version's code default (D-690); `key` is `<role>:<power>`. */
  defaultScope?: Scope | null
  /** The school's or region's name; null for Global. */
  scopeName: string | null
  version: number
  value: SettingValue | null
  oldValue: SettingValue | null
  cleared: boolean
  locked: boolean
  secret: boolean
  actorName: string | null
  approverName: string | null
  changeRequestId: number | null
  createdAt: string
  /** The entry still exists, holds no secret, and the value still fits it. */
  restorable: boolean
}

/** A text version's target: Global, or the school it belongs to. */
function textTargetOfRow(row: Pick<VersionRow, 'level' | 'school_id'>): TextTarget | null {
  if (row.level === 'global') return { level: 'global' }
  if (row.level === 'school' && row.school_id !== null) {
    return { level: 'school', schoolId: Number(row.school_id) }
  }
  return null
}

function iso(value: Date | string) {
  return new Date(value).toISOString()
}

/** A LIKE pattern's literal part: `\`, `%` and `_` escaped (escape character `\`). */
export function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`)
}

/** Whether a version can be brought back as it is (rights are checked by the usulan). */
export function restorable(
  row: Pick<
    VersionRow,
    | 'subject_kind'
    | 'subject_key'
    | 'level'
    | 'region_id'
    | 'school_id'
    | 'value'
    | 'cleared'
    | 'locked'
  >
) {
  if (row.subject_kind === 'school_role_power') {
    // The catalogue is checked again when the restore is proposed and applied (D-690).
    return (
      row.level === 'school' &&
      schoolRolePowerStructuralRefusal({
        key: row.subject_key,
        target: { level: 'school', schoolId: Number(row.school_id) },
        scope: row.value,
        clear: row.cleared,
      }) === null
    )
  }
  if (row.subject_kind === 'template') {
    // The template rules run again when the restore is proposed and applied (D-585).
    const target = templateTargetOf(row)
    return (
      target !== null &&
      templateStructuralRefusal({
        key: row.subject_key,
        target,
        body: row.value ?? undefined,
        clear: row.cleared,
      }) === null
    )
  }
  if (row.subject_kind === 'text') {
    // The copy rules run again when the restore is proposed and applied (D-581).
    const target = textTargetOfRow(row)
    return (
      target !== null &&
      textStructuralRefusal({
        key: row.subject_key,
        target,
        value: row.value ?? undefined,
        clear: row.cleared,
      }) === null
    )
  }
  // Whether the assignment still exists is checked when it is restored (D-580).
  if (row.subject_kind === 'staff_scope') {
    return !row.cleared && storedScopeRefusal(row.subject_key, row.value) === null
  }
  if (row.subject_kind === 'role_power') {
    const parsed = parseRolePowerKey(row.subject_key)
    return (
      parsed !== null &&
      !row.cleared &&
      rolePowerStructuralRefusal({ key: row.subject_key, ...parsed, granted: row.value }) === null
    )
  }
  if (row.subject_kind === 'feature') {
    const parsed = targetOfRow(row)
    if (!parsed || !featureRegistry.has(parsed.key)) return false
    return (
      featureStructuralRefusal(featureRegistry.get(parsed.key), parsed.target, {
        value: row.value ?? undefined,
        clear: row.cleared,
        locked: row.locked,
      }) === null
    )
  }
  if (!registry.has(row.subject_key)) return false
  const entry = registry.get(row.subject_key)
  if (hasSecret(entry.type)) return false
  return (
    structuralRefusal(entry, row.level, {
      value: row.value ?? undefined,
      clear: row.cleared,
      locked: row.locked,
    }) === null
  )
}

const PAGE_SIZE = 50

export const HISTORY_SUBJECTS = [
  'setting',
  'feature',
  'role_power',
  'staff_scope',
  'text',
  'template',
  'school_role_power',
] as const
export type HistorySubject = (typeof HISTORY_SUBJECTS)[number]

/**
 * The console's Riwayat versi, newest first, optionally for one key.
 * Every staff member who sees the settings sees it; a school's or a
 * region's values only within their area (Pemilik sees all). Values of
 * secret entries are markers only.
 *
 * `subject: 'feature'` lists the switch versions instead (RS-74), for
 * staff with `features.view`; `key` is then the feature key and covers
 * every target of it. `subject: 'role_power'` lists the Peran matrix's
 * versions (D-578), for staff with `access.view`; `key` is then one
 * cell, `<role>:<ability>`. `subject: 'staff_scope'` lists the staff
 * scopes' versions (D-580), for staff with `staff.view` since they name
 * people; `key` is then one assignment, `<staffId>:<role>`, and each
 * version carries the person's, regions' and schools' names (one batch
 * per page). `subject: 'text'` lists the text overrides' versions (D-581),
 * for staff with `texts.manage`; `key` is then one lang key. `subject:
 * 'template'` lists the message templates' versions (D-585), for staff
 * with `settings.view` or `message_templates.manage`; `key` is then one
 * template key and each version carries `templateName`; a school's
 * letterhead and signers are never listed (the school's own log shows
 * them, D-586). `subject: 'school_role_power'` lists the cells schools
 * changed on Peran sekolah (D-690), for staff with `settings.view` and only
 * the schools it reaches, like the school's other configuration (every
 * staff role holds `access.view`); `key` is then one cell,
 * `<role>:<power>`, and each version carries `defaultScope`. Settings
 * filtered to a `site.*` key open with `features.view` as well as
 * `settings.view` (D-578).
 */
export async function consoleHistory(
  staff: StaffUser,
  filter: {
    key?: string | null
    page?: number
    subject?: HistorySubject
  } = {}
) {
  await loadStaffAccess(staff)
  const subject = filter.subject ?? 'setting'
  const powers = historyPowersOf(staff, subject, filter.key ?? null)
  if (!hasRole(staff, 'owner') && powers.length === 0) {
    return { versions: [] as VersionView[], page: 1, hasMore: false }
  }
  const page = Math.max(1, Math.floor(filter.page ?? 1))
  return staffTransaction(async (client) => {
    const query = client
      .from('config_versions as v')
      .leftJoin('staff_users as a', 'a.id', 'v.actor_staff_id')
      .leftJoin('staff_users as p', 'p.id', 'v.approved_by_staff_id')
      .leftJoin('users as u', 'u.id', 'v.actor_user_id')
      .leftJoin('users as pu', 'pu.id', 'v.approved_by_user_id')
      .leftJoin('schools as sc', 'sc.id', 'v.school_id')
      .leftJoin('regions as rg', 'rg.id', 'v.region_id')
      .where('v.subject_kind', subject)
      .whereNot('v.level', 'user')
    // A school's letterhead and signers stay in the school's own log, never on the console (D-586).
    if (subject === 'template') query.whereNotIn('v.subject_key', [...SCHOOL_TEMPLATE_KEYS])
    // A school's own values only within the staff member's school area; a
    // region's only for a region in it or below it (Global for everyone).
    if (!hasRole(staff, 'owner') && powers.length > 0) {
      const scope = widestSchoolScope(powers.map((power) => schoolScopeOf(staff, power)))
      const regions = widestRegions(powers.map((power) => regionScopeOf(staff, power)))
      query.where((outer) => {
        outer
          .where('v.level', 'global')
          .orWhere((inner) => applySchoolScope(inner.where('v.level', 'school'), scope, 'sc'))
          .orWhere((inner) => {
            inner.whereIn('v.level', ['province', 'regency', 'district'])
            if (regions === null) return
            inner.whereRaw(
              `v.region_id IN (SELECT r.id FROM regions r LEFT JOIN regions up ON up.id = r.parent_id
                 WHERE r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
                   OR up.parent_id = ANY(?::bigint[]))`,
              [regions, regions, regions]
            )
          })
      })
    }
    if (filter.key && subject === 'feature') {
      // Only a registered feature key filters; its `_` and `%` are escaped for LIKE.
      const key = featureRegistry.has(filter.key) ? filter.key : null
      if (key === null) query.whereRaw('false')
      else {
        query.where((inner) => {
          inner
            .where('v.subject_key', key)
            .orWhereRaw(`v.subject_key LIKE ? ESCAPE '\\'`, [`${escapeLike(key)}:%`])
        })
      }
    } else if (filter.key) query.where('v.subject_key', filter.key)
    const rows = (await query
      .orderBy('v.created_at', 'desc')
      .orderBy('v.id', 'desc')
      .offset((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE + 1)
      .select(
        'v.*',
        'a.name as actor_staff_name',
        'p.name as approver_staff_name',
        'u.name as actor_user_name',
        'pu.name as approver_user_name',
        'sc.name as school_name',
        'rg.name as region_name'
      )) as (VersionRow & {
      actor_staff_name: string | null
      approver_staff_name: string | null
      actor_user_name: string | null
      approver_user_name: string | null
      school_name: string | null
      region_name: string | null
    })[]
    const shown = rows.slice(0, PAGE_SIZE)
    const nameScope =
      subject === 'staff_scope'
        ? await staffScopeNamer(
            client,
            shown.map((row) => ({
              key: row.subject_key,
              scope: row.value,
              previous: row.old_value,
            }))
          )
        : null
    const versions: VersionView[] = shown.map((row) => ({
      id: Number(row.id),
      ...(subject === 'feature'
        ? (() => {
            const parsed = targetOfRow(row)
            return parsed ? { key: parsed.key, feature: parsed.target } : { key: row.subject_key }
          })()
        : subject === 'role_power'
          ? (() => {
              const parsed = parseRolePowerKey(row.subject_key)
              return parsed ? { key: row.subject_key, rolePower: parsed } : { key: row.subject_key }
            })()
          : nameScope
            ? (() => {
                const view = nameScope({
                  key: row.subject_key,
                  scope: row.value,
                  previous: row.old_value,
                })
                return view ? { key: row.subject_key, staffScope: view } : { key: row.subject_key }
              })()
            : subject === 'template'
              ? { key: row.subject_key, templateName: templateNameKey(row.subject_key) }
              : subject === 'school_role_power'
                ? { key: row.subject_key, defaultScope: defaultScopeOfKey(row.subject_key) }
                : { key: row.subject_key }),
      target: targetOf(row),
      scopeName: row.school_name ?? row.region_name ?? null,
      version: row.version,
      ...(subject === 'template'
        ? {
            value: templateSideView(row.subject_key, row.value) as SettingValue | null,
            oldValue: templateSideView(row.subject_key, row.old_value) as SettingValue | null,
          }
        : { value: row.value, oldValue: row.old_value }),
      cleared: row.cleared,
      locked: row.locked,
      secret: registry.has(row.subject_key) && hasSecret(registry.get(row.subject_key).type),
      actorName: row.actor_staff_name ?? row.actor_user_name ?? null,
      approverName: row.approver_staff_name ?? row.approver_user_name ?? null,
      changeRequestId: row.change_request_id ? Number(row.change_request_id) : null,
      createdAt: iso(row.created_at),
      restorable: restorable(row),
    }))
    return { versions, page, hasMore: rows.length > PAGE_SIZE }
  })
}

/**
 * The powers a staff member reads Riwayat versi with, empty when none:
 * `features.view` for switches, `access.view` for the staff role powers,
 * `settings.view` for settings and the schools' own role powers (D-690),
 * and for a `site.*` key the first held of `settings.view` and
 * `features.view` (D-578). Texts are read with every
 * held one of `texts.manage` and `settings.view`, over the wider of
 * their scopes (RS-75 part c).
 */
function historyPowersOf(
  staff: StaffUser,
  subject: HistorySubject,
  key: string | null
): StaffAbility[] {
  if (subject === 'text') {
    return (['texts.manage', 'settings.view'] as StaffAbility[]).filter((power) =>
      staffCan(staff, power)
    )
  }
  if (subject === 'template') {
    // A document template's history with `document_templates.manage` (D-586), a message
    // template's with `message_templates.manage`; without a key either.
    const managing: StaffAbility[] =
      key === null
        ? ['message_templates.manage', 'document_templates.manage']
        : documentRegistry.has(key)
          ? ['document_templates.manage']
          : ['message_templates.manage']
    return ([...managing, 'settings.view'] as StaffAbility[]).filter((power) =>
      staffCan(staff, power)
    )
  }
  const powers: StaffAbility[] =
    subject === 'feature'
      ? ['features.view']
      : subject === 'staff_scope'
        ? ['staff.view']
        : subject === 'role_power'
          ? ['access.view']
          : key?.startsWith('site.')
            ? ['settings.view', 'features.view']
            : ['settings.view']
  const held = powers.find((power) => staffCan(staff, power))
  return held ? [held] : []
}

/** The union of school scopes: every school if any holds every school, else all their areas. */
function widestSchoolScope(scopes: SchoolScope[]): SchoolScope {
  if (scopes.some((scope) => scope.all)) return { all: true }
  return {
    all: false,
    areas: scopes.flatMap((scope) => (scope.all ? [] : scope.areas)),
  }
}

/** The union of region scopes: null (no limit) if any has none, else every region of them. */
function widestRegions(regions: (number[] | null)[]): number[] | null {
  if (regions.some((ids) => ids === null)) return null
  return [...new Set(regions.flatMap((ids) => ids ?? []))]
}

/**
 * What a version changes: a setting key, a switch key (`subject:
 * 'feature'`), a role power cell (`subject: 'role_power'`, key
 * `<role>:<ability>`) or a school's one (`subject: 'school_role_power'`).
 */
export interface RestoreSubject {
  subject?: Exclude<HistorySubject, 'setting'>
  key: string
  /** The school a version belongs to, for a check of the staff member's area (`restoreInputs`). */
  schoolId?: number | null
}

/** What a version row changes, as the restore's power check reads it (the switch key without its target). */
export function restoreSubjectOf(
  row: Pick<VersionRow, 'subject_kind' | 'subject_key'>
): RestoreSubject {
  switch (row.subject_kind) {
    case 'feature':
      return { subject: 'feature', key: row.subject_key.split(':')[0] }
    case 'role_power':
    case 'staff_scope':
    case 'text':
    case 'template':
    case 'school_role_power':
      return { subject: row.subject_kind, key: row.subject_key }
    default:
      return { key: row.subject_key }
  }
}

/**
 * The change inputs that bring back one version (`versionId`) or every
 * version one change request wrote (`requestId`, "pulihkan seluruh
 * perubahan"). Secret entries are left out (the current secret stays);
 * nothing left, or an entry that can no longer take the value, refuses
 * with `restore_unavailable`. A school proposer reads only its own
 * school's rows (RLS); `checkItem` refuses any other target when the
 * usulan is made. Returns the inputs and the version the restore
 * records (`restoreOf`).
 *
 * `checkSubjects` runs on the versions' subjects (the switch key without
 * its target) before anything else is checked, also with none found; it
 * throws to refuse, so a caller without the power learns nothing from
 * `restore_unavailable` (RS-74 review).
 */
export async function restoreInputs(
  proposer: Proposer,
  ref: { versionId: number } | { requestId: number },
  checkSubjects?: (subjects: RestoreSubject[]) => void | Promise<void>
): Promise<{ inputs: AnyChangeInput[]; restoreOf: number }> {
  if (proposer.kind === 'staff') await loadStaffAccess(proposer.staff)
  const { rows, held } = await clientFor(proposer, async (client) => {
    const query = client
      .from('config_versions')
      // Switches, role powers and staff scopes are staff-only (RS-74); a school restores its
      // own settings, terms (D-581), letterhead and signers (D-586) and role powers (D-690).
      .whereIn(
        'subject_kind',
        proposer.kind === 'staff'
          ? [...HISTORY_SUBJECTS]
          : ['setting', 'text', 'template', 'school_role_power']
      )
      .whereNot('level', 'user')
      .orderBy('id', 'asc')
      .select('*')
    if ('versionId' in ref) query.where('id', ref.versionId)
    else query.where('change_request_id', ref.requestId)
    if (proposer.kind === 'school') query.where({ level: 'school', school_id: proposer.schoolId })
    const found = (await query) as VersionRow[]
    // The roles the scope versions' staff hold now: a scope restores only while its role is held.
    const staffIds = found.flatMap((row) => {
      const parsed = row.subject_kind === 'staff_scope' ? parseStaffScopeKey(row.subject_key) : null
      return parsed ? [parsed.staffId] : []
    })
    return { rows: found, held: await rolesHeldBy(client, staffIds) }
  })
  await checkSubjects?.(
    rows.map((row) => ({
      ...restoreSubjectOf(row),
      schoolId: row.school_id === null ? null : Number(row.school_id),
    }))
  )
  if (rows.length === 0) throw new ChangeRefusedException('restore_unavailable')
  const inputs: AnyChangeInput[] = []
  for (const row of rows) {
    if (row.subject_kind === 'school_role_power') {
      const cell = parseSchoolRolePowerKey(row.subject_key)
      // A scope the power no longer allows is refused, never narrowed or widened (D-690).
      if (!cell || !restorable(row)) {
        throw new ChangeRefusedException('restore_unavailable', row.subject_key)
      }
      const scope = row.cleared ? null : (row.value as string)
      inputs.push(schoolRolePowerInput(Number(row.school_id), cell.role, cell.power, scope))
      continue
    }
    if (row.subject_kind === 'template') {
      const target = templateTargetOf(row)
      if (!target || !restorable(row)) {
        throw new ChangeRefusedException('restore_unavailable', row.subject_key)
      }
      inputs.push(
        row.cleared
          ? { subject: 'template', key: row.subject_key, target, clear: true }
          : { subject: 'template', key: row.subject_key, target, body: row.value }
      )
      continue
    }
    if (row.subject_kind === 'text') {
      const target = textTargetOfRow(row)
      if (!target || !restorable(row)) {
        throw new ChangeRefusedException('restore_unavailable', row.subject_key)
      }
      inputs.push(
        row.cleared
          ? { subject: 'text', key: row.subject_key, target, clear: true }
          : { subject: 'text', key: row.subject_key, target, value: row.value as string }
      )
      continue
    }
    if (row.subject_kind === 'staff_scope') {
      const parsed = parseStaffScopeKey(row.subject_key)
      if (!parsed || !restorable(row) || !held.get(parsed.staffId)?.includes(parsed.role)) {
        throw new ChangeRefusedException('restore_unavailable', row.subject_key)
      }
      inputs.push(staffScopeInput(parsed.staffId, parsed.role, normalScope(row.value as never)))
      continue
    }
    if (row.subject_kind === 'role_power') {
      const parsed = parseRolePowerKey(row.subject_key)
      if (!parsed || !restorable(row)) {
        throw new ChangeRefusedException('restore_unavailable', row.subject_key)
      }
      inputs.push(rolePowerInput(parsed.role, parsed.ability, row.value === true))
      continue
    }
    if (row.subject_kind === 'feature') {
      const parsed = targetOfRow(row)
      if (!parsed || !restorable(row)) {
        throw new ChangeRefusedException('restore_unavailable', parsed?.key ?? row.subject_key)
      }
      const value = row.value as FeatureValue
      inputs.push(
        row.cleared
          ? { subject: 'feature', key: parsed.key, target: parsed.target, clear: true }
          : {
              subject: 'feature',
              key: parsed.key,
              target: parsed.target,
              ...(parsed.target.kind === 'rollout'
                ? { percent: value as number }
                : { state: value as boolean }),
              locked: row.locked,
            }
      )
      continue
    }
    const known = registry.has(row.subject_key)
    if (known && hasSecret(registry.get(row.subject_key).type)) continue
    if (!restorable(row)) throw new ChangeRefusedException('restore_unavailable', row.subject_key)
    const target = targetOf(row)
    inputs.push(
      row.cleared
        ? { key: row.subject_key, target, clear: true }
        : {
            key: row.subject_key,
            target,
            value: row.value as SettingValue,
            locked: row.locked,
          }
    )
  }
  if (inputs.length === 0) throw new ChangeRefusedException('restore_unavailable')
  return { inputs, restoreOf: Number(rows[0].id) }
}

/* ----------------------------------------------------------------------
 * The school's settings log (§11.2)
 * -------------------------------------------------------------------- */

export interface SchoolLogEntry {
  /**
   * `applied`: a version; `rejected`: an operator change the principal
   * turned down; `cancelled`: a scheduled school change cancelled before
   * its start ("Batalkan jadwal", D-573).
   */
  kind: 'applied' | 'rejected' | 'cancelled'
  /**
   * A setting, one of the school's own terms (a text override, D-581,
   * D-583), its letterhead or signers (a template, D-586), or a cell of
   * its Peran sekolah (D-690).
   */
  subject: 'setting' | 'text' | 'template' | 'school_role_power'
  key: string
  /** A template entry's name as a lang key. */
  templateName?: string
  /** A Peran sekolah entry's code default: what its cell reads as while a side is null. */
  defaultScope?: Scope | null
  /** Where the change was made: the school itself, its region or Global. */
  scope: 'school' | 'region' | 'global'
  /** A school user by name, or Tim SIGRAK with the staff role. */
  actor: { kind: 'school'; name: string | null } | { kind: 'staff'; role: string | null }
  old: SettingValue | null
  next: SettingValue | null
  cleared: boolean
  at: string
  /** The principal's note on a rejection. */
  note: string | null
  /** A cancelled schedule: the start time it had. */
  startsAt?: string | null
}

/** Keys a school's log may show: entries a school can hold, never secret or Pemilik-only. */
function schoolKeys() {
  return registry
    .all()
    .filter(
      (entry) => entry.levels.includes('school') && !entry.ownerOnly && !hasSecret(entry.type)
    )
    .map((entry) => entry.key)
}

async function chainOf(client: QueryClientContract, schoolId: number) {
  const school = (await client
    .from('schools as s')
    .leftJoin('regions as r', 'r.id', 's.region_id')
    .where('s.id', schoolId)
    .select('s.region_id', 's.district_id', 'r.parent_id as province_id')
    .first()) as
    { region_id: number | null; district_id: number | null; province_id: number | null } | undefined
  return [
    school?.province_id ? { level: 'province', id: Number(school.province_id) } : null,
    school?.region_id ? { level: 'regency', id: Number(school.region_id) } : null,
    school?.district_id ? { level: 'district', id: Number(school.district_id) } : null,
  ].filter((scope): scope is { level: string; id: number } => scope !== null)
}

/**
 * The school's settings log for its operator and principal, newest
 * first, in the school's own tenant transaction (RLS on `school_id`,
 * D-429).
 */
export async function schoolLog(schoolId: number, userId: number, limit = 100) {
  const keys = schoolKeys()
  // A setting a school may hold, a text item (the school's own terms, D-581), its letterhead
  // or signers, or a cell of its Peran sekolah (D-690).
  const loggedItem = (query: any) =>
    query.where((outer: any) => {
      outer.whereIn('i.subject_kind', ['text', 'school_role_power'])
      outer.orWhere((inner: any) =>
        inner.where('i.subject_kind', 'template').whereIn('i.subject_key', SCHOOL_TEMPLATE_KEYS)
      )
      if (keys.length > 0) {
        outer.orWhere((inner: any) =>
          inner.where('i.subject_kind', 'setting').whereIn('i.subject_key', keys)
        )
      }
    })
  return tenantTransaction(
    async (client) => {
      const chain = await chainOf(client, schoolId)
      const versions = (await client
        .from('config_versions as v')
        .leftJoin('users as u', 'u.id', 'v.actor_user_id')
        .where((subject) => {
          // The school's own term versions; Global and Wilayah text history stays staff-only (RLS).
          subject.where((q) =>
            q
              .whereIn('v.subject_kind', ['text', 'template', 'school_role_power'])
              .where('v.level', 'school')
              .where('v.school_id', schoolId)
          )
          if (keys.length === 0) return
          subject.orWhere((settingQuery) =>
            settingQuery
              .where('v.subject_kind', 'setting')
              .whereIn('v.subject_key', keys)
              .where((query) => {
                query
                  .where((q) => q.where('v.level', 'school').where('v.school_id', schoolId))
                  .orWhere('v.level', 'global')
                for (const scope of chain) {
                  query.orWhere((q) =>
                    q.where('v.level', scope.level).where('v.region_id', scope.id)
                  )
                }
              })
          )
        })
        .orderBy('v.created_at', 'desc')
        .orderBy('v.id', 'desc')
        .limit(limit)
        .select('v.*', 'u.name as actor_user_name')) as (VersionRow & {
        actor_user_name: string | null
      })[]

      const rejected = (await client
        .from('setting_change_requests as r')
        .join('setting_change_items as i', 'i.change_request_id', 'r.id')
        .leftJoin('users as u', 'u.id', 'r.principal_decided_by')
        .where('r.school_id', schoolId)
        .where('r.status', 'rejected')
        .whereNotNull('r.principal_decided_by')
        .where(loggedItem)
        .orderBy('r.principal_decided_at', 'desc')
        .limit(limit)
        .select(
          'i.subject_kind',
          'i.subject_key',
          'i.old_value',
          'i.new_value',
          'i.clears',
          'r.principal_decided_at',
          'r.decision_note',
          'u.name as principal_name'
        )) as {
        subject_key: string
        old_value: SettingValue | null
        new_value: SettingValue | null
        clears: boolean
        principal_decided_at: Date | string
        decision_note: string | null
        principal_name: string | null
        subject_kind: string
      }[]

      // Scheduled school changes cancelled before their start (withdraw keeps who and when).
      const cancelled = (await client
        .from('setting_change_requests as r')
        .join('setting_change_items as i', 'i.change_request_id', 'r.id')
        .joinRaw(`LEFT JOIN users u ON u.id = (r.summary #>> '{withdrawn,by,user_id}')::bigint`)
        .where('r.school_id', schoolId)
        .where('r.status', 'withdrawn')
        .whereRaw(`r.summary #>> '{withdrawn,was}' = 'scheduled'`)
        .where(loggedItem)
        .orderBy('r.updated_at', 'desc')
        .limit(limit)
        .select(
          'i.subject_kind',
          'i.subject_key',
          'i.old_value',
          'i.new_value',
          'i.clears',
          'r.starts_at',
          'r.updated_at',
          'r.summary',
          'u.name as user_name'
        )) as {
        subject_key: string
        old_value: SettingValue | null
        new_value: SettingValue | null
        clears: boolean
        starts_at: Date | string | null
        updated_at: Date | string
        summary: {
          withdrawn?: { at?: string; by?: { kind?: string; role?: string | null } }
        } | null
        user_name: string | null
        subject_kind: string
      }[]

      const subjectOf = (kind: string): SchoolLogEntry['subject'] =>
        kind === 'text' || kind === 'template' || kind === 'school_role_power' ? kind : 'setting'
      // A template entry carries its name; a letterhead side its image URL and size (D-586).
      const sides = (
        kind: string,
        key: string,
        old: SettingValue | null,
        next: SettingValue | null
      ) =>
        kind === 'template'
          ? {
              templateName: templateNameKey(key),
              old: templateSideView(key, old) as SettingValue | null,
              next: templateSideView(key, next) as SettingValue | null,
            }
          : kind === 'school_role_power'
            ? { defaultScope: defaultScopeOfKey(key), old, next }
            : { old, next }
      const entries: SchoolLogEntry[] = [
        ...versions.map((row): SchoolLogEntry => ({
          kind: 'applied',
          subject: subjectOf(row.subject_kind),
          key: row.subject_key,
          scope: row.level === 'school' ? 'school' : row.level === 'global' ? 'global' : 'region',
          actor: row.actor_staff_id
            ? { kind: 'staff', role: row.actor_staff_role }
            : { kind: 'school', name: row.actor_user_name ?? null },
          ...sides(
            row.subject_kind,
            row.subject_key,
            row.old_value,
            row.cleared ? null : row.value
          ),
          cleared: row.cleared,
          at: iso(row.created_at),
          note: null,
        })),
        ...rejected.map((row): SchoolLogEntry => ({
          kind: 'rejected',
          subject: subjectOf(row.subject_kind),
          key: row.subject_key,
          scope: 'school',
          actor: { kind: 'school', name: row.principal_name },
          ...sides(
            row.subject_kind,
            row.subject_key,
            row.old_value,
            row.clears ? null : row.new_value
          ),
          cleared: row.clears,
          at: iso(row.principal_decided_at),
          note: row.decision_note,
        })),
        ...cancelled.map((row): SchoolLogEntry => {
          const by = row.summary?.withdrawn?.by
          return {
            kind: 'cancelled',
            subject: subjectOf(row.subject_kind),
            key: row.subject_key,
            scope: 'school',
            actor:
              by?.kind === 'staff'
                ? { kind: 'staff', role: by.role ?? null }
                : { kind: 'school', name: row.user_name },
            ...sides(
              row.subject_kind,
              row.subject_key,
              row.old_value,
              row.clears ? null : row.new_value
            ),
            cleared: row.clears,
            at: iso(row.summary?.withdrawn?.at ?? row.updated_at),
            note: null,
            startsAt: row.starts_at ? iso(row.starts_at) : null,
          }
        }),
      ]
      return entries.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
    },
    { schoolId, userId }
  )
}
