import { usePage } from '@inertiajs/react'
import { useT } from '~/lib/i18n'

/**
 * Words of a school role power item (`subject: 'school_role_power'`,
 * RS-92 part b2, D-690) in Ringkasan, Persetujuan, Riwayat versi and
 * Log pengaturan: its name "Hak Guru piket: Daftar kelas per tanggal",
 * a scope in the words of Peran sekolah, and "Bawaan (Hari ini)" where
 * the school has no value of its own. Reads the `school_roles` messages.
 */

/** "guru_piket:attendance.class_list" as its cell; null for a key of another shape. */
export function schoolRolePowerOf(key: string): { role: string; power: string } | null {
  const at = key.indexOf(':')
  if (at <= 0 || at === key.length - 1) return null
  return { role: key.slice(0, at), power: key.slice(at + 1) }
}

export function useSchoolRolePowerWords() {
  const t = useT()
  const { messages } = usePage().props
  const named = (key: string, fallback: string) => (messages[key] ? t(key) : fallback)
  const scopeText = (scope: string) => named(`school_roles.scopes.${scope}`, scope)
  return {
    /** The bare key for a role or power this version no longer has. */
    label: (key: string) => {
      const cell = schoolRolePowerOf(key)
      if (!cell) return key
      return t('configuration.school_role_power.label', {
        role: named(`school_roles.roles.${cell.role}`, cell.role),
        power: named(`school_roles.powers.${cell.power.replaceAll('.', '_')}.label`, cell.power),
      })
    },
    /** A scope in words; no own value reads "Bawaan (Hari ini)". */
    value: (value: unknown, defaultScope?: string | null) => {
      if (typeof value === 'string' && value !== '') return scopeText(value)
      return defaultScope
        ? t('configuration.school_role_power.default_scope', { scope: scopeText(defaultScope) })
        : t('configuration.school_role_power.default')
    },
    cleared: (defaultScope?: string | null) =>
      defaultScope
        ? t('configuration.school_role_power.cleared_scope', { scope: scopeText(defaultScope) })
        : t('configuration.school_role_power.cleared'),
  }
}
