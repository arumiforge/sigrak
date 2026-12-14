import { usePage } from '@inertiajs/react'
import {
  scopeParts,
  shownScope,
  staffScopeKeyOf,
  type ScopeShown,
  type StaffScope,
} from '~/components/configuration/staff_scope_draft'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'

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
 * Lines of one scope ("Wilayah: Sleman; Bantul", "Jenjang: SD"):
 * places always (or "Semua wilayah"), levels and fields when `parts`
 * says so. A place the server sent no name for is counted ("2 wilayah
 * lain") instead of shown as an id.
 */
export function useScopeLines() {
  const t = useT()
  const { messages } = usePage().props
  const level = (code: string) =>
    messages[`staff.levels.${code}`] ? t(`staff.levels.${code}`) : code.toUpperCase()
  const field = (code: string) =>
    messages[`staff.fields.${code}`] ? t(`staff.fields.${code}`) : code
  const named = (list: { name: string | null }[], unnamedKey: string): string[] => {
    const names = list.flatMap((entry) => (entry.name ? [entry.name] : []))
    const unnamed = list.length - names.length
    if (unnamed > 0) names.push(t(unnamedKey, { count: formatNumber(unnamed) }))
    return names
  }
  return (scope: ScopeShown, parts: { levels: boolean; fields: boolean }): string[] => {
    const lines: string[] = []
    const regions = named(scope.regions, 'configuration.staff_scope.unnamed_regions')
    const schools = named(scope.schools, 'configuration.staff_scope.unnamed_schools')
    if (regions.length === 0 && schools.length === 0) {
      lines.push(t('configuration.staff_scope.all_regions'))
    }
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
    return lines
  }
}

/**
 * The old and new scope of a staff scope item as line lists, named from
 * `staffScope.scope` and `staffScope.previous`; null for a side that
 * holds no scope (a cleared or missing value), shown as usual.
 */
export function useStaffScopeValues() {
  const lines = useScopeLines()
  return (
    old: unknown,
    next: unknown,
    staffScope?: StaffScope | null
  ): { old: string[] | null; next: string[] | null } => {
    const known = [staffScope?.scope, staffScope?.previous]
    const before = shownScope(old, known)
    const after = shownScope(next, known)
    const parts = scopeParts(before, after)
    return {
      old: before ? lines(before, parts) : null,
      next: after ? lines(after, parts) : null,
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
