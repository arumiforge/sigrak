import { useEffect, useRef } from 'react'
import { Link } from '@inertiajs/react'
import { toast } from 'sonner'
import { motion } from 'motion/react'
import { Icon } from '~/components/icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'
import { openAllServices, useAllServicesOpen } from '~/lib/all_services_ui'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { spring } from '~/lib/motion'
import { isActive, type NavItem } from '~/lib/navigation'
import { cn } from '~/lib/utils'
import { useConsoleFavorites } from './console_favorites'

/**
 * The console's parts of the sidebar list (D-565, D-569): the "Semua
 * layanan" button at the top and the Favorit group under Ringkasan and
 * Persetujuan. Both sit inside the dark `.sidebar-console` and use only
 * `sidebar-*` tokens.
 */

/** One toast per failure, never a stack of the same message. */
const FAILED_TOAST = 'console-favorites-failed'

const rowClass =
  'relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold outline-none transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-sidebar-ring'

/** "Semua layanan": a full row, or the icon alone with a tooltip in the rail. */
export function AllServicesButton({
  collapsed = false,
  onOpen,
}: {
  collapsed?: boolean
  /**
   * Runs before the panel opens (the phone menu closes itself first) and
   * may name the control that gets the focus back when it closes.
   */
  onOpen?: () => HTMLElement | null | void
}) {
  const t = useT()
  const label = t('nav.all_services.open')
  const button = (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={collapsed ? label : undefined}
      data-testid="all-services-trigger"
      onClick={(event) => {
        const returnTo = onOpen?.()
        openAllServices(returnTo ?? event.currentTarget)
      }}
      className={cn(
        rowClass,
        'mb-3 border border-sidebar-border bg-sidebar-accent/40 text-sidebar-foreground hover:bg-sidebar-accent/70',
        collapsed && 'justify-center px-0'
      )}
    >
      <Icon name="grid" />
      {!collapsed && <span className="min-w-0 truncate">{label}</span>}
    </button>
  )
  if (!collapsed) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * The Favorit group: the pinned services in the person's order, each
 * with a menu "Naikkan", "Turunkan", "Lepas dari Favorit" (the keyboard
 * and touch path for the order). Empty, it says where pinning happens;
 * in the rail it shows only the icons, and nothing while empty. A
 * failed save is said here, under the heading.
 */
export function FavoritesGroup({
  items,
  url,
  collapsed = false,
  onNavigate,
}: {
  /** The pinned items the person may open, in order (`favoriteItems`). */
  items: NavItem[]
  url: string
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const t = useT()
  const { failed, move, toggle } = useConsoleFavorites()
  const panelOpen = useAllServicesOpen()
  /** Below `lg` this sidebar is in the page but hidden; the phone menu speaks there. */
  const sidebarShown = useMediaQuery(SIDEBAR_QUERY)
  /** The current failure was already said (toast or the open panel). */
  const failureShown = useRef(false)
  /**
   * The rail has no room for the note: a failed save shows as a toast
   * there, unless "Semua layanan" is open and says it itself; closing
   * the panel later does not say it again.
   */
  useEffect(() => {
    if (!failed) {
      failureShown.current = false
      return
    }
    if (failureShown.current || !collapsed || !sidebarShown) return
    failureShown.current = true
    if (!panelOpen) toast.error(t('nav.favorites.save_failed_note'), { id: FAILED_TOAST })
    // `t` reads the page's messages only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed, collapsed, sidebarShown, panelOpen])
  if (collapsed && items.length === 0) return null
  const heading = t('nav.sections.console_favorites')

  return (
    <div className="flex flex-col gap-0.5" data-testid="favorites-group">
      {collapsed ? (
        <div aria-hidden className="mx-3 mb-2 h-px bg-sidebar-border" />
      ) : (
        <p className="flex items-center gap-1.5 px-3 pt-1 pb-1.5 text-xs font-semibold tracking-[0.06em] text-sidebar-foreground/70 uppercase">
          <Icon name="star" size={14} active />
          {heading}
        </p>
      )}
      {/* Always in the page, only the text changes, so screen readers announce it. */}
      {!collapsed && (
        <p role="status" className="px-3 pb-1.5 text-xs text-sidebar-foreground empty:sr-only">
          {failed ? t('nav.favorites.save_failed_note') : ''}
        </p>
      )}
      {items.length === 0 ? (
        <p className="px-3 pb-1 text-xs leading-relaxed text-sidebar-foreground/70">
          {t('nav.favorites.empty_note')}
        </p>
      ) : (
        <ul aria-label={heading} className="flex flex-col gap-0.5">
          {items.map((item, index) => {
            const active = isActive(item, url)
            const name = t(item.label)
            const link = (
              <Link
                href={item.href}
                prefetch
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                aria-label={collapsed ? name : undefined}
                className={cn(
                  rowClass,
                  collapsed && 'justify-center px-0',
                  !collapsed && 'pr-11',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
                )}
              >
                <Icon name={item.icon} active={active} />
                {!collapsed && <span className="min-w-0 truncate">{name}</span>}
              </Link>
            )
            return (
              <motion.li
                key={item.key}
                layout="position"
                transition={spring.snappy}
                className="group/fav relative"
              >
                {collapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{name}</TooltipContent>
                  </Tooltip>
                ) : (
                  <>
                    {link}
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={t('nav.favorites.menu', { name })}
                        className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-lg text-sidebar-foreground/70 outline-none group-hover/fav:text-sidebar-foreground hover:bg-sidebar-accent/60 focus-visible:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[state=open]:text-sidebar-foreground"
                      >
                        <Icon name="more" size={18} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" side="right">
                        <DropdownMenuItem
                          disabled={index === 0}
                          onSelect={() => move(item.key, -1)}
                        >
                          <Icon name="arrow-up" size={16} />
                          {t('nav.favorites.move_up')}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={index === items.length - 1}
                          onSelect={() => move(item.key, 1)}
                        >
                          <Icon name="arrow-down" size={16} />
                          {t('nav.favorites.move_down')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => toggle(item.key)}>
                          <Icon name="star" size={16} />
                          {t('nav.favorites.unpin')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </motion.li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/**
 * Persetujuan in the top bar (admin-panel.md §2): an icon button with
 * the count of waiting usulan, so the number is in sight on phones too,
 * where the sidebar sits in the menu sheet.
 */
export function ApprovalsButton({
  href,
  count,
  countLabel,
}: {
  href: string
  /** "3", "99+", or null with nothing waiting. */
  count: string | null
  countLabel: string | null
}) {
  const t = useT()
  const name = t('nav.console.approvals')
  const label = countLabel ? `${name}, ${countLabel}` : name
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-label={label}
          data-testid="approvals-button"
          className="relative inline-flex size-11 items-center justify-center rounded-lg text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon name="done" />
          {count && (
            <span
              aria-hidden
              className="absolute top-1 right-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4.5 font-bold text-primary-foreground tabular-nums"
            >
              {count}
            </span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
