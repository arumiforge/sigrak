import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { shownWith } from '#controllers/staff/setting_changes_controller'
import { featureLabelKey } from './features/entries.js'
import { featureRegistry } from './features/registry.js'
import { targetOfRow } from './features/targets.js'
import { registry } from './registry.js'
import { parseRolePowerKey } from './role_powers.js'
import { defaultScopeOfKey, parseSchoolRolePowerKey } from './school_role_powers.js'
import { findPower, powerLabelKey } from '../school_roles/powers.js'
import { parseStaffScopeKey, staffScopeNamer, type NamedScope } from './staff_scopes.js'
import { templateNameKey } from './templates/registry.js'
import { templateSideView } from './templates/documents.js'
import { hasSecret, isSecretMarker, labelKey, type RowLevel, type SettingType } from './types.js'
import { unitText } from './value_units.js'

/**
 * One configuration row (a `config_versions` or `setting_change_items`
 * row) as people read it on the console's resource pages and in the log
 * (RS-77 part c, D-591): its name, where it applies and its values as
 * plain text. A secret is never shown: its marker reads "Diganti" or
 * "Dihapus" (`shownWith`), and `secret` says so.
 */

export type Translate = (key: string, data?: Record<string, any>) => string

/** The columns a row needs to be named, with the place names joined in. */
export interface NamedRow {
  subject_kind: string
  subject_key: string
  level: RowLevel
  region_id: number | string | null
  school_id: number | string | null
  school_name?: string | null
  region_name?: string | null
  region_level?: string | null
  region_kind?: string | null
}

/** Joins the school's and region's names a `NamedRow` reads (`alias` is the row's table). */
export function joinPlaces(query: any, alias: string) {
  return query
    .leftJoin('schools as nsc', 'nsc.id', `${alias}.school_id`)
    .leftJoin('regions as nrg', 'nrg.id', `${alias}.region_id`)
    .select(
      'nsc.name as school_name',
      'nrg.name as region_name',
      'nrg.level as region_level',
      'nrg.regency_kind as region_kind'
    )
}

/** Whether the row's entry holds a secret (only its marker is ever stored in the row). */
export function isSecretRow(row: Pick<NamedRow, 'subject_kind' | 'subject_key'>) {
  return (
    row.subject_kind === 'setting' &&
    registry.has(row.subject_key) &&
    hasSecret(registry.get(row.subject_key).type)
  )
}

/** "Hak Guru piket: Papan hari ini, nama siswa" for a cell of Peran sekolah (D-690). */
export function schoolRolePowerLabel(t: Translate, key: string) {
  const cell = parseSchoolRolePowerKey(key)
  // A power the catalogue no longer has reads by its key.
  return cell
    ? t('activity.labels.school_role_power', {
        role: t(`school_roles.roles.${cell.role}`),
        power: findPower(cell.power) ? t(powerLabelKey(cell.power)) : cell.power,
      })
    : key
}

/** A cell's value as text: its scope, or the default it follows ("Bawaan (Hari ini)"). */
function schoolRolePowerText(t: Translate, key: string, value: unknown, cleared: boolean) {
  if (typeof value === 'string' && !cleared) return t(`school_roles.scopes.${value}`)
  const words = cleared ? 'cleared' : 'default'
  const scope = defaultScopeOfKey(key)
  return scope
    ? t(`configuration.school_role_power.${words}_scope`, {
        scope: t(`school_roles.scopes.${scope}`),
      })
    : t(`configuration.school_role_power.${words}`)
}

/** The row's name: the setting's, switch's or template's label; a role cell or a scope by role. */
export function rowLabel(t: Translate, row: Pick<NamedRow, keyof NamedRow>) {
  switch (row.subject_kind) {
    case 'setting':
      return registry.has(row.subject_key)
        ? t(labelKey(registry.get(row.subject_key)))
        : row.subject_key
    case 'feature': {
      const parsed = targetOfRow(row)
      return parsed && featureRegistry.has(parsed.key)
        ? t(featureLabelKey(featureRegistry.get(parsed.key)))
        : row.subject_key
    }
    case 'template':
      return t(templateNameKey(row.subject_key))
    case 'role_power': {
      const parsed = parseRolePowerKey(row.subject_key)
      return parsed
        ? t('activity.labels.role_power', {
            role: t(`staff.roles.${parsed.role}`),
            ability: t(`staff.abilities.${parsed.ability}`),
          })
        : row.subject_key
    }
    case 'staff_scope': {
      const parsed = parseStaffScopeKey(row.subject_key)
      return parsed
        ? t('activity.labels.staff_scope', { role: t(`staff.roles.${parsed.role}`) })
        : row.subject_key
    }
    case 'school_role_power':
      return schoolRolePowerLabel(t, row.subject_key)
    default:
      // A text override is named by its lang key (the text itself may be gone).
      return row.subject_key
  }
}

function regionKindOf(level: string | null | undefined, regencyKind: string | null | undefined) {
  if (level === 'regency') return regencyKind ?? 'kabupaten'
  return level ?? 'district'
}

/**
 * Where the row applies: "Nasional", "Kabupaten Kudus", the school's
 * name; a switch's plan, level or rollout target at Nasional; a staff
 * scope names its staff member (`staffNames`).
 */
export function rowTarget(
  t: Translate,
  row: NamedRow,
  staffNames: Map<number, string> = new Map()
) {
  if (row.subject_kind === 'staff_scope') {
    const parsed = parseStaffScopeKey(row.subject_key)
    const name = parsed ? staffNames.get(parsed.staffId) : undefined
    if (name) return name
  }
  if (row.level === 'school') return row.school_name ?? t('activity.targets.school_gone')
  if (row.level === 'province' || row.level === 'regency' || row.level === 'district') {
    if (!row.region_name) return t('activity.targets.region_gone')
    return t(`regions.kinds.${regionKindOf(row.region_level ?? row.level, row.region_kind)}`, {
      name: row.region_name,
    })
  }
  if (row.subject_kind === 'feature') {
    const parsed = targetOfRow(row)
    if (parsed?.target.kind === 'rollout') return t('activity.targets.rollout')
    if (parsed?.target.kind === 'plan') {
      return t('activity.targets.plan', { ref: parsed.target.ref })
    }
    if (parsed?.target.kind === 'level') {
      return t('activity.targets.level', { ref: parsed.target.ref.toUpperCase() })
    }
  }
  return t('console_context.global')
}

/** The names of the scope rows' staff members, regions and schools, in one batch. */
export async function scopeNamesOf(
  client: QueryClientContract,
  rows: { subject_kind: string; subject_key: string; value?: unknown; old_value?: unknown }[]
) {
  const scoped = rows.filter((row) => row.subject_kind === 'staff_scope')
  const name = await staffScopeNamer(
    client,
    scoped.map((row) => ({ key: row.subject_key, scope: row.value, previous: row.old_value }))
  )
  const staffNames = new Map<number, string>()
  for (const row of scoped) {
    const view = name({ key: row.subject_key, scope: row.value, previous: row.old_value })
    if (view) staffNames.set(view.staffId, view.staffName)
  }
  return {
    staffNames,
    scopeOf: (row: { subject_key: string; value?: unknown; old_value?: unknown }) =>
      name({ key: row.subject_key, scope: row.value, previous: row.old_value }),
  }
}

function scopeText(t: Translate, scope: NamedScope) {
  const parts = [
    ...scope.regions.map((region) =>
      region.kind ? t(`regions.kinds.${region.kind}`, { name: region.name }) : region.name
    ),
    ...scope.schools.map((school) => school.name),
    ...scope.levels.map((level) => level.toUpperCase()),
  ]
  return parts.length > 0 ? parts.join(', ') : t('activity.values.scope_all')
}

/** A setting's number (or list of numbers) with its unit ("12 hari", "5 MB"); null without one. */
function withUnits(t: Translate, type: SettingType, value: unknown): string | null {
  if (typeof value === 'number') return unitText(t, type.kind, value)
  if (!Array.isArray(value) || value.length === 0) return null
  if (type.kind !== 'list' && type.kind !== 'non_empty_list') return null
  const parts = value.map((item) => withUnits(t, type.of, item))
  return parts.every((part) => part !== null) ? parts.join(', ') : null
}

/**
 * A value as plain text: null for none, "Ikut tingkat di atasnya" for a
 * clear, a secret's marker as "Diganti", a switch or yes/no as
 * "Aktif"/"Nonaktif", a staff scope by its places' names, a setting's
 * number with its unit ("12 hari", RS-87), any other value as it is (a
 * list or object as JSON).
 */
export function valueText(
  t: Translate,
  row: Pick<NamedRow, 'subject_kind' | 'subject_key'>,
  value: unknown,
  options: { cleared?: boolean; scope?: NamedScope | null } = {}
): string | null {
  if (row.subject_kind === 'school_role_power') {
    return schoolRolePowerText(t, row.subject_key, value, Boolean(options.cleared))
  }
  if (options.cleared) return t('activity.values.cleared')
  if (value === null || value === undefined) return null
  if (isSecretRow(row)) {
    // A new or replaced secret reads "Diganti (rahasia tidak ditampilkan)"; a key
    // list's marker names the keys added and removed (never a key itself).
    if (
      !isSecretMarker(value) ||
      (value.secret !== 'cleared' && !value.added?.length && !value.removed?.length)
    ) {
      return t('activity.values.secret')
    }
    const marker = shownWith(t, value)
    return typeof marker === 'string' ? marker : t('activity.values.secret')
  }
  if (row.subject_kind === 'staff_scope' && options.scope) return scopeText(t, options.scope)
  const shown = row.subject_kind === 'template' ? templateSideView(row.subject_key, value) : value
  if (shown === null || shown === undefined) return null
  if (typeof shown === 'boolean') {
    return t(shown ? 'configuration.value.on' : 'configuration.value.off')
  }
  if (row.subject_kind === 'setting' && registry.has(row.subject_key)) {
    const united = withUnits(t, registry.get(row.subject_key).type, shown)
    if (united !== null) return united
  }
  if (typeof shown === 'string' || typeof shown === 'number') return String(shown)
  return JSON.stringify(shown)
}
