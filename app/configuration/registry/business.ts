import app from '@adonisjs/core/services/app'
import type { SettingEntry } from '../types.js'

/**
 * Trials and early access (group `business`; settings-inventory.md).
 * Values in force are read through `#accounts/settings` and
 * `#early_access/settings`, which keep their reader names.
 */
export const businessEntries: SettingEntry[] = [
  {
    key: 'trial.default_days',
    type: { kind: 'duration_days' },
    // D-160: one week, made a setting by D-459.
    default: 7,
    // The school level holds a school's own trial length (was `schools.trial_days`).
    levels: ['global', 'school'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'trial.extend_max_days',
    type: { kind: 'duration_days' },
    // D-481: most days one "Tambah hari" may add.
    default: 14,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.quota.school',
    type: { kind: 'count' },
    default: 20,
    levels: ['global', 'region'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.quota.teacher',
    type: { kind: 'count' },
    default: 100,
    levels: ['global', 'region'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.invitations_bypass_quota',
    type: { kind: 'boolean' },
    // D-502: an invitation may not go over the quota.
    default: false,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    // Becomes a feature switch with targets in RS-74 (D-559).
    key: 'features.early_access',
    type: { kind: 'boolean' },
    // D-498: on in production, off elsewhere, unless env says otherwise.
    default: () => app.inProduction,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
    env: 'EARLY_ACCESS',
  },
]
