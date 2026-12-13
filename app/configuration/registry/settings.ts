import type { SettingEntry } from '../types.js'

/**
 * Display settings, Akun › Tampilan (group `settings`; D-285, D-503,
 * D-505). Each person sets their own; a global value changes the
 * default for everyone who set none. Compared on every read, so a
 * change shows on the next page on any server.
 */
export const settingsEntries: SettingEntry[] = [
  {
    key: 'display.motion',
    type: { kind: 'enum', values: ['device', 'reduce', 'full'] },
    default: 'device',
    levels: ['global', 'user'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
    cacheTtl: 0,
  },
  {
    key: 'display.keyboard_shortcuts',
    type: { kind: 'boolean' },
    default: true,
    levels: ['global', 'user'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
    cacheTtl: 0,
  },
  {
    key: 'display.sidebar_collapsed',
    type: { kind: 'boolean' },
    default: false,
    levels: ['user'],
    lockable: false,
    changeBy: {},
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
    cacheTtl: 0,
  },
]
