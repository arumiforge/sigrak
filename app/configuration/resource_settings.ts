import type StaffUser from '#models/staff_user'
import { registry } from './registry.js'
import { mayOpenSettingsEditor } from './setting_pages.js'
import { settingsEditor, type EditorLang, type SettingsEditor } from './settings_editor.js'
import {
  contextParam,
  exactConsoleContext,
  type ResolvedContext,
} from './shared/console_context.js'

/**
 * A school's Pengaturan tab on the console (RS-77 part c, D-591): a
 * read-only view of the RS-83 settings editor's fields (D-589) in that
 * school's exact Sekolah context, limited to the registry entries a
 * school can hold. Settings change only on `/pengaturan`: "Ubah di
 * Pengaturan" opens `editHref` (`/pengaturan?konteks=sekolah-<id>`).
 */

export interface SchoolSettingsTab {
  groups: SettingsEditor['groups']
  fields: SettingsEditor['fields']
  editHref: string
}

/** The keys of the registry entries a school can hold. */
export function schoolLevelKeys(): string[] {
  return registry
    .all()
    .filter((entry) => entry.levels.includes('school'))
    .map((entry) => entry.key)
}

/**
 * The school's exact Sekolah context when the person may open its
 * Pengaturan tab: as `/pengaturan` is gated (`mayOpenSettingsEditor`)
 * and the school inside the person's context scope (never a fallback).
 * Null otherwise, or for a school that does not exist.
 */
export async function schoolSettingsContext(
  staff: StaffUser,
  schoolId: number,
  lang: EditorLang
): Promise<ResolvedContext | null> {
  if (!mayOpenSettingsEditor(staff)) return null
  const exact = await exactConsoleContext(
    staff,
    contextParam({ kind: 'school', id: schoolId }),
    lang.t
  )
  return exact.ok ? exact.context : null
}

/** The tab's payload for a context from `schoolSettingsContext`. */
export async function schoolSettingsTab(
  staff: StaffUser,
  context: ResolvedContext,
  lang: EditorLang
): Promise<SchoolSettingsTab> {
  const editor = await settingsEditor(staff, context, lang, { keys: schoolLevelKeys() })
  return {
    groups: editor.groups,
    fields: editor.fields,
    editHref: `/pengaturan?konteks=${context.prop.param}`,
  }
}
