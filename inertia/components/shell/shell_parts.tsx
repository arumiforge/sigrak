import { Fragment, useId, type ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { LayoutGroup, motion } from 'motion/react'
import { LogoLockup, LogoMark } from '~/components/brand/logo'
import { Icon } from '~/components/icon'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { groupBySection, isActive, type NavItem } from '~/lib/navigation'
import { cn } from '~/lib/utils'

/**
 * Pieces every layout shares: the skip link, the wordmark and the
 * sidebar list. The wordmark is the SIGRAK logo (D-515, D-516): the
 * lockup for the product itself, the isometric mark beside the name for
 * other areas (Simulasi TKA), the mark alone in the collapsed sidebar.
 */

export function SkipLink() {
  const t = useT()
  return (
    <a
      href="#isi"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-card focus:px-4 focus:font-semibold focus:shadow-lg"
    >
      {t('nav.skip_to_content')}
    </a>
  )
}

export function Wordmark({
  href,
  label,
  badge,
  showMark = true,
  hideText = false,
  onDark = false,
  className,
}: {
  href?: string
  label: string
  /** A short tag under the name ("Konsol staf"). */
  badge?: string
  showMark?: boolean
  /** Only the mark (collapsed sidebar); the name stays for screen readers. */
  hideText?: boolean
  /** On the always-dark console sidebar (D-505). */
  onDark?: boolean
  className?: string
}) {
  const t = useT()
  const isProduct = label === t('common.app_name')
  const wordColor = onDark ? 'text-sidebar-foreground' : 'text-foreground'
  const badgeLine = badge && (
    <span className="truncate text-[11px] font-semibold tracking-[0.06em] text-sidebar-accent-foreground uppercase">
      {badge}
    </span>
  )
  const content =
    isProduct && showMark && !hideText ? (
      <span className="flex min-w-0 flex-col gap-1 leading-tight">
        <LogoLockup className={cn('h-7 w-auto', wordColor)} />
        <span className="sr-only">{label}</span>
        {badgeLine}
      </span>
    ) : (
      <>
        {showMark && <LogoMark className="size-8" />}
        <span className={cn('flex min-w-0 flex-col leading-tight', hideText && 'sr-only')}>
          <span
            className={cn(
              'truncate text-lg font-extrabold tracking-tight',
              onDark ? 'text-sidebar-foreground' : 'text-primary'
            )}
          >
            {label}
          </span>
          {badgeLine}
        </span>
      </>
    )
  const classes = cn('inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-md', className)
  return href ? (
    <Link href={href} className={classes}>
      {content}
    </Link>
  ) : (
    <span className={classes}>{content}</span>
  )
}

/**
 * The sidebar list: groups with an optional heading, the active item
 * marked with a sliding highlight (Motion `layoutId`), a Rounded Solid
 * icon and aria-current. Collapsed (icon rail, D-505) the headings turn
 * into thin lines and each name becomes a tooltip on hover and focus;
 * the name stays the link's accessible name. Links prefetch on hover so
 * the next page opens at once (D-389).
 */
export function SidebarNav({
  items,
  url,
  label,
  collapsed = false,
  onNavigate,
  lead,
  afterTop,
  badges,
}: {
  items: NavItem[]
  url: string
  label: string
  collapsed?: boolean
  onNavigate?: () => void
  /** Above the list (the console's "Semua layanan" button). */
  lead?: ReactNode
  /** After the items without a group (the console's Favorit group). */
  afterTop?: ReactNode
  /** A count beside an item, by item key, with its spoken form (Persetujuan). */
  badges?: Partial<Record<string, { text: string; label: string }>>
}) {
  const t = useT()
  const groupId = useId()
  const groups = groupBySection(items)
  const topIndex = afterTop && groups[0]?.section === null ? 0 : -1

  return (
    <LayoutGroup id={groupId}>
      {lead}
      <nav aria-label={label} className="flex flex-col gap-4">
        {topIndex === -1 && afterTop}
        {groups.map((group, index) => (
          <Fragment key={`${group.section ?? 'main'}-${index}`}>
            <div className="flex flex-col gap-0.5">
              {group.section && !collapsed ? (
                <p className="px-3 pt-1 pb-1.5 text-xs font-semibold tracking-[0.06em] text-sidebar-foreground/70 uppercase">
                  {t(group.section)}
                </p>
              ) : index > 0 ? (
                <div aria-hidden className="mx-3 mb-2 h-px bg-sidebar-border" />
              ) : null}
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = isActive(item, url)
                  const name = t(item.label)
                  const badge = badges?.[item.key]
                  const link = (
                    <Link
                      href={item.href}
                      prefetch
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      aria-label={
                        collapsed ? (badge ? `${name}, ${badge.label}` : name) : undefined
                      }
                      data-active={active || undefined}
                      className={cn(
                        'group/nav relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold',
                        'transition-colors duration-(--duration-fast) ease-standard',
                        'outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active"
                          transition={spring.snappy}
                          aria-hidden
                          className="absolute inset-0 rounded-lg bg-sidebar-accent"
                        >
                          <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-sidebar-primary" />
                        </motion.span>
                      )}
                      <Icon name={item.icon} active={active} className="relative" />
                      {!collapsed && <span className="relative min-w-0 truncate">{name}</span>}
                      {badge && <NavBadge text={badge.text} collapsed={collapsed} />}
                      {badge && <span className="sr-only">, {badge.label}</span>}
                    </Link>
                  )
                  return (
                    <li key={item.key}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{link}</TooltipTrigger>
                          <TooltipContent side="right">
                            {badge ? `${name}, ${badge.label}` : name}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        link
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
            {index === topIndex && afterTop}
          </Fragment>
        ))}
      </nav>
    </LayoutGroup>
  )
}

/**
 * A count beside a menu item (Persetujuan, D-569): a pill at the end of
 * the row, or a small one on the icon in the rail. The number is
 * decoration for sighted people; the link says it in words.
 */
export function NavBadge({ text, collapsed = false }: { text: string; collapsed?: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="nav-badge"
      className={cn(
        'relative inline-flex min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1.5 text-[11px] leading-5 font-bold text-sidebar-primary-foreground tabular-nums',
        collapsed ? 'absolute top-1 right-1 min-w-4 px-1 text-[10px] leading-4' : 'ml-auto'
      )}
    >
      {text}
    </span>
  )
}
