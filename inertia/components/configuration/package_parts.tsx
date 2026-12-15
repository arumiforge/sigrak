import { usePage } from '@inertiajs/react'
import {
  useItemLabel,
  useTargetText,
  type FeatureTarget,
  type RolePower,
} from '~/components/configuration/change_list'
import { templateNameOf } from '~/components/configuration/template_draft'
import { useT } from '~/lib/i18n'

/**
 * Shared parts of the setting packages (RS-73 part f, D-575): the
 * scope of a value as it travels (level, name and stable code), the
 * name of an item this server may not know, and role-power and switch
 * items in words (D-577, D-578). Used by Paket pengaturan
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

/** What a package item is (D-575, D-577, D-578, D-583, D-585); a setting when absent. */
export type PackageSubject = 'setting' | 'feature' | 'role_power' | 'text' | 'template'

/** The order and heading of each kind of item in the package lists. */
export const PACKAGE_SUBJECTS: { subject: PackageSubject; headingKey: string }[] = [
  { subject: 'setting', headingKey: 'configuration.summary.setting' },
  { subject: 'feature', headingKey: 'configuration.summary.feature_items' },
  { subject: 'role_power', headingKey: 'configuration.summary.role_power_items' },
  { subject: 'text', headingKey: 'texts.package.heading' },
  { subject: 'template', headingKey: 'templates.package.heading' },
]

/**
 * An item's name: a setting's label, a switch's `features.<name>.label`,
 * a role power's "Peran Keuangan: Lihat data staf", a text's "Teks: <key>",
 * a template's "Templat: <name>"; the raw key when this server does not know it.
 */
export function usePackageItemName() {
  const { messages } = usePage().props
  const settingName = useSettingName()
  const itemLabel = useItemLabel()
  return (key: string, subject: PackageSubject = 'setting', rolePower?: RolePower | null) => {
    if (subject === 'role_power') return itemLabel(key, 'role_power', rolePower)
    if (subject === 'text') return itemLabel(key, 'text')
    if (subject === 'template') return itemLabel(key, 'template', null, null, templateNameOf(key))
    if (subject === 'feature') return messages[`${key}.label`] ?? key
    return settingName(key)
  }
}

/** A value preview in words: Diberi or Dicabut for a role power, Aktif or Mati for a switch. */
export function usePackageValueText() {
  const t = useT()
  return (preview: string, subject: PackageSubject = 'setting') => {
    if (subject === 'role_power') {
      if (preview === 'true') return t('configuration.role_power.granted')
      if (preview === 'false') return t('configuration.role_power.revoked')
    }
    if (subject === 'feature') {
      if (preview === 'on') return t('configuration.value.on')
      if (preview === 'off') return t('configuration.value.feature_off')
    }
    return preview
  }
}

/**
 * Why an item of an imported package was skipped. A text item (D-583)
 * reads its own words ("Teks bawaan di server ini berbeda"); the rest
 * use the package reasons.
 */
export function useSkipReasonText() {
  const t = useT()
  const { messages } = usePage().props
  return (reason: string, subject: PackageSubject = 'setting') => {
    const textKey = `texts.package_reasons.${reason}`
    if (subject === 'text' && messages[textKey] !== undefined) return t(textKey)
    const templateKey = `templates.package_reasons.${reason}`
    if (subject === 'template' && messages[templateKey] !== undefined) return t(templateKey)
    return t(`setting_packages.reasons.${reason}`)
  }
}

/**
 * Where an item applies, with its stable code: a setting's scope, a
 * switch's target ("Paket: Guru", "Wilayah: Bandung" and its region code),
 * or "Semua staf dengan peran ini" for a role power. A skipped switch
 * item carries its target kind as `level` and its ref code as `code`.
 */
export function usePackageScope() {
  const t = useT()
  const scopeText = useScopeText()
  const targetText = useTargetText()
  return (
    subject: PackageSubject,
    level: string,
    name: string | null,
    code: string | null,
    featureTarget?: FeatureTarget | null
  ): { scope: string; code: string | null } => {
    if (subject === 'role_power') return { scope: t('configuration.role_power.scope'), code: null }
    if (subject !== 'feature') return scopeText(level, name, code)
    const kind = (featureTarget?.kind ?? level) as FeatureTarget['kind']
    if (kind === 'region' || kind === 'school') {
      const target = featureTarget ?? { kind, ref: null, refName: name }
      return {
        scope: targetText({ level: 'global' }, { ...target, ref: null }),
        code: code
          ? t(
              kind === 'school'
                ? 'setting_packages.scope.npsn'
                : 'setting_packages.scope.region_code',
              { code }
            )
          : null,
      }
    }
    return {
      scope: targetText(
        { level: 'global' },
        { kind, ref: featureTarget?.ref ?? code, refName: featureTarget?.refName ?? null }
      ),
      code: null,
    }
  }
}
