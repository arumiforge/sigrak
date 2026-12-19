import app from '@adonisjs/core/services/app'
import type { ADD_ON_CODES } from '../registry/business.js'
import type { Group } from '../types.js'
import type { AddedRole } from '#models/school_membership'

/**
 * The feature switches (RS-74 part a, D-559, D-576;
 * docs/drafts/configuration-model.md §6): one entry per feature, kept
 * apart from the settings registry because a switch has targets
 * (`feature_targets`) instead of setting values.
 *
 * Naming: a feature's key is `features.<name>` (the names the settings
 * inventory already uses; `features.plan_mapping` is a setting, so no
 * feature is named `plan_mapping`). Labels live in
 * `resources/lang/id/features.json` as `features.<name>.label` and
 * `.help` (`featureLabelKey`).
 *
 * Kept free of app imports besides `app`: the settings registry reads
 * this list for the keys of `features.plan_mapping`.
 */

/** Where a switch can be set (§6, `feature_targets.target_kind`). */
export const TARGET_KINDS = ['global', 'plan', 'level', 'region', 'school', 'rollout'] as const
export type TargetKind = (typeof TARGET_KINDS)[number]

export type AddOnCode = (typeof ADD_ON_CODES)[number]

export interface FeatureEntry {
  /** `features.<name>`, dotted snake_case. */
  key: string
  /** The service group the Sakelar fitur list files it under. */
  group: Group
  /** The code default ("Bawaan SIGRAK"); a function for one that depends on the process. */
  default: boolean | (() => boolean)
  /** The targets a switch may have; a Global target is always allowed. */
  targets: readonly TargetKind[]
  /** An env var that wins over the panel both ways when set to on/off (D-431). */
  env?: string
  /** An env var whose off turns the feature off, read-only (§6.1 step 1, `AI_ENABLED=false`). */
  envOff?: string
  /**
   * The D-158 add-on this feature starts as (D-211, D-576): the code
   * default of its row in `features.plan_mapping`. Unset: core.
   */
  addOn?: AddOnCode
  /** Seconds a process may reuse its answer before comparing the stamp (§16); default 30. */
  cacheTtl?: number
  /**
   * An added school role whose availability this switch is (D-690): for
   * a school, the code default is the Profil Jenjang's `available` for
   * the school's level in the current school year (`levelDefaults` in
   * `evaluate.ts`); `default` stays the answer without a level.
   */
  profileRole?: AddedRole
}

/** Every target kind: for features that reach schools. */
const EVERY_TARGET = TARGET_KINDS

export const FEATURE_ENTRIES: readonly FeatureEntry[] = [
  {
    // D-498, RS-32: public sign-up goes through the beta application. No school yet, so Global only.
    key: 'features.early_access',
    group: 'business',
    default: () => app.inProduction,
    targets: ['global'],
    env: 'EARLY_ACCESS',
  },
  {
    // D-459: a teacher signs up alone on /daftar (while early access is off).
    key: 'features.self_sign_up',
    group: 'schools_users',
    default: true,
    targets: ['global'],
  },
  {
    // R2-06: Minta bantuan for school users; Bantuan saya stays readable when off.
    key: 'features.help_requests',
    group: 'schools_users',
    default: true,
    targets: EVERY_TARGET,
  },
  {
    // RS-14: the console's map trial page /peta-uji-coba (staff only, no school).
    key: 'features.map_trial',
    group: 'system',
    default: true,
    targets: ['global'],
  },
  {
    // D-613, RS-91: pupils' photos (upload and display). Stored in Indonesia, never used for
    // face matching. Design §12.3: the principal decides for the school.
    key: 'features.student_photos',
    group: 'schools_users',
    default: false,
    targets: ['global', 'school'],
  },
  {
    // D-614, RS-91: custom columns on pupil records, capped by students.custom_columns.max.
    // Design §12.3: Tim SIGRAK sets the school value.
    key: 'features.student_custom_columns',
    group: 'schools_users',
    default: true,
    targets: ['global', 'school'],
  },
  // D-690, RS-92: the added school roles. The default for a school comes from its Profil Jenjang
  // (SMP and MTs all on; SD and MI Guru piket only); Tim SIGRAK sets a level, region or school.
  {
    key: 'features.role_guru_piket',
    group: 'schools_users',
    default: true,
    targets: ['global', 'level', 'region', 'school'],
    profileRole: 'guru_piket',
  },
  {
    key: 'features.role_wakil_kepala',
    group: 'schools_users',
    default: false,
    targets: ['global', 'level', 'region', 'school'],
    profileRole: 'wakil_kepala',
  },
  {
    key: 'features.role_guru_bk',
    group: 'schools_users',
    default: false,
    targets: ['global', 'level', 'region', 'school'],
    profileRole: 'guru_bk',
  },
]

/** The keys, for `features.plan_mapping` (a map keyed by feature). */
export const FEATURE_KEYS: readonly string[] = FEATURE_ENTRIES.map((entry) => entry.key)

export function featureLabelKey(entry: Pick<FeatureEntry, 'key'>) {
  return `${entry.key}.label`
}

export function featureHelpKey(entry: Pick<FeatureEntry, 'key'>) {
  return `${entry.key}.help`
}

export function featureDefault(entry: FeatureEntry): boolean {
  return typeof entry.default === 'function' ? entry.default() : entry.default
}
