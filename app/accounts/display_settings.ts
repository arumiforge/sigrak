import User from '#models/user'
import StaffUser from '#models/staff_user'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { settings, type SettingOwner } from '#configuration/settings'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction, tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * Display settings per person, Akun > Tampilan (D-285, D-503;
 * docs/final/design-system.md, User switches): user-level values of
 * `display.*` in the settings registry (RS-73). A person who set none
 * gets the global value, else the code default.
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

const KEYS: Record<keyof DisplaySettings, string> = {
  motion: 'display.motion',
  keyboardShortcuts: 'display.keyboard_shortcuts',
  sidebarCollapsed: 'display.sidebar_collapsed',
}

function ownerOf(owner: SettingsOwner): SettingOwner {
  return owner instanceof StaffUser ? { staffUserId: owner.id } : { userId: owner.id }
}

/** The person's display settings, or the defaults while none are saved. */
/**
 * Runs `work` where RLS lets it see the owner's own rows only: a staff
 * member in a staff transaction, a school user in a tenant transaction
 * for that user (reused when the request already has one for them).
 */
function asOwner<T>(owner: SettingsOwner, work: (client: QueryClientContract) => Promise<T>) {
  if (owner instanceof StaffUser) return staffTransaction((trx) => work(trx))
  const current = SchoolContext.current()
  if (current?.trx && !current.staff && current.userId === owner.id) return work(current.trx)
  return SchoolContext.run({ schoolId: null, userId: owner.id }, () =>
    tenantTransaction((trx) => work(trx))
  )
}

export async function displaySettingsOf(owner: SettingsOwner): Promise<DisplaySettings> {
  return asOwner(owner, async (client) => {
    // One stamps query for the three keys (they are compared on every read).
    const values = await settings.getMany(Object.values(KEYS), { ...ownerOf(owner), client })
    return {
      motion: values[KEYS.motion] as MotionMode,
      keyboardShortcuts: values[KEYS.keyboardShortcuts] as boolean,
      sidebarCollapsed: values[KEYS.sidebarCollapsed] as boolean,
    }
  })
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
 * Saves changed display settings, one value per changed field. Only the
 * given fields are written: saving one switch never resets another.
 */
export async function updateDisplaySettings(
  owner: SettingsOwner,
  changes: Partial<DisplaySettings>
): Promise<void> {
  await asOwner(owner, async (client) => {
    for (const field of Object.keys(changes) as (keyof DisplaySettings)[]) {
      const value = changes[field]
      if (value !== undefined)
        await settings.setForPerson(ownerOf(owner), KEYS[field], value, client)
    }
  })
}
