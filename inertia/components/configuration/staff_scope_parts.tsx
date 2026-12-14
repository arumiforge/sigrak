import { usePage } from '@inertiajs/react'
import {
  emptyAreaOf,
  scopeParts,
  shownScope,
  staffScopeKeyOf,
  type ScopeRule,
  type ScopeShown,
  type ShownPlace,
  type StaffScope,
} from '~/components/configuration/staff_scope_draft'
import { useRegionLabel } from '~/components/staff/scope_editor'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { ROLE_SCOPES } from '~/lib/staff_roles'

export type { StaffScope } from '~/components/configuration/staff_scope_draft'

/**
 * A staff scope item's name (D-580): "Cakupan Admin — Budi Santoso",
 * from `staffScope` or the key `<staffId>:<role>`; the key itself when
 * it has another shape.
 */
export function useStaffScopeLabel() {
  const t = useT()
  return (key: string, staffScope?: StaffScope | null) => {
    const parsed = staffScopeKeyOf(key, staffScope)
    if (!parsed) return key
    const role = t(`staff.roles.${parsed.role}`)
    const name = staffScope?.staffName
    return name
      ? t('configuration.staff_scope.label', { role, name })
      : t('configuration.staff_scope.label_no_name', { role })
  }
}

/**
 * Lines of one scope ("Wilayah: Kabupaten Sleman, DI Yogyakarta",
 * "Jenjang: SD"): regions read as the scope picker shows them, the
 * places, or what an empty area means for the role ("Semua wilayah",
 * "Tidak menjangkau sekolah mana pun"), levels and fields when `parts`
 * says so, and "Tanpa cakupan" when nothing is left. A place the server sent no name for is counted ("2 wilayah
 * lain") instead of shown as an id.
 */
export function useScopeLines() {
  const t = useT()
  const { messages } = usePage().props
  const regionLabel = useRegionLabel()
  const level = (code: string) =>
    messages[`staff.levels.${code}`] ? t(`staff.levels.${code}`) : code.toUpperCase()
  const field = (code: string) =>
    messages[`staff.fields.${code}`] ? t(`staff.fields.${code}`) : code
  const named = (
    list: ShownPlace[],
    unnamedKey: string,
    label: (entry: ShownPlace & { name: string }) => string = (entry) => entry.name
  ): string[] => {
    const names = list.flatMap((entry) =>
      entry.name ? [label({ ...entry, name: entry.name })] : []
    )
    const unnamed = list.length - names.length
    if (unnamed > 0) names.push(t(unnamedKey, { count: formatNumber(unnamed) }))
    return names
  }
  return (
    scope: ScopeShown,
    parts: { levels: boolean; fields: boolean },
    rule?: ScopeRule | null
  ): string[] => {
    const lines: string[] = []
    const regions = named(scope.regions, 'configuration.staff_scope.unnamed_regions', regionLabel)
    const schools = named(scope.schools, 'configuration.staff_scope.unnamed_schools')
    const emptyArea = emptyAreaOf(rule, scope)
    if (emptyArea === 'everywhere') lines.push(t('configuration.staff_scope.all_regions'))
    if (emptyArea === 'nowhere') lines.push(t('configuration.staff_scope.no_school'))
    if (regions.length > 0) {
      lines.push(`${t('configuration.staff_scope.regions')}: ${regions.join('; ')}`)
    }
    if (schools.length > 0) {
      lines.push(`${t('configuration.staff_scope.schools')}: ${schools.join('; ')}`)
    }
    if (parts.levels) {
      lines.push(
        `${t('configuration.staff_scope.levels')}: ${
          scope.levels.length > 0 ? scope.levels.map(level).join(', ') : t('staff.scope.all_levels')
        }`
      )
    }
    if (parts.fields) {
      lines.push(
        `${t('configuration.staff_scope.fields')}: ${
          scope.fields.length > 0 ? scope.fields.map(field).join(', ') : t('staff.scope.all_fields')
        }`
      )
    }
    if (lines.length === 0) lines.push(t('staff.scope.no_scope'))
    return lines
  }
}

/**
 * The old and new scope of a staff scope item as line lists, named from
 * `staffScope.scope` and `staffScope.previous` and read by the role's
 * rule (from `staffScope.role` or the key); null for a side that holds
 * no scope (a cleared or missing value), shown as usual.
 */
export function useStaffScopeValues() {
  const lines = useScopeLines()
  return (
    key: string,
    old: unknown,
    next: unknown,
    staffScope?: StaffScope | null
  ): { old: string[] | null; next: string[] | null } => {
    const role = staffScopeKeyOf(key, staffScope)?.role
    const rule: ScopeRule | null =
      role && role in ROLE_SCOPES ? ROLE_SCOPES[role as keyof typeof ROLE_SCOPES] : null
    const known = [staffScope?.scope, staffScope?.previous]
    const before = shownScope(old, known)
    const after = shownScope(next, known)
    const parts = scopeParts(rule, before, after)
    return {
      old: before ? lines(before, parts, rule) : null,
      next: after ? lines(after, parts, rule) : null,
    }
  }
}

/** Scope lines inside a value chip, one per line. */
export function ScopeLines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      ))}
    </>
  )
}
