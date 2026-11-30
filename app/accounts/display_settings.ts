import UserSetting from '#models/user_setting'
import User from '#models/user'
import StaffUser from '#models/staff_user'

/**
 * Display settings per person, Akun > Tampilan (D-285, D-503;
 * docs/final/design-system.md, User switches). One `user_settings` row
 * per school user or staff member; a missing row means the defaults.
 */
export const MOTION_MODES = ['device', 'reduce', 'full'] as const

/**
 * The *Animasi* switch: `device` follows the device's
 * `prefers-reduced-motion` (Ikuti perangkat), `reduce` always gives the
 * reduced-motion fallback (Kurangi), `full` plays the full motion
 * (Penuh).
 */
export type MotionMode = (typeof MOTION_MODES)[number]

export type DisplaySettings = {
  motion: MotionMode
  /** The *Pintasan keyboard* switch (UX-04): off turns every single-key shortcut off. */
  keyboardShortcuts: boolean
  /**
   * The sidebar of the app shell shrunk to an icon rail on screens of
   * 1024 px and wider (UX-03, D-505); saved on its own route, apart
   * from the Tampilan form.
   */
  sidebarCollapsed: boolean
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  motion: 'device',
  keyboardShortcuts: true,
  sidebarCollapsed: false,
}

export type SettingsOwner = User | StaffUser

function ownerColumn(owner: SettingsOwner) {
  return owner instanceof StaffUser
    ? ({ staffUserId: owner.id } as const)
    : ({ userId: owner.id } as const)
}

function isMotionMode(value: unknown): value is MotionMode {
  return typeof value === 'string' && (MOTION_MODES as readonly string[]).includes(value)
}

/** The person's display settings, or the defaults while none are saved. */
export async function displaySettingsOf(owner: SettingsOwner): Promise<DisplaySettings> {
  const row = await UserSetting.query().where(ownerColumn(owner)).first()
  if (!row) return { ...DEFAULT_DISPLAY_SETTINGS }
  return {
    motion: isMotionMode(row.motion) ? row.motion : DEFAULT_DISPLAY_SETTINGS.motion,
    keyboardShortcuts: row.keyboardShortcuts,
    sidebarCollapsed: row.sidebarCollapsed,
  }
}

/**
 * The display settings for the shared Inertia props: the signed-in
 * person's on app. and admin., the defaults for guests and pupils. A
 * failed read gives the defaults too: a display choice never breaks a
 * page (error pages render through the same props).
 */
export async function displaySettingsFor(viewer: unknown): Promise<DisplaySettings> {
  if (!(viewer instanceof User) && !(viewer instanceof StaffUser)) {
    return { ...DEFAULT_DISPLAY_SETTINGS }
  }
  try {
    return await displaySettingsOf(viewer)
  } catch {
    return { ...DEFAULT_DISPLAY_SETTINGS }
  }
}

/**
 * Saves changed display settings, creating the row on the first change.
 * Only the given fields are written: saving one switch never resets
 * another.
 */
export async function updateDisplaySettings(
  owner: SettingsOwner,
  changes: Partial<DisplaySettings>
): Promise<void> {
  await UserSetting.updateOrCreate(ownerColumn(owner), changes)
}
