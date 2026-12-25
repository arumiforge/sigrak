import { useSyncExternalStore } from 'react'
import { usePage } from '@inertiajs/react'
import { CommandCenter } from '~/components/command/command_center'
import { Icon } from '~/components/icon'
import { Shortcut } from '~/components/ui/kbd'
import { useT } from '~/lib/i18n'
import { useFeatureFlags } from '~/lib/features'
import { appNavFor, consoleNav } from '~/lib/navigation'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { cn } from '~/lib/utils'

/**
 * Mount point of the command palette (UX-03 → UX-04).
 *
 * The shell renders `<PaletteTrigger />` in the header and
 * `<PaletteMount />` once per layout. UX-04 replaces `PaletteMount`
 * with the cmdk dialog: the dialog calls `registerPalette()` when it
 * mounts (and the returned function when it unmounts) and listens for
 * the `sigrak:open-palette` window event (`PALETTE_OPEN_EVENT`), which
 * the trigger sends; `Mod+K` and `/` belong to UX-04's shortcut
 * registry. Until a palette registers, the trigger stays hidden, so
 * nobody sees a search button that does nothing.
 */
export const PALETTE_OPEN_EVENT = 'sigrak:open-palette'

let registered = 0
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

/** Called by the palette dialog on mount; returns the unregister function. */
export function registerPalette(): () => void {
  registered += 1
  emit()
  return () => {
    registered = Math.max(0, registered - 1)
    emit()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePaletteAvailable(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => registered > 0,
    () => false
  )
}

/** Opens the palette (header button, or any page that offers "Cari"). */
export function openPalette() {
  window.dispatchEvent(new CustomEvent(PALETTE_OPEN_EVENT))
}

/**
 * The search-style palette button in the header: a wide field from
 * 768 px ("Cari halaman atau perintah", Mod+K), an icon button below.
 */
export function PaletteTrigger({ className }: { className?: string }) {
  const t = useT()
  const available = usePaletteAvailable()
  if (!available) return null
  return (
    <button
      type="button"
      onClick={openPalette}
      aria-haspopup="dialog"
      aria-label={t('nav.palette.open')}
      data-testid="palette-trigger"
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-lg text-sm text-muted-foreground outline-none',
        'transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-ring',
        'size-11 justify-center hover:bg-muted hover:text-foreground',
        'md:h-9 md:min-h-9 md:w-64 md:justify-start md:border md:border-border md:bg-background/60 md:px-3 md:hover:bg-background 2xl:w-72',
        className
      )}
    >
      <Icon name="search" size={18} />
      <span className="hidden min-w-0 flex-1 truncate text-left md:inline">
        {t('nav.palette.placeholder')}
      </span>
      <Shortcut keys="Mod+K" className="hidden md:inline-flex" />
    </button>
  )
}

/**
 * The command palette, the `?` sheet, the shortcuts and the recent-visit
 * tracker (UX-04, D-506), once per layout, for the menu the person sees
 * (the same items the sidebar shows). Nothing for guests.
 */
export function PaletteMount() {
  const { viewer, area, role, staffAbilities, navigation, homeroom } = usePage().props
  const features = useFeatureFlags()
  const mayOpenApprovals = useMayOpenApprovals()
  if (!viewer) return null
  // The same items as the sidebar, so a switched-off page is not in "Pergi ke" either (D-577).
  const items =
    area === 'admin'
      ? consoleNav(staffAbilities, navigation?.consoleSections, features, mayOpenApprovals)
      : appNavFor(role, navigation?.appMenus, features, homeroom === true)
  return <CommandCenter items={items} />
}
