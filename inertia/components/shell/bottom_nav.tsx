import { useState } from 'react'
import { Link } from '@inertiajs/react'
import { LayoutGroup, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  useSheetVisitFocus,
} from '~/components/ui/drawer'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { isActive, splitForBottomNav, type NavItem } from '~/lib/navigation'
import { cn } from '~/lib/utils'
import { SidebarNav } from './shell_parts'

type Badges = Partial<Record<string, { text: string; label: string }>>

/** A count on a slot icon; the slot says it in words for screen readers. */
function SlotBadge({ text }: { text: string }) {
  return (
    <span
      aria-hidden
      data-slot="nav-badge"
      className="absolute -top-0.5 right-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-primary-foreground tabular-nums ring-2 ring-background"
    >
      {text}
    </span>
  )
}

const slot =
  'flex min-h-14 w-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-md px-0.5 text-[0.6875rem] font-semibold leading-tight transition-colors sm:text-xs'

/**
 * The bottom navigation on phones and tablets (below 1024 px): at most
 * five slots, 24 px icons, the label under each icon, the active item
 * in the primary colour with its solid icon and a pill that slides to
 * it (Motion `layoutId`; it jumps under reduced motion). A full-width
 * glass bar on the bottom edge, safe area kept (D-505). When a role has
 * more items the fifth slot is "Lainnya", a bottom sheet with the rest.
 * A count (the principal's waiting changes, D-593) sits on the slot
 * icon, or on "Lainnya" when the item is in the sheet.
 */
export function BottomNav({
  items,
  url,
  badges,
}: {
  items: NavItem[]
  url: string
  badges?: Badges
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const visit = useSheetVisitFocus()
  const { primary, more } = splitForBottomNav(items)
  const moreActive = more.some((item) => isActive(item, url))
  const moreBadge = more.map((item) => badges?.[item.key]).find(Boolean)

  if (items.length === 0) return null

  return (
    <nav
      aria-label={t('nav.label')}
      className="glass-strong fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <LayoutGroup id="bottom-nav">
        <ul className="mx-auto flex h-[var(--bottom-nav-height)] max-w-xl items-stretch gap-1 px-2 py-1">
          {primary.map((item) => {
            const active = isActive(item, url)
            const badge = badges?.[item.key]
            return (
              <li key={item.key} className="flex min-w-0 flex-1">
                <Link
                  href={item.href}
                  prefetch={['hover', 'click']}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    slot,
                    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className="relative inline-flex h-7 w-12 items-center justify-center">
                    {active && (
                      <motion.span
                        layoutId="bottom-nav-active"
                        transition={spring.snappy}
                        aria-hidden
                        className="absolute inset-0 rounded-full bg-accent"
                      />
                    )}
                    <Icon name={item.icon} size={24} active={active} className="relative" />
                    {badge && <SlotBadge text={badge.text} />}
                  </span>
                  <span className="line-clamp-2 max-w-full text-center break-words">
                    {t(item.label)}
                  </span>
                  {badge && <span className="sr-only">, {badge.label}</span>}
                </Link>
              </li>
            )
          })}
          {more.length > 0 && (
            <li className="flex min-w-0 flex-1">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className={cn(
                  slot,
                  moreActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span className="relative inline-flex h-7 w-12 items-center justify-center">
                  {moreActive && (
                    <motion.span
                      layoutId="bottom-nav-active"
                      transition={spring.snappy}
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <Icon name="more" size={24} active={moreActive} className="relative" />
                  {moreBadge && <SlotBadge text={moreBadge.text} />}
                </span>
                <span className="line-clamp-2 max-w-full text-center break-words">
                  {t('nav.more')}
                </span>
                {moreBadge && <span className="sr-only">, {moreBadge.label}</span>}
              </button>
            </li>
          )}
        </ul>
      </LayoutGroup>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent onCloseAutoFocus={visit.onCloseAutoFocus}>
          <DrawerTitle className="px-3 pb-1">{t('nav.more_title')}</DrawerTitle>
          <DrawerDescription className="sr-only">{t('nav.label')}</DrawerDescription>
          <div className="pt-2">
            <SidebarNav
              items={more}
              url={url}
              label={t('nav.more_title')}
              badges={badges}
              onNavigate={() => {
                visit.leave()
                setOpen(false)
              }}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </nav>
  )
}
