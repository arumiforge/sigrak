import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { registry } from './registry.js'
import { settings } from './settings.js'
import {
  contextParam,
  schoolContextOf,
  settingContextOf,
  settingSourceView,
  type SourceView,
} from './shared/console_context.js'
import { hasSecret, labelKey } from './types.js'
import { valueText, type Translate } from './version_view.js'

/**
 * A school's Pengaturan tab on the console (RS-77 part c, D-589): every
 * entry a school can hold, with the value in force for that school and
 * where it comes from, as `/pengaturan?konteks=sekolah-<id>` reads them
 * (D-588). Read-only; "Ubah di Pengaturan" opens `editHref`. A secret's
 * value is never sent (`value` null, `secret` true).
 */

export interface ResourceSettingItem {
  key: string
  label: string
  group: string
  value: string | null
  secret: boolean
  source: SourceView
}

export interface ResourceSettings {
  items: ResourceSettingItem[]
  editHref: string
}

const GROUP_ORDER = ['schools_users', 'content_curriculum', 'business', 'settings', 'system']

/** The school's settings tab; null for a school that does not exist. */
export async function schoolSettingsTab(
  schoolId: number,
  t: Translate
): Promise<ResourceSettings | null> {
  const context = await schoolContextOf(schoolId, t)
  if (!context) return null
  const entries = registry
    .all()
    .filter((entry) => entry.levels.includes('school'))
    .sort(
      (a, b) =>
        GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) ||
        t(labelKey(a)).localeCompare(t(labelKey(b)), 'id')
    )
  const resolved = await staffReadTransaction((client) =>
    settings.resolveMany(
      entries.map((entry) => entry.key),
      { ...settingContextOf(context), client }
    )
  )
  return {
    items: entries.map((entry) => {
      const secret = hasSecret(entry.type)
      const found = resolved[entry.key]
      return {
        key: entry.key,
        label: t(labelKey(entry)),
        group: t(`console.feature_switches.groups.${entry.group}`),
        value: secret
          ? null
          : valueText(t, { subject_kind: 'setting', subject_key: entry.key }, found.value),
        secret,
        source: settingSourceView(context, t, found),
      }
    }),
    editHref: `/pengaturan?konteks=${contextParam(context.parsed)}`,
  }
}
