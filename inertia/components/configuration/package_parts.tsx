import { usePage } from '@inertiajs/react'
import { useT } from '~/lib/i18n'

/**
 * Shared parts of the setting packages (RS-73 part f, D-575): the
 * scope of a value as it travels (level, name and stable code) and the
 * name of a setting this server may not know. Used by Paket pengaturan
 * and the Ringkasan perubahan of an imported package.
 */

/** "Provinsi: Jawa Barat" and "Kode wilayah 32" (or "NPSN 20212345") of a scope. */
export function useScopeText() {
  const t = useT()
  return (level: string, name: string | null, code: string | null) => {
    const levelText = t(`setting_packages.scope.${level}`)
    return {
      scope: name ? t('setting_packages.scope.with_name', { level: levelText, name }) : levelText,
      code: code
        ? t(
            level === 'school'
              ? 'setting_packages.scope.npsn'
              : 'setting_packages.scope.region_code',
            {
              code,
            }
          )
        : null,
    }
  }
}

/** The setting's name, or its raw key when this server does not know it. */
export function useSettingName() {
  const { messages } = usePage().props
  return (key: string) => messages[`settings.${key}.label`] ?? key
}
