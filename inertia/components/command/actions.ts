import type { IconName } from '~/components/icon'
import type { SchoolRole } from '~/lib/navigation'

/**
 * The "Buat" group of the command palette (interaction-patterns.md,
 * Command palette; UX-04): create actions that exist today, per area and
 * filtered by the school role on app. or the staff abilities on admin.
 * Each one opens the page that holds the form; `?aksi=buat` asks that
 * page to open its own create control after load (lib/shortcuts.ts).
 * The server checks every action again; this list only hides what the
 * person cannot do.
 *
 * Only type imports: the unit tests load this file in Node.
 *
 * To add an action: add an entry here, its label under
 * `palette.actions.<id>` and its synonyms under
 * `palette.keywords.actions.<id>` (resources/lang/id/palette.json).
 */

export type PaletteArea = 'app' | 'admin'

export type CreateAction = {
  id: string
  area: PaletteArea
  /** Key in resources/lang/id/palette.json. */
  label: string
  icon: IconName
  href: string
  /** app.: the school roles that see it. */
  roles?: readonly SchoolRole[]
  /** admin.: any one of these staff abilities shows it (app/staff/abilities.ts). */
  anyAbility?: readonly string[]
}

export const createActions: readonly CreateAction[] = [
  // Operator only (start/routes/school_year.ts, auth.ts and calendar.ts; D-241).
  {
    id: 'create_class',
    area: 'app',
    label: 'palette.actions.create_class',
    icon: 'classes',
    href: '/kelas?aksi=buat',
    roles: ['operator'],
  },
  {
    id: 'invite_teacher',
    area: 'app',
    label: 'palette.actions.invite_teacher',
    icon: 'teachers',
    href: '/guru?aksi=buat',
    roles: ['operator'],
  },
  {
    id: 'create_school_event',
    area: 'app',
    label: 'palette.actions.create_school_event',
    icon: 'calendar',
    href: '/kalender?aksi=buat',
    roles: ['operator'],
  },
  {
    id: 'create_school_year',
    area: 'app',
    label: 'palette.actions.create_school_year',
    icon: 'school-years',
    href: '/tahun-ajaran?aksi=buat',
    roles: ['operator'],
  },
  // Console (start/routes/publishing.ts). Kabar opens for any of the
  // three Kabar abilities (canWriteAnnouncements, announcement_rules.ts).
  {
    id: 'write_kabar',
    area: 'admin',
    label: 'palette.actions.write_kabar',
    icon: 'news',
    href: '/kabar/baru',
    anyAbility: ['announcements.write', 'announcements.manage', 'announcements.public'],
  },
  {
    id: 'create_event',
    area: 'admin',
    label: 'palette.actions.create_event',
    icon: 'event',
    href: '/acara/baru',
    anyAbility: ['events.manage'],
  },
  {
    id: 'create_story',
    area: 'admin',
    label: 'palette.actions.create_story',
    icon: 'story',
    href: '/cerita-sekolah/baru',
    anyAbility: ['stories.manage'],
  },
]

/** The create actions a person may see in an area. */
export function actionsFor(
  area: PaletteArea,
  who: { role?: SchoolRole | null; abilities?: readonly string[] },
  actions: readonly CreateAction[] = createActions
): CreateAction[] {
  return actions.filter((action) => {
    if (action.area !== area) return false
    if (action.roles && !(who.role && action.roles.includes(who.role))) return false
    if (action.anyAbility && !action.anyAbility.some((a) => who.abilities?.includes(a))) {
      return false
    }
    return true
  })
}

/**
 * The palette's "Tindakan" group on admin. (admin-panel.md §4, D-565):
 * actions the person holds. None of them applies a change: each opens
 * the page that does it, where the change goes through the same
 * Ringkasan perubahan, or opens the context picker (`run: 'context'`).
 * Labels under `palette.console_actions.<id>`, synonyms under
 * `palette.keywords.console_actions.<id>`.
 */
export type ConsoleAction = {
  id: string
  icon: IconName
  /** The page it opens; absent for the context picker. */
  href?: string
  /** `context` opens the context picker instead of a page. */
  run?: 'context'
  /** Any one of these staff abilities shows it; none: everyone with the console context. */
  ability?: readonly string[]
  /** Shown only with the shared prop `mayOpenApprovals` (D-594) instead of an ability. */
  gate?: 'approvals'
}

export const consoleActions: readonly ConsoleAction[] = [
  {
    id: 'turn_off_feature',
    icon: 'toggle',
    href: '/sakelar-fitur',
    ability: ['features.manage'],
  },
  { id: 'change_context', icon: 'map', run: 'context' },
  {
    id: 'create_package',
    icon: 'packages',
    href: '/pengaturan/paket',
    ability: ['config_packages.export'],
  },
  {
    id: 'open_approvals',
    icon: 'done',
    href: '/persetujuan',
    // The server's one Persetujuan rule (Pemilik or a look power), D-594.
    gate: 'approvals',
  },
]

/**
 * The console actions a staff member may see. "Ganti konteks…" needs the
 * shared console context (`hasContext`); "Buka Persetujuan" the shared
 * `mayOpenApprovals` (D-594); the others one of their abilities.
 */
export function consoleActionsFor(
  who: { abilities?: readonly string[]; hasContext: boolean; mayOpenApprovals?: boolean },
  actions: readonly ConsoleAction[] = consoleActions
): ConsoleAction[] {
  return actions.filter((action) => {
    if (action.run === 'context') return who.hasContext
    if (action.gate === 'approvals') return who.mayOpenApprovals === true
    if (!action.ability) return true
    return action.ability.some((ability) => who.abilities?.includes(ability))
  })
}
