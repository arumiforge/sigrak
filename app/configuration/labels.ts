/**
 * Labels of the setting entries, one lang file per registry file, so
 * the agents and people working on one area never edit the same file.
 *
 * The entries of `app/configuration/registry/<file>.ts` keep their
 * label and help in `resources/lang/id/setting_labels/<file>.json`,
 * nested by the entry key:
 *
 *   { "trial": { "default_days": { "label": "…", "help": "…" } } }
 *
 * The i18n fs loader names a file in a subdirectory by its path, so
 * that file loads as `setting_labels.<file>.trial.default_days.label`.
 * `aliasSettingLabels` (run by the loader in `config/i18n.ts`) serves
 * every such key as `settings.<entry key>.label` / `.help` instead, the
 * one name every consumer uses (`labelKey`, `helpKey`, the pages'
 * `settings.<key>.label`, routes asking for the `settings` namespace).
 * A key defined twice (two files, or a top-level `settings.json`)
 * stops the boot. `tests/unit/configuration.spec.ts` checks that each
 * entry's label sits in its own registry file's lang file.
 *
 * Kept free of app imports: `config/i18n.ts` loads it.
 */

/** Subdirectory of `resources/lang/<locale>/` holding one file per registry file. */
export const SETTING_LABELS_DIR = 'setting_labels'

/** The namespace the labels are served under. */
export const SETTING_LABELS_NAMESPACE = 'settings'

export class SettingLabelError extends Error {}

/**
 * Renames `setting_labels.<file>.<rest>` to `settings.<rest>` in a flat
 * translations map (locale → key → message), in place of the original
 * keys. Throws when a target key is already taken.
 */
export function aliasSettingLabels(
  translations: Record<string, Record<string, string>>
): Record<string, Record<string, string>> {
  const prefix = `${SETTING_LABELS_DIR}.`
  const out: Record<string, Record<string, string>> = {}
  for (const [locale, messages] of Object.entries(translations)) {
    const kept: Record<string, string> = {}
    const moved: Record<string, string> = {}
    const origin = new Map<string, string>()
    for (const [key, message] of Object.entries(messages)) {
      if (!key.startsWith(prefix)) {
        kept[key] = message
        continue
      }
      const [file, ...rest] = key.slice(prefix.length).split('.')
      if (!file || rest.length === 0) {
        throw new SettingLabelError(`${locale}: "${key}" names no setting`)
      }
      const target = `${SETTING_LABELS_NAMESPACE}.${rest.join('.')}`
      const earlier = origin.get(target)
      if (earlier !== undefined) {
        throw new SettingLabelError(
          `${locale}: "${target}" is in ${SETTING_LABELS_DIR}/${earlier} and ${SETTING_LABELS_DIR}/${file}`
        )
      }
      origin.set(target, file)
      moved[target] = message
    }
    for (const target of Object.keys(moved)) {
      if (target in kept) {
        throw new SettingLabelError(
          `${locale}: "${target}" is in ${SETTING_LABELS_DIR}/${origin.get(target)} and outside it`
        )
      }
    }
    out[locale] = { ...kept, ...moved }
  }
  return out
}
