import type { SettingEntry } from '../types.js'

/**
 * Flood brakes for schools behind one IP (group `system`; D-479,
 * D-482), read by the limiters on every sign-in, so a process reuses
 * the value for 30 seconds (§16).
 */
export const systemEntries: SettingEntry[] = [
  {
    key: 'limits.sign_in_per_ip',
    type: { kind: 'positive_count' },
    // 300 people, each may try twice (D-479).
    default: 600,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'system',
    cacheTtl: 30,
  },
  {
    key: 'limits.exam_sign_in_per_session',
    type: { kind: 'positive_count' },
    // 300 pupils, three tries (D-479).
    default: 900,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'system',
    cacheTtl: 30,
  },
]
